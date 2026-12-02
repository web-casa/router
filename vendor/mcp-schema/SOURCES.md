# Vendored MCP schemas

Copies of the official MCP JSON Schemas, used at build time by `sites/mcpdev-org/src/lib/spec-diff.ts` for the spec diff page. The build never fetches them. `scripts/checks/mcp-spec-diff.ts` checks that each file still matches the hash below.

| Version | Path in upstream | Upstream commit | Last commit touching the file | SHA-256 |
|---|---|---|---|---|
| 2025-11-25 | `schema/2025-11-25/schema.json` | `9850cae8923b0ee3d19a4476f1010b97aa161a55` | `c4c367f9f58296a7053f5c78a52fd02bfbb56a49` | `268a5f82ba70fd7e4b6dc4aa1e64f116f74b4d0edcb69dc046829c79dd4e97e7` |
| 2026-07-28 | `schema/2026-07-28/schema.json` | `9850cae8923b0ee3d19a4476f1010b97aa161a55` | `271ecc9accafdd9b83a3c869fa67c22953b2af80` | `ef70b61f99b6d2e5e3b46863822eab08dff6a45bedc7a08914e0e5b133f40203` |

- Upstream: https://github.com/modelcontextprotocol/modelcontextprotocol
- Raw URL pattern: `https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/<commit>/schema/<version>/schema.json`
- Downloaded: 2026-10-29

## License

The files are unmodified. Upstream licensing, quoted from the repository's `LICENSE` (copied in full to `LICENSE` in this directory):

> The MCP project is undergoing a licensing transition from the MIT License to the Apache License, Version 2.0 ("Apache-2.0"). All new code and specification contributions to the project are licensed under Apache-2.0. Documentation contributions (excluding specifications) are licensed under CC-BY-4.0.
>
> Contributions for which relicensing consent has been obtained are licensed under Apache-2.0. Contributions made by authors who originally licensed their work under the MIT License and who have not yet granted explicit permission to relicense remain licensed under the MIT License.

The schemas are part of the specification, so they are covered by Apache-2.0, with any remaining unrelicensed contributions under MIT.

To update: download the new file at a pinned commit, replace it here, update this table, and run `tsx scripts/checks/mcp-spec-diff.ts`.

`<version>/anchors.json` lists the definitions that have their own anchor on the official schema reference page (read 2026-10-29), so the diff page only links to anchors that exist.
