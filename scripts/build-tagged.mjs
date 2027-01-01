import fs from "node:fs";
import path from "node:path";

const TOPIC = process.env.ZENSHI_PLUGIN_TOPIC || "zenshi-plugin";
const OUT_FILE = process.env.ZENSHI_TAGGED_OUT || path.resolve("dist/tagged.json");
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

const headers = {
  accept: "application/vnd.github+json",
  "user-agent": "zenshi-plugins-tagged-builder/1.0",
  ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
};

function inferCategory(name, description, topics) {
  const hay = `${name} ${description} ${topics.join(" ")}`.toLowerCase();
  if (hay.includes("mcp")) return "mcp";
  if (hay.includes("skill")) return "skill";
  if (hay.includes("agent")) return "agent";
  return "plugin";
}

async function searchPage(query, page) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=100&page=${page}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`GitHub search failed (HTTP ${res.status}): ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function collectAll(query) {
  const first = await searchPage(query, 1);
  const total = Math.min(Number(first.total_count || 0), 1000);
  const pages = Math.max(1, Math.ceil(total / 100));
  const items = [...(first.items || [])];
  for (let p = 2; p <= pages; p++) {
    const next = await searchPage(query, p);
    items.push(...(next.items || []));
  }
  return items;
}

const rawItems = await collectAll(`topic:${TOPIC} archived:false fork:false`);
const seen = new Set();
const plugins = [];

for (const r of rawItems) {
  const fullName = typeof r?.full_name === "string" ? r.full_name.trim() : "";
  const htmlUrl = typeof r?.html_url === "string" ? r.html_url.trim() : "";
  if (!fullName || !/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(htmlUrl)) {
    continue;
  }
  if (r.archived || r.disabled) continue;
  const key = fullName.toLowerCase();
  if (seen.has(key)) continue;
  seen.add(key);

  const name = typeof r.name === "string" && r.name.trim() ? r.name.trim() : fullName;
  const description =
    typeof r.description === "string" && r.description.trim()
      ? r.description.trim()
      : `Community GitHub repository (${fullName})`;
  const author =
    typeof r.owner?.login === "string" && r.owner.login.trim()
      ? r.owner.login.trim()
      : fullName.split("/")[0] || "community";
  const iconUrl =
    typeof r.owner?.avatar_url === "string" && r.owner.avatar_url.startsWith("https://")
      ? r.owner.avatar_url
      : undefined;
  const homepage =
    typeof r.homepage === "string" && r.homepage.startsWith("https://") ? r.homepage : htmlUrl;
  const topics = Array.isArray(r.topics)
    ? r.topics.filter((t) => typeof t === "string").map((t) => t.toLowerCase())
    : [];
  const stars = typeof r.stargazers_count === "number" ? r.stargazers_count : 0;

  plugins.push({
    id: `gh-topic.${key.replace("/", ".")}`,
    name,
    version: "0.0.0",
    description,
    category: inferCategory(name, description, topics),
    author,
    repository: htmlUrl,
    homepage,
    ...(iconUrl ? { iconUrl } : {}),
    stars,
    likes: stars,
    capabilities: topics.slice(0, 6),
    installSpec: {
      sourceKind: "github",
      spec: fullName,
    },
  });
}

plugins.sort((a, b) => (b.stars || 0) - (a.stars || 0));

const doc = {
  version: 1,
  generated: new Date().toISOString(),
  topic: TOPIC,
  plugins,
};

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, `${JSON.stringify(doc, null, 2)}\n`, "utf8");
console.log(`[build-tagged] Wrote ${plugins.length} plugin(s) for topic "${TOPIC}" -> ${OUT_FILE}`);
