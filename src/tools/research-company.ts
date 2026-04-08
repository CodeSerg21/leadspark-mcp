import { z } from 'zod';
import { enrichCompany } from '../enrichment/orchestrator.js';
import { normalizeDomain } from '../utils/domain.js';

export const researchCompanySchema = z.object({
  query: z
    .string()
    .describe('Company domain (e.g. "stripe.com"), URL, or company name'),
});

export type ResearchCompanyInput = z.infer<typeof researchCompanySchema>;

export async function handleResearchCompany(input: ResearchCompanyInput) {
  const domain = normalizeDomain(input.query);
  const profile = await enrichCompany(domain);

  // Format as readable text for the AI
  const lines: string[] = [];
  lines.push(`# ${profile.name || domain}`);
  lines.push('');

  if (profile.description) {
    lines.push(`**Description:** ${profile.description}`);
    lines.push('');
  }

  lines.push('## Company Info');
  if (profile.industry) lines.push(`- **Industry:** ${profile.industry}`);
  if (profile.headquarters) lines.push(`- **Headquarters:** ${profile.headquarters}`);
  if (profile.foundedYear) lines.push(`- **Founded:** ${profile.foundedYear}`);
  if (profile.employeeEstimate) lines.push(`- **Employees:** ${profile.employeeEstimate}`);
  if (profile.emailProvider) lines.push(`- **Email Provider:** ${profile.emailProvider}`);
  if (profile.hostingProvider) lines.push(`- **Hosting:** ${profile.hostingProvider}`);
  if (profile.sslOrg) lines.push(`- **SSL Organization:** ${profile.sslOrg}`);
  lines.push(`- **Website:** ${profile.website}`);
  lines.push('');

  lines.push('## Social Links');
  if (profile.socialLinks.linkedin) lines.push(`- **LinkedIn:** ${profile.socialLinks.linkedin}`);
  if (profile.socialLinks.twitter) lines.push(`- **Twitter/X:** ${profile.socialLinks.twitter}`);
  if (profile.socialLinks.github) lines.push(`- **GitHub:** ${profile.socialLinks.github}`);
  if (profile.socialLinks.facebook) lines.push(`- **Facebook:** ${profile.socialLinks.facebook}`);
  lines.push('');

  if (profile.techStack.length > 0) {
    lines.push('## Tech Stack');
    const grouped: Record<string, string[]> = {};
    for (const tech of profile.techStack) {
      if (!grouped[tech.category]) grouped[tech.category] = [];
      grouped[tech.category].push(tech.name);
    }
    for (const [category, techs] of Object.entries(grouped)) {
      lines.push(`- **${category}:** ${techs.join(', ')}`);
    }
    lines.push('');
  }

  if (profile.summary) {
    lines.push('## Summary');
    lines.push(profile.summary);
    lines.push('');
  }

  lines.push(`---`);
  lines.push(`*Sources: ${profile.sources.join(', ')} | Confidence scores: ${JSON.stringify(profile.confidence)}*`);

  return {
    content: [{ type: 'text' as const, text: lines.join('\n') }],
    structuredData: profile,
  };
}
