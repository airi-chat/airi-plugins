#!/usr/bin/env node
// Checks the repo without dependencies: node scripts/check.mjs
//
// - every JSON file parses;
// - each marketplace entry points at a plugin with a manifest of that name;
// - each plugin's connector URL is the one in catalog/airi-mcp.json;
// - each skill has `name` (matching its folder) and `description`;
// - every tool or prompt a skill names exists in catalog/airi-mcp.json, so a
//   skill can't send the model to a tool the connector doesn't offer.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(
  /^\/([A-Za-z]:)/,
  "$1",
);
const problems = [];
const fail = (file, message) =>
  problems.push(`${relative(root, file)}: ${message}`);

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    fail(file, `invalid JSON (${error.message})`);
    return null;
  }
}

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, found);
    else found.push(path);
  }
  return found;
}

const files = walk(root);
for (const file of files.filter((f) => f.endsWith(".json"))) readJson(file);

const catalogFile = join(root, "catalog", "airi-mcp.json");
const catalog = readJson(catalogFile) ?? { tools: [], prompts: [], server: {} };
const known = new Set([
  ...catalog.tools.map((tool) => tool.name),
  ...catalog.prompts.map((prompt) => prompt.name),
]);

// Tool-shaped names: a verb, then snake_case words.
const TOOL_NAME =
  /`((?:list|get|create|search|update|delete|send|read|run)_[a-z0-9_]+)`/g;

const marketplaceFile = join(root, ".claude-plugin", "marketplace.json");
const marketplace = readJson(marketplaceFile) ?? { plugins: [] };
for (const entry of marketplace.plugins) {
  const dir = join(root, entry.source);
  const manifestFile = join(dir, ".claude-plugin", "plugin.json");
  if (!existsSync(manifestFile)) {
    fail(marketplaceFile, `${entry.name}: no ${relative(root, manifestFile)}`);
    continue;
  }
  const manifest = readJson(manifestFile);
  if (manifest && manifest.name !== entry.name) {
    fail(
      manifestFile,
      `name "${manifest.name}" differs from the marketplace entry "${entry.name}"`,
    );
  }

  const mcpFile = join(dir, ".mcp.json");
  const mcp = existsSync(mcpFile) ? readJson(mcpFile) : null;
  for (const [name, server] of Object.entries(mcp?.mcpServers ?? {})) {
    if (server.url !== catalog.server.url) {
      fail(
        mcpFile,
        `${name} points at ${server.url}, the catalog at ${catalog.server.url}`,
      );
    }
  }

  const skillsDir = join(dir, "skills");
  if (!existsSync(skillsDir)) continue;
  for (const skill of readdirSync(skillsDir)) {
    const file = join(skillsDir, skill, "SKILL.md");
    if (!existsSync(file)) {
      fail(join(skillsDir, skill), "no SKILL.md");
      continue;
    }
    const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "";
    const field = (key) =>
      new RegExp(`^${key}:\\s*(.+)$`, "m").exec(front)?.[1]?.trim();
    if (field("name") !== skill)
      fail(file, `frontmatter name must be "${skill}"`);
    if (!field("description")) fail(file, "frontmatter needs a description");
    for (const [, name] of text.matchAll(TOOL_NAME)) {
      if (!known.has(name)) {
        fail(
          file,
          `names \`${name}\`, which the Airi connector does not offer (catalog/airi-mcp.json)`,
        );
      }
    }
  }
}

if (problems.length > 0) {
  console.error(problems.map((problem) => `✗ ${problem}`).join("\n"));
  process.exit(1);
}
console.log(
  `✓ ${marketplace.plugins.length} plugin(s), ${known.size} catalog capabilities, all checks passed`,
);
