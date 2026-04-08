import { z } from 'zod';
import { enrichContacts } from '../enrichment/orchestrator.js';
import { normalizeDomain } from '../utils/domain.js';

export const findContactsSchema = z.object({
  query: z
    .string()
    .describe('Company domain (e.g. "stripe.com") or URL to find contacts for'),
});

export type FindContactsInput = z.infer<typeof findContactsSchema>;

export async function handleFindContacts(input: FindContactsInput) {
  const domain = normalizeDomain(input.query);
  const contacts = await enrichContacts(domain);

  if (contacts.length === 0) {
    return {
      content: [{
        type: 'text' as const,
        text: `No contacts found for ${domain}. The company may not have a public team page, or it may require authentication to access.\n\nTry:\n- Checking their LinkedIn company page\n- Looking at their GitHub organization members\n- Searching "${domain} team" on Google`,
      }],
    };
  }

  const lines: string[] = [];
  lines.push(`# Contacts at ${domain}`);
  lines.push(`Found ${contacts.length} people:`);
  lines.push('');

  for (const contact of contacts) {
    lines.push(`### ${contact.name}`);
    if (contact.title) lines.push(`**Title:** ${contact.title}`);
    if (contact.email) {
      const conf = Math.round(contact.emailConfidence * 100);
      lines.push(`**Email:** ${contact.email} (${conf}% confidence)`);
    }
    if (contact.linkedinUrl) lines.push(`**LinkedIn:** ${contact.linkedinUrl}`);
    lines.push(`*Source: ${contact.source}*`);
    lines.push('');
  }

  lines.push('---');
  lines.push('*Email addresses are pattern-based guesses. Verify before sending.*');

  return {
    content: [{ type: 'text' as const, text: lines.join('\n') }],
    structuredData: contacts,
  };
}
