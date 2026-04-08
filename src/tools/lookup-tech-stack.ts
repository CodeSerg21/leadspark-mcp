import { z } from 'zod';
import { enrichTechStack } from '../enrichment/orchestrator.js';
import { normalizeDomain } from '../utils/domain.js';

export const lookupTechStackSchema = z.object({
  query: z
    .string()
    .describe('Website domain (e.g. "stripe.com") or URL to detect technologies on'),
});

export type LookupTechStackInput = z.infer<typeof lookupTechStackSchema>;

export async function handleLookupTechStack(input: LookupTechStackInput) {
  const domain = normalizeDomain(input.query);
  const stack = await enrichTechStack(domain);

  if (stack.length === 0) {
    return {
      content: [{
        type: 'text' as const,
        text: `No technologies detected on ${domain}. The site may be blocking automated requests or using server-rendered content without client-side frameworks.`,
      }],
    };
  }

  const lines: string[] = [];
  lines.push(`# Tech Stack for ${domain}`);
  lines.push(`Detected ${stack.length} technologies:`);
  lines.push('');

  // Group by category
  const grouped: Record<string, { name: string; confidence: number }[]> = {};
  for (const tech of stack) {
    if (!grouped[tech.category]) grouped[tech.category] = [];
    grouped[tech.category].push({ name: tech.name, confidence: tech.confidence });
  }

  for (const [category, techs] of Object.entries(grouped)) {
    lines.push(`## ${category}`);
    for (const tech of techs) {
      const conf = Math.round(tech.confidence * 100);
      lines.push(`- ${tech.name} (${conf}% confidence)`);
    }
    lines.push('');
  }

  return {
    content: [{ type: 'text' as const, text: lines.join('\n') }],
    structuredData: stack,
  };
}
