import fs from "node:fs";
import path from "node:path";

const indexPath = path.resolve("index.json");
const raw = fs.readFileSync(indexPath, "utf8");
const data = JSON.parse(raw);

const errors = [];
const allowedCategories = new Set(["plugin", "skill", "agent", "mcp"]);
const allowedShelves = new Set([
  "featured",
  "developer-tools",
  "cloud-deploy",
  "research-browser",
  "productivity",
]);
const idPattern = /^[a-z0-9][a-z0-9._-]{2,}$/;
const semverPattern = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

if (data?.schemaVersion !== 1) {
  errors.push(`schemaVersion must be 1, got ${JSON.stringify(data?.schemaVersion)}`);
}
if (!Array.isArray(data?.plugins)) {
  errors.push("plugins must be an array");
} else {
  const seen = new Set();
  for (const [idx, entry] of data.plugins.entries()) {
    const label = `plugins[${idx}] (${entry?.id ?? "unknown"})`;
    for (const key of ["id", "name", "version", "description", "category", "author"]) {
      if (typeof entry?.[key] !== "string" || entry[key].trim().length === 0) {
        errors.push(`${label}: missing or empty required field "${key}"`);
      }
    }
    if (typeof entry?.id === "string") {
      if (!idPattern.test(entry.id)) {
        errors.push(`${label}: invalid id format`);
      }
      if (seen.has(entry.id)) {
        errors.push(`${label}: duplicate id`);
      }
      seen.add(entry.id);
    }
    if (typeof entry?.version === "string" && !semverPattern.test(entry.version)) {
      errors.push(`${label}: invalid semver "${entry.version}"`);
    }
    if (entry?.category && !allowedCategories.has(entry.category)) {
      errors.push(`${label}: invalid category "${entry.category}"`);
    }
    if (entry?.shelf && !allowedShelves.has(entry.shelf)) {
      errors.push(`${label}: invalid shelf "${entry.shelf}"`);
    }
    for (const urlField of ["repository", "homepage"]) {
      if (entry?.[urlField] && (typeof entry[urlField] !== "string" || !entry[urlField].startsWith("https://"))) {
        errors.push(`${label}: "${urlField}" must start with https://`);
      }
    }
    if (entry?.installSpec) {
      if (entry.installSpec.sourceKind !== "github" && entry.installSpec.sourceKind !== "npm") {
        errors.push(`${label}: installSpec.sourceKind must be "github" or "npm"`);
      }
      if (typeof entry.installSpec.spec !== "string" || !entry.installSpec.spec.trim()) {
        errors.push(`${label}: installSpec.spec must be a non-empty string`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("[validate-index] FAILED:");
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`[validate-index] PASS: ${data.plugins.length} plugin entries validated.`);
