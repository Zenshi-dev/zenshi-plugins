# zenshi-plugins

Community plugin, skill, agent, and MCP registry index for [Zenshi](https://github.com/Zenshi-dev/zenshi).

## Registry Index URL

Zenshi Desktop syncs marketplace metadata directly from:

```text
https://raw.githubusercontent.com/Zenshi-dev/zenshi-plugins/main/index.json
```

## Layout

- `index.json` — canonical Marketplace v1 registry catalog
- `schema/plugin-index.schema.json` — JSON Schema (draft 2020-12) for submissions
- `scripts/validate-index.mjs` — zero-dependency validation script run in CI

## Submitting an Extension

1. Fork this repository and add your entry to `index.json`.
2. Provide `id`, `name`, `version` (semver), `description`, `category` (`plugin` | `skill` | `agent` | `mcp`), `author`, and an optional `installSpec` (`{ "sourceKind": "github" | "npm", "spec": "owner/repo" }`).
3. Run locally:
   ```bash
   node scripts/validate-index.mjs
   ```
4. Open a Pull Request. CI verifies schema validity, unique IDs, semver strings, and HTTPS links.

## Security

Entries listed in this registry are metadata records only. Zenshi Desktop requires explicit user trust confirmation before cloning or installing third-party GitHub or npm packages.

## License

Apache-2.0 — see [LICENSE](LICENSE).
