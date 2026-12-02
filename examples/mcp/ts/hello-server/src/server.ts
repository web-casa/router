// The smallest useful MCP server: one tool with typed input and structured output.
// Every example in examples/mcp/ exposes the same `add` tool so the harness can
// compare SDKs with the same calls.
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod';

serveStdio(() => {
  const server = new McpServer({ name: 'hello-ts', version: '1.0.0' });

  server.registerTool(
    'add',
    {
      description: 'Add two numbers and return the sum.',
      inputSchema: z.object({ a: z.number(), b: z.number() }),
      outputSchema: z.object({ sum: z.number() }),
    },
    async ({ a, b }) => {
      const output = { sum: a + b };
      return { content: [{ type: 'text', text: JSON.stringify(output) }], structuredContent: output };
    },
  );

  return server;
});

// stdout carries JSON-RPC; anything meant for humans goes to stderr.
console.error('hello-ts: ready on stdio');
