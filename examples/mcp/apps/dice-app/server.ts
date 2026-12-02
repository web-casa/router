import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { localhostHostValidation, localhostOriginValidation, toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';

// The tool and the resource are tied together by this URI.
const viewUri = 'ui://dice/mcp-app.html';

function buildServer() {
  const server = new McpServer({ name: 'dice-app', version: '1.0.0' });

  registerAppTool(
    server,
    'roll_dice',
    {
      title: 'Roll a die',
      description: 'Roll a die with the given number of sides and show the result.',
      inputSchema: z.object({ sides: z.number().int().min(2).max(100).default(6) }),
      outputSchema: z.object({ sides: z.number(), value: z.number() }),
      _meta: { ui: { resourceUri: viewUri } },
    },
    async ({ sides }) => {
      const output = { sides, value: 1 + Math.floor(Math.random() * sides) };
      // Hosts without MCP Apps support still get a useful text answer.
      return { content: [{ type: 'text', text: `Rolled ${output.value} on a d${sides}.` }], structuredContent: output };
    },
  );

  registerAppResource(server, 'Dice view', viewUri, { mimeType: RESOURCE_MIME_TYPE }, async () => ({
    contents: [
      {
        uri: viewUri,
        mimeType: RESOURCE_MIME_TYPE,
        text: await readFile(new URL('./dist/mcp-app.html', import.meta.url), 'utf8'),
      },
    ],
  }));

  return server;
}

const handler = toNodeHandler(createMcpHandler(buildServer));
const validateHost = localhostHostValidation();
const validateOrigin = localhostOriginValidation();
const port = Number(process.env.PORT ?? 3001);

createServer((req, res) => {
  if (!validateHost(req, res) || !validateOrigin(req, res)) return;
  // A host that runs in a browser tab (such as basic-host) calls this server cross-origin.
  // The Origin was checked above, so it is a localhost page and can be echoed back.
  if (req.headers.origin) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, MCP-Protocol-Version');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] ?? '*',
    });
    res.end();
    return;
  }
  if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/mcp') {
    res.writeHead(404).end();
    return;
  }
  void handler(req, res);
}).listen(port, '127.0.0.1', () => {
  console.error(`dice-app: listening on http://127.0.0.1:${port}/mcp`);
});
