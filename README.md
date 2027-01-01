# zenshi-plugins

Community plugin, skill, agent, and MCP registry index for [Zenshi](https://github.com/Zenshi-dev/zenshi).

## Registry URLs

Zenshi Desktop syncs marketplace metadata from:

- **Curated registry (`main/index.json`)**:
  ```text
  https://raw.githubusercontent.com/Zenshi-dev/zenshi-plugins/main/index.json
  ```
- **Auto-discovered community catalog (`dist/tagged.json`, rebuilt every 30 min)**:
  ```text
  https://raw.githubusercontent.com/Zenshi-dev/zenshi-plugins/dist/tagged.json
  ```

## Two Ways to Publish Your Extension

### Option A: Automatic Discovery (Fastest — No PR Required)

1. Push your public Zenshi plugin repository to GitHub (with a valid `zenshi-plugin.json` manifest at the repo root).
2. Add the GitHub repository topic **`zenshi-plugin`** (**About → Topics**).
3. That's it! Our scheduled workflow refreshes `dist/tagged.json` every 30 minutes, and Zenshi Desktop automatically displays it under **Plugins → Community (Unreviewed)**.

> Users can also install any repo directly inside Zenshi without waiting via **Plugins → + Add** using `owner/repo`, `github:owner/repo`, or `npm:package`.

### Option B: Curated Listing (Verified in `index.json`)

1. Fork this repository and add your entry to `index.json`.
2. Provide `id`, `name`, `version` (semver), `description`, `category` (`plugin` | `skill` | `agent` | `mcp`), `author`, and an optional `installSpec` (`{ "sourceKind": "github" | "npm", "spec": "owner/repo" }`).
3. Run locally:
   ```bash
   node scripts/validate-index.mjs
   ```
4. Open a Pull Request. CI verifies schema validity, unique IDs, semver strings, and HTTPS links. Once merged, your extension appears in the curated marketplace.

## 中文说明（两种发布方式）

- **方式 A（最快，免提 PR）**：给你的公开 GitHub 插件仓库加上 **`zenshi-plugin`** 标签（Topic），仓库定时任务会每 30 分钟自动抓取生成 `dist/tagged.json`，Zenshi 桌面端打开「插件」页即可自动发现并标记为「社区 · 未审核」。
- **方式 B（官方精选收录）**：Fork 本仓库，在 `index.json` 中新增条目，运行 `node scripts/validate-index.mjs` 校验通过后提 PR；合并后进入精选市场列表。

## Layout

- `index.json` — canonical Marketplace v1 curated registry catalog
- `schema/plugin-index.schema.json` — JSON Schema (draft 2020-12) for submissions
- `scripts/validate-index.mjs` — zero-dependency validation script run in CI
- `scripts/build-tagged.mjs` — zero-dependency community topic catalog builder (published to `dist/tagged.json`)

## Security

Entries listed in this registry are metadata records only. Auto-discovered community repositories are marked **Unreviewed**, and Zenshi Desktop requires explicit user trust confirmation before cloning or installing third-party GitHub or npm packages.

## License

Apache-2.0 — see [LICENSE](LICENSE).
