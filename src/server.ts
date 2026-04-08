import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { researchCompanySchema, handleResearchCompany } from './tools/research-company.js';
import { findContactsSchema, handleFindContacts } from './tools/find-contacts.js';
import { lookupTechStackSchema, handleLookupTechStack } from './tools/lookup-tech-stack.js';

export function createServer() {
  const server = new McpServer({
    name: 'LeadSpark',
    version: '1.0.0',
    description: 'Research any company or person from your AI IDE. Get company info, tech stack, contacts, and emails.',
  });

  // Tool 1: Full company research
  server.tool(
    'research_company',
    'Research a company by domain or name. Returns company info, tech stack, social links, hosting, email provider, and more. Aggregates data from website scraping, DNS, SSL certificates, GitHub, and DuckDuckGo.',
    researchCompanySchema.shape,
    async (input) => {
      const result = await handleResearchCompany(input);
      return result;
    }
  );

  // Tool 2: Find contacts at a company
  server.tool(
    'find_contacts',
    'Find key people at a company. Scrapes team/about pages for names, titles, and LinkedIn URLs. Generates probable email addresses using common patterns.',
    findContactsSchema.shape,
    async (input) => {
      const result = await handleFindContacts(input);
      return result;
    }
  );

  // Tool 3: Tech stack detection
  server.tool(
    'lookup_tech_stack',
    'Detect technologies used on a website. Identifies CMS, frameworks, analytics, CDN, hosting, chat tools, payment processors, and more from HTML, headers, and meta tags.',
    lookupTechStackSchema.shape,
    async (input) => {
      const result = await handleLookupTechStack(input);
      return result;
    }
  );

  return server;
}
