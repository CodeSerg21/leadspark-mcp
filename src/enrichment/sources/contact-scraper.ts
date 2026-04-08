import * as cheerio from 'cheerio';
import { fetchText, fetchJson } from '../../utils/http.js';
import { domainToUrl } from '../../utils/domain.js';
import { generateEmailCandidates } from '../../utils/email-patterns.js';
import type { ContactInfo } from '../types.js';

const TEAM_PAGE_PATTERNS = [
  '/team', '/about/team', '/our-team', '/people',
  '/about-us', '/about', '/leadership', '/who-we-are',
  '/company/team', '/company/about',
];

const NAME_TITLE_SELECTORS = [
  // Common patterns for team member cards
  '.team-member', '.member', '.person', '.staff',
  '[class*="team"]', '[class*="member"]', '[class*="person"]',
  '.leadership', '[class*="leader"]',
];

interface RawPerson {
  name: string;
  title: string | null;
  linkedinUrl: string | null;
}

function extractPeopleFromHtml($: cheerio.CheerioAPI): RawPerson[] {
  const people: RawPerson[] = [];
  const seen = new Set<string>();

  // Strategy 1: Look for common team member containers
  for (const selector of NAME_TITLE_SELECTORS) {
    $(selector).each((_, el) => {
      const $el = $(el);
      const text = $el.text().trim();

      // Look for h2/h3/h4 as name, p or span as title
      const nameEl = $el.find('h2, h3, h4, [class*="name"]').first();
      const titleEl = $el.find('p, [class*="title"], [class*="role"], [class*="position"]').first();
      const linkedinEl = $el.find('a[href*="linkedin.com"]').first();

      const name = nameEl.text().trim();
      const title = titleEl.text().trim();
      const linkedin = linkedinEl.attr('href') || null;

      if (name && name.length > 2 && name.length < 60 && !seen.has(name)) {
        seen.add(name);
        people.push({
          name,
          title: title && title !== name ? title : null,
          linkedinUrl: linkedin,
        });
      }
    });
  }

  // Strategy 2: Look for schema.org Person data
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).html() || '{}');
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (item['@type'] === 'Person' && item.name && !seen.has(item.name)) {
          seen.add(item.name);
          people.push({
            name: item.name,
            title: item.jobTitle || null,
            linkedinUrl: item.sameAs?.find?.((u: string) => u.includes('linkedin')) || null,
          });
        }
      }
    } catch {
      // Ignore
    }
  });

  // Strategy 3: Find LinkedIn profile links with nearby text as names
  if (people.length === 0) {
    $('a[href*="linkedin.com/in/"]').each((_, el) => {
      const $el = $(el);
      const href = $el.attr('href') || '';
      // Try to get name from link text, parent, or nearby heading
      let name = $el.text().trim();
      if (!name || name.length < 3 || name.includes('linkedin')) {
        name = $el.parent().find('h2, h3, h4, strong, b').first().text().trim();
      }
      if (!name || name.length < 3) {
        name = $el.closest('div, li, article').find('h2, h3, h4, strong').first().text().trim();
      }
      // Extract name from LinkedIn URL as last resort: /in/john-doe/
      if (!name || name.length < 3) {
        const match = href.match(/linkedin\.com\/in\/([^/]+)/);
        if (match) {
          name = match[1].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        }
      }

      const title = $el.closest('div, li, article').find('p, [class*="title"], [class*="role"], span').first().text().trim();

      if (name && name.length > 2 && name.length < 60 && !seen.has(name)) {
        seen.add(name);
        people.push({
          name,
          title: title && title !== name && title.length < 100 ? title : null,
          linkedinUrl: href.startsWith('http') ? href : `https://${href}`,
        });
      }
    });
  }

  return people;
}

/**
 * Fetch GitHub org members and convert to contacts
 */
async function fetchGitHubMembers(domain: string): Promise<ContactInfo[]> {
  const orgName = domain.split('.')[0];
  const contacts: ContactInfo[] = [];

  try {
    const headers: Record<string, string> = { 'Accept': 'application/vnd.github+json' };
    const token = process.env.GITHUB_TOKEN;
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const members = await fetchJson<{ login: string; html_url: string }[]>(
      `https://api.github.com/orgs/${orgName}/members?per_page=20`,
      5000
    );

    for (const member of members) {
      // Try to get full name from profile
      try {
        const profile = await fetchJson<{ name: string | null; bio: string | null; company: string | null }>(
          `https://api.github.com/users/${member.login}`,
          3000
        );
        if (profile.name) {
          const nameParts = profile.name.trim().split(/\s+/);
          let email: string | null = null;
          if (nameParts.length >= 2) {
            email = `${nameParts[0].toLowerCase()}.${nameParts[nameParts.length - 1].toLowerCase()}@${domain}`;
          }
          contacts.push({
            name: profile.name,
            title: profile.bio?.slice(0, 100) || null,
            email,
            emailConfidence: 0.3,
            linkedinUrl: null,
            source: 'github',
          });
        }
      } catch {
        // Skip this member
      }
      // Rate limit: don't hammer GitHub
      if (contacts.length >= 10) break;
    }
  } catch {
    // Org not found or private members
  }

  return contacts;
}

function splitName(fullName: string): { firstName: string; lastName: string } | null {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return null;
  return {
    firstName: parts[0],
    lastName: parts[parts.length - 1],
  };
}

export async function scrapeContacts(
  domain: string,
  knownEmailPattern?: string
): Promise<ContactInfo[]> {
  const url = domainToUrl(domain);
  const contacts: ContactInfo[] = [];
  const seenNames = new Set<string>();

  // Try each team page pattern
  for (const path of TEAM_PAGE_PATTERNS) {
    try {
      const html = await fetchText(`${url}${path}`, 5000);
      const $ = cheerio.load(html);
      const people = extractPeopleFromHtml($);

      for (const person of people) {
        if (seenNames.has(person.name)) continue;
        seenNames.add(person.name);

        const nameParts = splitName(person.name);
        let email: string | null = null;
        let emailConfidence = 0;

        if (nameParts) {
          const candidates = generateEmailCandidates(
            nameParts.firstName,
            nameParts.lastName,
            domain
          );
          // Use known pattern if available, otherwise best guess
          if (knownEmailPattern) {
            const match = candidates.find(c => c.pattern === knownEmailPattern);
            if (match) {
              email = match.email;
              emailConfidence = 0.8;
            }
          }
          if (!email) {
            email = candidates[0].email; // first.last is most common
            emailConfidence = 0.5;
          }
        }

        contacts.push({
          name: person.name,
          title: person.title,
          email,
          emailConfidence,
          linkedinUrl: person.linkedinUrl,
          source: `website:${path}`,
        });
      }

      // If we found people, don't need to try more pages
      if (people.length > 0) break;
    } catch {
      // Page doesn't exist, try next
      continue;
    }
  }

  // Fallback: if no contacts from website, try GitHub org members
  if (contacts.length === 0) {
    const ghContacts = await fetchGitHubMembers(domain);
    contacts.push(...ghContacts);
  }

  return contacts;
}
