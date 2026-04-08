#!/usr/bin/env node
/**
 * LeadSpark MCP Server - stdio transport
 * Use this for direct local installs via npx or npm.
 *
 * Usage in Claude Code / Cursor MCP config:
 * {
 *   "mcpServers": {
 *     "leadspark": {
 *       "command": "npx",
 *       "args": ["leadspark-mcp"]
 *     }
 *   }
 * }
 */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.js';

async function main() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('LeadSpark MCP server running on stdio');
}

main().catch((error) => {
  console.error('Failed to start LeadSpark MCP server:', error);
  process.exit(1);
});
