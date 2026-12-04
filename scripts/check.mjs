import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ignoredDirs = new Set([".git", "node_modules", ".arena", ".cache", "dist", "build"]);

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirs.has(entry.name)) continue;
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function resolveTarget(fromFile, url) {
  const clean = url.split("#")[0].split("?")[0];
  if (!clean) return null;
  if (clean.startsWith("/")) return resolve(root, "." + clean);
  return resolve(dirname(fromFile), clean);
}

const allFiles = walk(root);
const htmlFiles = allFiles.filter((file) => extname(file) === ".html");
const errors = [];
const oldBrand = /jm interactive|jmihub|jmi florida/i;

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const relative = file.slice(root.length + 1);

  if (oldBrand.test(html) && !relative.endsWith("launch.html")) {
    errors.push(`${relative}: contains an old brand or uppercase email reference`);
  }

  const refs = [...html.matchAll(/(?:href|src)=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|#)/i.test(ref)) continue;
    const target = resolveTarget(file, ref);
    if (!target) continue;

    let found = existsSync(target);
    if (!found && existsSync(target) && statSync(target).isDirectory()) found = existsSync(resolve(target, "index.html"));
    if (!found && extname(target) === "" && existsSync(target + ".html")) found = true;
    if (!found && existsSync(target) && statSync(target).isDirectory()) found = existsSync(resolve(target, "index.html"));

    if (!found) errors.push(`${relative}: missing local target ${ref}`);
  }
}

const required = [
  "index.html",
  "services.html",
  "work.html",
  "about.html",
  "contact.html",
  "notes.html",
  "tools.html",
  "tools/useful-test.html",
  "tools/workflow-audit.html",
  "tools/website-preflight.html",
  "search.html",
  "search-index.json",
  "assets/diagnostics.js",
  "assets/tools.js",
  "assets/search.js",
  "feed.xml",
  "launch.html",
  "privacy.html",
  "terms.html",
  "assets/style.css",
  "assets/main.js",
  "assets/favicon.svg",
  "assets/og-image.png",
  "sitemap.xml",
  "robots.txt",
  "netlify.toml",
  "CHECKLIST.md",
  "README.md"
];

for (const file of required) {
  if (!existsSync(resolve(root, file))) errors.push(`Missing required file: ${file}`);
}

const sitemap = readFileSync(resolve(root, "sitemap.xml"), "utf8");
if (!sitemap.includes("<urlset")) {
  errors.push("sitemap.xml does not look like a sitemap");
}

try {
  const searchIndex = JSON.parse(readFileSync(resolve(root, "search-index.json"), "utf8"));
  for (const entry of searchIndex) {
    if (!entry.title || !entry.url || !entry.type) errors.push(`Search index entry is incomplete: ${JSON.stringify(entry)}`);
    if (entry.url && !existsSync(resolve(root, entry.url))) errors.push(`Search index points to missing file: ${entry.url}`);
  }
} catch (error) {
  errors.push(`search-index.json is invalid: ${error.message}`);
}

if (errors.length) {
  console.error("Site check failed:\n");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}

console.log(`Site check passed: ${htmlFiles.length} HTML pages, local links resolved, required files present.`);
