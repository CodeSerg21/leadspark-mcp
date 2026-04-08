import * as cheerio from 'cheerio';
import { fetchText } from '../../utils/http.js';
import { domainToUrl } from '../../utils/domain.js';
import type { EnrichmentResult, WebsiteData } from '../types.js';

export async function scrapeWebsite(domain: string): Promise<EnrichmentResult<WebsiteData>> {
  const start = Date.now();
  const url = domainToUrl(domain);

  try {
    const html = await fetchText(url);
    const $ = cheerio.load(html);

    // Extract meta tags
    const title = $('title').text().trim() || $('meta[property="og:title"]').attr('content') || null;
    const description =
      $('meta[name="description"]').attr('content') ||
      $('meta[property="og:description"]').attr('content') ||
      null;
    const ogImage = $('meta[property="og:image"]').attr('content') || null;

    // Extract JSON-LD schema.org data
    const schemaOrg: Record<string, unknown>[] = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const data = JSON.parse($(el).html() || '{}');
        if (Array.isArray(data)) {
          schemaOrg.push(...data);
        } else {
          schemaOrg.push(data);
        }
      } catch {
        // Ignore malformed JSON-LD
      }
    });

    // Extract social links
    const socialLinks: Record<string, string | null> = {
      linkedin: null,
      twitter: null,
      github: null,
      facebook: null,
    };

    $('a[href]').each((_, el) => {
      const href = $(el).attr('href') || '';
      if (href.includes('linkedin.com/company')) socialLinks.linkedin = href;
      if (href.includes('twitter.com/') || href.includes('x.com/')) socialLinks.twitter = href;
      if (href.includes('github.com/')) socialLinks.github = href;
      if (href.includes('facebook.com/')) socialLinks.facebook = href;
    });

    // Extract emails from page
    const emails: string[] = [];
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const bodyText = $('body').text();
    const foundEmails = bodyText.match(emailRegex) || [];
    emails.push(...new Set(foundEmails.filter(e => !e.includes('example.com') && !e.includes('sentry'))));

    // Extract phone numbers
    const phones: string[] = [];
    const phoneRegex = /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
    const foundPhones = bodyText.match(phoneRegex) || [];
    phones.push(...new Set(foundPhones));

    // Try to find and scrape about page
    let aboutPageText: string | null = null;
    const aboutLinks = $('a[href]')
      .toArray()
      .map(el => $(el).attr('href') || '')
      .filter(href =>
        /\/(about|about-us|company|who-we-are|our-story)/i.test(href)
      );

    if (aboutLinks.length > 0) {
      try {
        let aboutUrl = aboutLinks[0];
        if (aboutUrl.startsWith('/')) {
          aboutUrl = `${url}${aboutUrl}`;
        } else if (!aboutUrl.startsWith('http')) {
          aboutUrl = `${url}/${aboutUrl}`;
        }
        const aboutHtml = await fetchText(aboutUrl, 5000);
        const $about = cheerio.load(aboutHtml);

        // Get main content area text
        const mainContent =
          $about('main').text() ||
          $about('[role="main"]').text() ||
          $about('article').text() ||
          $about('.about, .about-us, #about').text();

        if (mainContent) {
          aboutPageText = mainContent.replace(/\s+/g, ' ').trim().slice(0, 2000);
        }
      } catch {
        // About page fetch failed, that's fine
      }
    }

    return {
      success: true,
      source: 'website',
      data: {
        title,
        description,
        ogImage,
        schemaOrg,
        socialLinks,
        aboutPageText,
        emails,
        phones,
      },
      durationMs: Date.now() - start,
    };
  } catch (error) {
    return {
      success: false,
      source: 'website',
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
      durationMs: Date.now() - start,
    };
  }
}
