/**
 * LeadSpark MCP Server - Apify Actor entry point
 * Runs as an Apify Standby Actor with HTTP transport for MCP.
 * Also supports direct HTTP mode for local development.
 */
import express from 'express';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { createServer } from './server.js';

const PORT = parseInt(process.env.PORT || '3000', 10);

async function main() {
  const app = express();
  const mcpServer = createServer();

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', name: 'LeadSpark MCP', version: '1.0.0' });
  });

  // SSE endpoint for MCP
  app.get('/mcp', async (req, res) => {
    const transport = new SSEServerTransport('/mcp/messages', res);
    await mcpServer.connect(transport);
  });

  // Message endpoint for SSE transport
  app.post('/mcp/messages', async (req, res) => {
    // SSE transport handles this via the connection
    res.status(200).end();
  });

  app.listen(PORT, () => {
    console.log(`LeadSpark MCP server running on http://localhost:${PORT}`);
    console.log(`MCP endpoint: http://localhost:${PORT}/mcp`);
    console.log(`Health check: http://localhost:${PORT}/health`);
  });
}

main().catch((error) => {
  console.error('Failed to start LeadSpark server:', error);
  process.exit(1);
});
