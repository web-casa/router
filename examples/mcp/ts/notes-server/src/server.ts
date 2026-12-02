import { McpServer, ResourceNotFoundError, ResourceTemplate } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod';

// In a real server this would be a database or a folder of files.
const notes: Record<string, { title: string; body: string }> = {
  welcome: { title: 'Welcome', body: 'MCP servers offer tools, resources and prompts.' },
  release: { title: 'Release checklist', body: 'Run the tests, bump the version, tag the commit.' },
};

serveStdio(() => {
  const server = new McpServer({ name: 'notes-ts', version: '1.0.0' });

  // A fixed resource: one URI, one piece of content.
  server.registerResource(
    'note-index',
    'notes://index',
    { title: 'All notes', description: 'One line per note.', mimeType: 'text/plain' },
    async (uri) => ({
      contents: [{ uri: uri.href, text: Object.entries(notes).map(([id, n]) => `${id}: ${n.title}`).join('\n') }],
    }),
  );

  // A resource template: one pattern, many URIs. `list` tells clients which ones exist.
  server.registerResource(
    'note',
    new ResourceTemplate('notes://{id}', {
      list: async () => ({
        resources: Object.entries(notes).map(([id, n]) => ({ uri: `notes://${id}`, name: id, title: n.title })),
      }),
    }),
    { title: 'Note', mimeType: 'text/markdown' },
    async (uri, { id }) => {
      const note = notes[String(id)];
      // Sent as JSON-RPC error -32602 with data { uri }, as 2026-07-28 requires.
      if (!note) throw new ResourceNotFoundError(uri.href);
      return { contents: [{ uri: uri.href, text: `# ${note.title}\n\n${note.body}` }] };
    },
  );

  // A prompt: a message template the user picks, with arguments.
  server.registerPrompt(
    'summarize-note',
    {
      title: 'Summarize a note',
      description: 'Ask the model for a one-sentence summary of a note.',
      argsSchema: z.object({ id: z.string().describe('Note id, such as welcome') }),
    },
    ({ id }) => ({
      messages: [
        {
          role: 'user',
          content: { type: 'resource', resource: { uri: `notes://${id}`, text: notes[id]?.body ?? '', mimeType: 'text/markdown' } },
        },
        { role: 'user', content: { type: 'text', text: 'Summarize this note in one sentence.' } },
      ],
    }),
  );

  // A tool, so the model can find notes on its own.
  server.registerTool(
    'search_notes',
    {
      description: 'Return the ids of notes whose title or body contains the query.',
      inputSchema: z.object({ query: z.string() }),
      outputSchema: z.object({ ids: z.array(z.string()) }),
    },
    async ({ query }) => {
      const q = query.toLowerCase();
      const ids = Object.keys(notes).filter((id) => `${notes[id].title} ${notes[id].body}`.toLowerCase().includes(q));
      return { content: [{ type: 'text', text: JSON.stringify({ ids }) }], structuredContent: { ids } };
    },
  );

  return server;
});
console.error('notes-ts: ready on stdio');
