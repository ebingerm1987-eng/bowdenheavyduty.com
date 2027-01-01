#!/usr/bin/env node
/* Build the static HTML from the shared site config and partial sources.
 * GitHub Pages receives the generated files; no runtime partial fetch is needed.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'site-config.json');
const PARTIAL_DIR = path.join(ROOT, 'partials');
// These four public route guides use dispatch copy without pricing promises.
// Keep the generic partial unchanged for the other service and repair pages.
const I10_DISPATCH_PAGES = new Set([
  'services/i-10-truck-repair-cottondale-grand-ridge.html',
  'services/i-10-truck-repair-defuniak-springs.html',
  'services/i-10-truck-repair-marianna.html',
  'services/i-10-truck-repair-ponce-de-leon-tallahassee.html'
]);
// Scheduled oil, lube and PM pages need intake and scheduling guidance rather
// than breakdown-only steps. Keep this in the component build, not in generated HTML.
const MAINTENANCE_DISPATCH_PAGES = new Set([
  'services/preventive-maintenance.html',
  'repairs/oil-fluid.html',
  'repairs/express-lube.html'
]);
const checkOnly = process.argv.includes('--check');
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatList(items) {
  if (items.length < 2) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`;
}

const coverage = config.coverage;
const routeCommunities = formatList(coverage.route_communities);
const countyList = formatList(coverage.counties);
const priorityZones = coverage.priority_zones.map((zone) => zone.label).join(' and ');
const coverageText = {
  summary: `24/7 mobile breakdown dispatch from ${coverage.base_city}, ${coverage.base_state}, with an approximate ${coverage.radius_miles}-mile straight-line radius and service from ${coverage.corridor}, including ${routeCommunities}.`,
  priority_zones: priorityZones,
  counties: `${countyList} counties.`,
  disclaimer: 'Approximate straight-line distance to an estimated ZIP-code location—not road mileage or a guaranteed arrival time; dispatch confirms availability and ETA on every call.',
  footer_summary: `24/7 mobile breakdown dispatch from ${coverage.base_city}, ${coverage.base_state}: approximate ${coverage.radius_miles}-mile straight-line radius; ${coverage.corridor} (${routeCommunities}); priority I-10 and US 231 / Highway 231; six-county core ${countyList}. Dispatch confirms availability and ETA.`
};

function baseTokens() {
  return {
    phone_display: escapeHtml(config.business.phone_display),
    phone_href: escapeHtml(config.business.phone_href),
    email: escapeHtml(config.business.email),
    'coverage.base_city': escapeHtml(coverage.base_city),
    'coverage.base_state': escapeHtml(coverage.base_state),
    'coverage.corridor': escapeHtml(coverage.corridor),
    'coverage.route_communities': escapeHtml(routeCommunities),
    'coverage.summary': escapeHtml(coverageText.summary),
    'coverage.priority_zones': escapeHtml(coverageText.priority_zones),
    'coverage.counties': escapeHtml(coverageText.counties),
    'coverage.disclaimer': escapeHtml(coverageText.disclaimer),
    'coverage.footer_summary': escapeHtml(coverageText.footer_summary)
  };
}

function priorityZoneCards() {
  return coverage.priority_zones.map((zone) => `
    <article class="priority-zone-card">
      <span class="priority-zone-kicker">Priority dispatch zone</span>
      <h4>${escapeHtml(zone.label)}</h4>
      <p>${escapeHtml(zone.description)}</p>
    </article>`).join('');
}

function communityChips() {
  const communities = [`${coverage.base_city} (Base)`, ...coverage.cities.filter((city) => city !== coverage.base_city)];
  return communities.map((community) => `\n    <li>${escapeHtml(community)}</li>`).join('');
}

function fallbackTokens() {
  const phoneNumber = config.business.phone_href.replace(/^tel:/, '');
  const smsHref = `sms:${phoneNumber}?body=${encodeURIComponent(config.fallback.sms_body)}`;
  const mailtoHref = `mailto:${config.business.email}?subject=${encodeURIComponent(config.fallback.email_subject)}&body=${encodeURIComponent(config.fallback.email_body)}`;
  return {
    sms_href: escapeHtml(smsHref),
    mailto_href: escapeHtml(mailtoHref)
  };
}

function renderPartial(name, heroClass = 'page-hero-lead') {
  const partialName = name === 'coverage-hero' && heroClass === 'hero-lead' ? 'homepage-hero' : name;
  const file = path.join(PARTIAL_DIR, `${partialName}.partial`);
  let content = fs.readFileSync(file, 'utf8').trim();
  const tokens = { ...baseTokens(), hero_class: heroClass };
  if (name === 'coverage-intro') {
    tokens.coverage_summary = renderPartial('coverage-summary-intro');
  } else if (name === 'coverage-card' || name === 'coverage-overview') {
    tokens.coverage_summary = renderPartial('coverage-summary');
  }
  if (name === 'coverage-zones' || name === 'community-chips') {
    tokens.priority_zone_cards = priorityZoneCards();
    tokens.community_chips = communityChips();
  }
  if (name === 'breakdown-fallback') {
    Object.assign(tokens, fallbackTokens());
  }
  content = content.replace(/{{[^{}]+}}/g, (token) => {
    const key = token.slice(2, -2);
    if (!(key in tokens)) throw new Error(`Unknown token ${token} in ${name}.partial`);
    return tokens[key];
  });
  return content;
}

function marked(name, content) {
  return `<!-- bhd:${name}:start -->\n${content}\n<!-- bhd:${name}:end -->`;
}

function markedPattern(name) {
  return new RegExp(`<!-- bhd:${name}:start -->[\\s\\S]*?<!-- bhd:${name}:end -->`);
}

function applyComponent(html, name, content, legacyPattern, replacement) {
  const pattern = markedPattern(name);
  if (pattern.test(html)) return html.replace(pattern, marked(name, content));
  if (!legacyPattern) return html;
  let found = false;
  const updated = html.replace(legacyPattern, (...args) => {
    found = true;
    return replacement(...args);
  });
  return found ? updated : html;
}

function canonicalAreas() {
  return [
    ...coverage.cities.map((name) => ({
      '@type': name === 'Youngstown' ? 'Place' : 'City', name
    })),
    ...coverage.counties.map((name) => ({
      '@type': 'AdministrativeArea', name: `${name} County, Florida`
    })),
    ...coverage.priority_zones.map((zone) => ({
      '@type': 'Place', name: zone.schema_name
    }))
  ];
}

function updateJsonLd(html) {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (match, open, raw, close) => {
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return match; // The source audit reports malformed JSON-LD separately.
    }
    let changed = false;
    function walk(value) {
      if (Array.isArray(value)) {
        value.forEach(walk);
        return;
      }
      if (!value || typeof value !== 'object') return;
      const types = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
      if (types.some((type) => ['Service', 'AutoRepair', 'EmergencyService'].includes(type))) {
        value.areaServed = canonicalAreas();
        changed = true;
      }
      if (types.includes('AutoRepair')) {
        // The verified 24/7 hours apply to phone dispatch, not shop visits.
        value['@type'] = 'AutoRepair';
        value.contactPoint = {
          '@type': 'ContactPoint',
          contactType: 'Emergency roadside dispatch',
          telephone: config.business.phone_href.replace(/^tel:/, ''),
          hoursAvailable: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
              .map((day) => `https://schema.org/${day}`),
            opens: '00:00',
            closes: '23:59'
          }
        };
      }
      Object.values(value).forEach(walk);
    }
    walk(data);
    if (!changed) return match;
    const serialized = JSON.stringify(data, null, 2).replace(/[^\x00-\x7F]/g, (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`);
    return `${open}\n${serialized}\n${close}`;
  });
}

function configScript() {
  const json = JSON.stringify(config, null, 2).replaceAll('<', '\\u003c');
  return `<script type="application/json" id="bhd-site-config">${json}</script>`;
}

function addConfigScript(html, relativePath) {
  if (!['index.html', 'contact.html', 'service-area.html'].includes(relativePath)) return html;
  const content = configScript();
  if (markedPattern('site-config').test(html)) {
    return html.replace(markedPattern('site-config'), marked('site-config', content));
  }
  const mainScript = /<script src="\/assets\/main\.js[^"]*" defer><\/script>/;
  if (!mainScript.test(html)) throw new Error(`${relativePath}: main.js script tag is required for the shared config`);
  return html.replace(mainScript, (match) => `${marked('site-config', content)}\n${match}`);
}

function transformPage(html, relativePath) {
  html = updateJsonLd(html);

  // Every footer uses the same canonical coverage summary.
  html = applyComponent(
    html,
    'footer-coverage',
    renderPartial('footer-coverage'),
    /(<div class="footer-brand">[\s\S]*?<div class="footer-logo-text">Bowden Heavy Duty<\/div>(?:\s*<\/div>)?)\s*<p>[\s\S]*?<\/p>/,
    (match, prefix) => `${prefix}\n        ${marked('footer-coverage', renderPartial('footer-coverage'))}`
  );

  // Service and repair pages share the detailed coverage card and dispatch steps.
  if (relativePath.startsWith('services/') || relativePath.startsWith('repairs/')) {
    html = applyComponent(
      html,
      'coverage-card',
      renderPartial('coverage-card'),
      /(<div class="subpage-info-grid">\s*)<div class="subpage-info-card">[\s\S]*?<h3[^>]*>Coverage<\/h3>[\s\S]*?<\/p>\s*<\/div>\s*<\/div>/,
      (match, prefix) => `${prefix}${marked('coverage-card', renderPartial('coverage-card'))}`
    );
    // The lockout page has bespoke safety steps; do not replace them with the
    // generic repair-flow partial when its markup changes.
    if (relativePath !== 'services/truck-lockout-assistance.html') {
      const dispatchPartial = I10_DISPATCH_PAGES.has(relativePath)
        ? 'dispatch-steps-i10'
        : MAINTENANCE_DISPATCH_PAGES.has(relativePath)
          ? 'dispatch-steps-maintenance'
          : 'dispatch-steps';
      html = applyComponent(
        html,
        'dispatch-steps',
        renderPartial(dispatchPartial),
        /<div class="subpage-steps">[\s\S]*?<p class="subpage-ready-note">[\s\S]*?<\/p>\s*<\/div>/,
        () => marked('dispatch-steps', renderPartial(dispatchPartial))
      );
    }
  }

  // The three estimator pages share the same coverage intro, zones, and output disclaimer.
  if (['index.html', 'contact.html', 'service-area.html'].includes(relativePath)) {
    html = applyComponent(
      html,
      'coverage-hero',
      renderPartial('coverage-hero', relativePath === 'index.html' ? 'hero-lead' : 'page-hero-lead'),
      /<p class="(?:page-hero-lead|hero-lead)">[\s\S]*?<\/p>/,
      () => marked('coverage-hero', renderPartial('coverage-hero', relativePath === 'index.html' ? 'hero-lead' : 'page-hero-lead'))
    );
    html = applyComponent(
      html,
      'coverage-intro',
      renderPartial('coverage-intro'),
      /(<div class="coverage-checker"[^>]*>[\s\S]*?<h3[^>]*>.*?<\/h3>)\s*<p>[\s\S]*?<\/p>/,
      (match, prefix) => `${prefix}\n          ${marked('coverage-intro', renderPartial('coverage-intro'))}`
    );
    html = applyComponent(
      html,
      'coverage-zones',
      renderPartial('coverage-zones'),
      /<figure class="i10-route-visual"[\s\S]*?<\/figure>/,
      () => marked('coverage-zones', renderPartial('coverage-zones'))
    );
    html = applyComponent(
      html,
      'zip-estimator',
      renderPartial('zip-estimator'),
      /<form class="coverage-form"[\s\S]*?<p class="coverage-result"[^>]*>[\s\S]*?<\/p>/,
      () => marked('zip-estimator', renderPartial('zip-estimator'))
    );
  }

  if (relativePath === 'service-area.html') {
    html = applyComponent(
      html,
      'coverage-overview',
      renderPartial('coverage-overview'),
      /(<div class="service-area-grid">[\s\S]*?)<p class="lead">[\s\S]*?<\/p>/,
      (match, prefix) => `${prefix}${marked('coverage-overview', renderPartial('coverage-overview'))}`
    );
    html = applyComponent(
      html,
      'community-chips',
      renderPartial('community-chips'),
      /<ul class="community-chips"[^>]*>[\s\S]*?<\/ul>/,
      () => marked('community-chips', renderPartial('community-chips'))
    );
  }

  if (relativePath === '404.html' && !markedPattern('footer-coverage').test(html)) {
    const footerBottom = '<div class="footer-bottom">';
    if (!html.includes(footerBottom)) throw new Error('404.html: footer insertion point not found');
    html = html.replace(footerBottom, `${marked('footer-coverage', renderPartial('footer-coverage'))}\n      ${footerBottom}`);
  }

  if (relativePath === 'contact.html') {
    html = applyComponent(
      html,
      'breakdown-fallback',
      renderPartial('breakdown-fallback'),
      null,
      null
    );
    if (!markedPattern('breakdown-fallback').test(html) && !html.includes('class="breakdown-fallback"')) {
      const pricing = '<aside class="pricing-callout"';
      if (!html.includes(pricing)) throw new Error('contact.html: pricing callout insertion point not found');
      html = html.replace(pricing, `${marked('breakdown-fallback', renderPartial('breakdown-fallback'))}\n        ${pricing}`);
    }
  }

  return addConfigScript(html, relativePath);
}

function htmlFiles(directory = ROOT, relative = '') {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'partials') continue;
    const absolute = path.join(directory, entry.name);
    const relativePath = path.join(relative, entry.name);
    if (entry.isDirectory()) files.push(...htmlFiles(absolute, relativePath));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push({ absolute, relativePath: relativePath.split(path.sep).join('/') });
  }
  return files;
}

const files = htmlFiles();
const changed = [];
for (const file of files) {
  const original = fs.readFileSync(file.absolute, 'utf8');
  const updated = transformPage(original, file.relativePath);
  const sameContent = checkOnly
    ? updated.replace(/\r\n/g, '\n') === original.replace(/\r\n/g, '\n')
    : updated === original;
  if (sameContent) continue;
  changed.push(file.relativePath);
  if (!checkOnly) fs.writeFileSync(file.absolute, updated);
}

if (checkOnly) {
  if (changed.length) {
    console.error(`Generated components are stale in ${changed.length} file(s):\n${changed.map((file) => `  ${file}`).join('\n')}`);
    console.error('Run: node scripts/build_components.cjs');
    process.exit(1);
  }
  console.log(`PASS: ${files.length} static HTML pages match the shared config and partials.`);
} else {
  console.log(`Built ${files.length} static HTML pages; updated ${changed.length} file(s).`);
  if (changed.length) console.log(changed.map((file) => `  ${file}`).join('\n'));
}
