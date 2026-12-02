import { createServer } from 'node:http';
import { localhostHostValidation, localhostOriginValidation, toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';

// The same factory serves every request. Nothing is kept between requests.
function buildServer() {
  const server = new McpServer({ name: 'hello-ts-http', version: '1.0.0' });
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
}

const handler = toNodeHandler(createMcpHandler(buildServer));
const validateHost = localhostHostValidation();
const validateOrigin = localhostOriginValidation();
const port = Number(process.env.PORT ?? 3000);

createServer((req, res) => {
  // Reject requests whose Host or Origin is not localhost (DNS rebinding protection).
  if (!validateHost(req, res) || !validateOrigin(req, res)) return;
  if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/mcp') {
    res.writeHead(404).end();
    return;
  }
  void handler(req, res);
}).listen(port, '127.0.0.1', () => {
  console.error(`hello-ts-http: listening on http://127.0.0.1:${port}/mcp`);
});
