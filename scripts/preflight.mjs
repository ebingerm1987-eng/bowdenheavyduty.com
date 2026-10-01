#!/usr/bin/env node
/*
 * Pre-launch check. No dependencies: `node scripts/preflight.mjs`
 *
 *   - reads assets/js/config.js and tells you what's still blank / malformed
 *   - checks every local href/src in every .html file points at a real file
 *   - checks every <use href="...icons.svg#name"> and every icon named in trades.js exists
 *   - checks sitemap.xml only lists pages that exist
 *
 * Warnings (blank settings) don't fail the run; broken links do.
 * Add --strict to make warnings fail too (handy as a deploy gate).
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const strict = process.argv.includes("--strict");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

let errors = 0, warnings = 0;
const err = (m) => { errors++; console.log(`  \u2717 ${m}`); };
const warn = (m) => { warnings++; console.log(`  ! ${m}`); };
const ok = (m) => console.log(`  \u2713 ${m}`);

/* Evaluate a browser script in a sandbox and hand back its `window`. */
function loadWindow(rels) {
  const win = {};
  win.window = win;
  vm.createContext(win);
  for (const rel of rels) vm.runInContext(read(rel), win, { filename: rel });
  return win;
}

/* ---------------- 1. config ---------------- */
console.log("\nSettings (assets/js/config.js)");
const cfg = loadWindow(["assets/js/config.js"]).JMI_CONFIG || {};
const digits = (s) => String(s || "").replace(/\D/g, "");

if (!cfg.email) warn("email is blank: contact details are hidden and the form can't fall back to email");
else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cfg.email)) err(`email doesn't look valid: ${cfg.email}`);
else ok(`email: ${cfg.email}`);

if (!cfg.phone) warn("phone is blank: the phone number is hidden on the site");
else if (digits(cfg.phone).length < 10) err(`phone needs at least 10 digits: ${cfg.phone}`);
else ok(`phone: ${cfg.phone}`);

if (!cfg.formEndpoint) {
  warn(cfg.email
    ? "formEndpoint is blank: the contact form will open the visitor's email app (works, but you lose leads from people without one set up)"
    : "formEndpoint and email are both blank: the contact form CAN'T deliver leads yet");
} else if (!/^https:\/\//.test(cfg.formEndpoint)) err("formEndpoint must start with https://");
else ok("formEndpoint is set");

for (const plan of ["starter", "pro", "full"]) {
  const link = (cfg.payLinks || {})[plan];
  if (!link) warn(`payLinks.${plan} is blank: the "${plan}" button jumps to the contact form instead of checkout`);
  else if (!/^https:\/\//.test(link)) err(`payLinks.${plan} must start with https://`);
  else ok(`payLinks.${plan} is set`);
}
if (!cfg.legalName) console.log("  \u00b7 legalName is blank: the legal pages will just say \"" + (cfg.brand || "JMI Hub") + "\" (set it once you have an LLC / DBA)");

/* ---------------- 2. links + assets ---------------- */
const htmlFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules" || e.name === "scripts") continue;
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) walk(rel);
    else if (e.name.endsWith(".html")) htmlFiles.push(rel);
  }
})(".");

const sprite = read("assets/icons.svg");
const symbols = new Set([...sprite.matchAll(/<symbol[^>]*\bid="([^"]+)"/g)].map((m) => m[1]));

console.log(`\nLinks and assets (${htmlFiles.length} HTML files, ${symbols.size} icons in the sprite)`);
const resolveLocal = (ref, fromRel) => {
  let p = ref.split("#")[0].split("?")[0];
  if (!p) return null;
  p = p.startsWith("/") ? p.slice(1) : path.posix.join(path.posix.dirname(fromRel), p);
  if (p === "" || p.endsWith("/")) p += "index.html";
  return p;
};

let checked = 0;
for (const file of htmlFiles) {
  const html = read(file).replace(/<!--[\s\S]*?-->/g, "");
  for (const m of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    const ref = m[1];
    if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) continue; // external, mailto:, tel:, data:, anchors
    const target = resolveLocal(ref, file);
    if (!target) continue;
    checked++;
    if (!exists(target) && !exists(target.replace(/index\.html$/, ""))) err(`${file}: "${ref}" -> ${target} not found`);
    if (/icons\.svg#/.test(ref)) {
      const id = ref.split("#")[1];
      if (!symbols.has(id)) err(`${file}: icon "${id}" is not in the sprite`);
    }
  }
}
if (!errors) ok(`${checked} local references all resolve`);

/* icons named in trades.js + builder/preview code */
try {
  const win = loadWindow(["assets/js/trades.js"]);
  const names = new Set();
  for (const t of Object.values(win.JMI_TRADES || {})) {
    if (t.icon) names.add(t.icon);
    for (const s of t.services || []) names.add(s[0]);
  }
  const before = errors;
  for (const n of names) if (!symbols.has(n)) err(`trades.js uses icon "${n}" which is not in the sprite`);
  if (errors === before) ok(`${names.size} icons used by trade presets all exist`);
} catch (e) { err(`couldn't evaluate trades.js: ${e.message}`); }

/* ---------------- 3. sitemap ---------------- */
console.log("\nSitemap");
if (!exists("sitemap.xml")) warn("sitemap.xml is missing");
else {
  const before = errors;
  for (const m of read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const u = new URL(m[1]);
    const target = resolveLocal(u.pathname, "index.html");
    if (!exists(target)) err(`sitemap lists ${u.pathname} but ${target} doesn't exist`);
  }
  if (errors === before) ok("every sitemap URL has a page");
}
for (const f of ["favicon.svg", "robots.txt", "404.html", "assets/og.png"]) {
  if (!exists(f)) err(`${f} is missing`);
}

/* ---------------- summary ---------------- */
console.log(`\n${errors} error(s), ${warnings} warning(s)`);
if (errors) { console.log("Fix the errors above before deploying."); process.exit(1); }
if (warnings) {
  console.log(strict ? "Strict mode: warnings count as failures." : "Warnings are fine for testing, but fill them in before you go live.");
  process.exit(strict ? 1 : 0);
}
console.log("All set. Ready to launch.");
