import { scrapeWebsite } from './sources/website-scraper.js';
import { lookupDns } from './sources/dns-lookup.js';
import { inspectSsl } from './sources/ssl-inspector.js';
import { detectTechStack } from './sources/tech-detector.js';
import { lookupGitHubOrg } from './sources/github-org.js';
import { searchDuckDuckGo } from './sources/duckduckgo.js';
import { scrapeContacts } from './sources/contact-scraper.js';
import { domainToCompanyName } from '../utils/domain.js';
import { getCached, setCached, getCacheKey } from '../cache/lru-cache.js';
import type { CompanyProfile, ContactInfo, TechStackItem } from './types.js';

export async function enrichCompany(domain: string): Promise<CompanyProfile> {
  const cacheKey = getCacheKey('company', domain);
  const cached = getCached<CompanyProfile>(cacheKey);
  if (cached) return cached;

  // Run all sources in parallel
  const [websiteResult, dnsResult, sslResult, ddgResult] = await Promise.all([
    scrapeWebsite(domain),
    lookupDns(domain),
    inspectSsl(domain),
    searchDuckDuckGo(domain),
  ]);

  // Detect tech stack from website HTML
  let techStack: TechStackItem[] = [];
  let rawHtml = '';
  if (websiteResult.success && websiteResult.data) {
    // We need the raw HTML for tech detection - re-fetch is wasteful but simple for MVP
    // In v2, we'll pass HTML through the pipeline
    try {
      const response = await fetch(`https://${domain}`, {
        signal: AbortSignal.timeout(5000),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LeadSpark/1.0)' },
      });
      rawHtml = await response.text();
      const headers: Record<string, string> = {};
      response.headers.forEach((v, k) => { headers[k] = v; });
      techStack = detectTechStack(rawHtml, headers);
    } catch {
      // Tech detection failed, non-critical
    }
  }

  // Try GitHub if we find a GitHub link or the domain name matches
  let githubData = null;
  const githubLink = websiteResult.data?.socialLinks?.github;
  const githubOrg = githubLink
    ? githubLink.match(/github\.com\/([^/]+)/)?.[1]
    : domain.split('.')[0];

  if (githubOrg) {
    const ghResult = await lookupGitHubOrg(githubOrg);
    if (ghResult.success) githubData = ghResult.data;
  }

  // Merge everything into a unified profile
  const website = websiteResult.data;
  const dns = dnsResult.data;
  const ssl = sslResult.data;
  const sources: string[] = [];
  const confidence: Record<string, number> = {};

  if (websiteResult.success) sources.push('website');
  if (dnsResult.success) sources.push('dns');
  if (sslResult.success) sources.push('ssl');
  if (ddgResult.summary) sources.push('duckduckgo');
  if (githubData) sources.push('github');

  // Extract company name from multiple sources
  let name: string | null = null;
  if (ssl?.organization && ssl.organization !== 'Cloudflare, Inc.') {
    name = ssl.organization;
    confidence['name'] = 0.9;
  } else if (website?.schemaOrg?.length) {
    const org = website.schemaOrg.find(
      (s) => (s as Record<string, string>)['@type'] === 'Organization'
    ) as Record<string, string> | undefined;
    if (org?.name) {
      name = org.name;
      confidence['name'] = 0.85;
    }
  }
  if (!name && website?.title) {
    // Try to extract from page title (often "Company Name - Tagline")
    name = website.title.split(/[-|–—:]/).map(s => s.trim())[0] || null;
    confidence['name'] = 0.6;
  }
  if (!name && githubData?.name) {
    name = githubData.name;
    confidence['name'] = 0.5;
  }
  if (!name) {
    name = domainToCompanyName(domain);
    confidence['name'] = 0.3;
  }

  // Build location from SSL + DDG
  let headquarters = ddgResult.headquarters || null;
  if (!headquarters && ssl?.locality && ssl?.country) {
    headquarters = [ssl.locality, ssl.state, ssl.country].filter(Boolean).join(', ');
  }

  const profile: CompanyProfile = {
    domain,
    name,
    description: website?.description || ddgResult.summary || githubData?.description || null,
    industry: ddgResult.industry || null,
    employeeEstimate: ddgResult.employeeEstimate || (githubData ? `${githubData.followers}+ GitHub followers` : null),
    foundedYear: ddgResult.foundedYear || (githubData?.createdAt ? new Date(githubData.createdAt).getFullYear() : null),
    headquarters,
    website: `https://${domain}`,
    socialLinks: {
      linkedin: website?.socialLinks?.linkedin || null,
      twitter: website?.socialLinks?.twitter || null,
      github: website?.socialLinks?.github || (githubData ? `https://github.com/${githubOrg}` : null),
      facebook: website?.socialLinks?.facebook || null,
    },
    techStack,
    emailProvider: dns?.emailProvider || null,
    hostingProvider: dns?.hostingProvider || null,
    sslOrg: ssl?.organization || null,
    fundingInfo: null, // v2: Crunchbase integration
    summary: ddgResult.summary || website?.description || null,
    confidence,
    sources,
  };

  setCached(cacheKey, profile);
  return profile;
}

export async function enrichContacts(domain: string): Promise<ContactInfo[]> {
  const cacheKey = getCacheKey('contacts', domain);
  const cached = getCached<ContactInfo[]>(cacheKey);
  if (cached) return cached;

  const contacts = await scrapeContacts(domain);
  setCached(cacheKey, contacts);
  return contacts;
}

export async function enrichTechStack(domain: string): Promise<TechStackItem[]> {
  const cacheKey = getCacheKey('tech', domain);
  const cached = getCached<TechStackItem[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`https://${domain}`, {
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LeadSpark/1.0)' },
    });
    const html = await response.text();
    const headers: Record<string, string> = {};
    response.headers.forEach((v, k) => { headers[k] = v; });

    const stack = detectTechStack(html, headers);
    setCached(cacheKey, stack);
    return stack;
  } catch {
    return [];
  }
}
