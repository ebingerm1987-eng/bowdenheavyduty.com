#!/usr/bin/env node
'use strict';
/**
 * Rasterize the slogan graphics built by scripts/build_brand_svgs.py.
 *
 *   assets/slogan-card.svg   -> assets/slogan-card.png   (1200x630 share card)
 *   assets/slogan-lockup.svg -> assets/slogan-lockup.png (2x, on the dark hero plate)
 *
 * Optional dev tooling, not part of CI. Needs @resvg/resvg-js, e.g.:
 *   mkdir -p /tmp/render && (cd /tmp/render && npm init -y >/dev/null && npm i @resvg/resvg-js)
 *   NODE_PATH=/tmp/render/node_modules node scripts/render_brand_pngs.cjs
 * Pass extra "in.svg out.png [width]" triples to render additional files (previews).
 */
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

function render(svg, outFile, width, background) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    background,
    font: { loadSystemFonts: false }, // every glyph is already an outline
  });
  const bbox = resvg.innerBBox();
  const png = resvg.render().asPng();
  fs.writeFileSync(outFile, png);
  console.log(
    `${path.relative(ROOT, outFile)}  ${resvg.width}x${resvg.height} viewBox px, ${width}px wide, ` +
      `${(png.length / 1024).toFixed(1)} KB, content bbox ${bbox ? `${bbox.x.toFixed(1)},${bbox.y.toFixed(1)} ${bbox.width.toFixed(1)}x${bbox.height.toFixed(1)}` : 'n/a'}`
  );
}

function lockupOnPlate(svg) {
  // Same plate the hero CSS draws behind the lockup, baked in so the PNG is self-contained.
  const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  const [w, h] = [Number(m[1]), Number(m[2])];
  const plate =
    `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="#0e1521"/>` +
    `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="none" stroke="#edbd68" stroke-opacity="0.25"/>`;
  return svg.replace('</title>', `</title>${plate}`);
}

const card = fs.readFileSync(path.join(ASSETS, 'slogan-card.svg'), 'utf8');
render(card, path.join(ASSETS, 'slogan-card.png'), 1200);

const lockup = fs.readFileSync(path.join(ASSETS, 'slogan-lockup.svg'), 'utf8');
render(lockupOnPlate(lockup), path.join(ASSETS, 'slogan-lockup.png'), 1316);

const extra = process.argv.slice(2);
for (let i = 0; i + 1 < extra.length; i += 3) {
  const [input, output, width] = [extra[i], extra[i + 1], Number(extra[i + 2] || 1400)];
  render(fs.readFileSync(input, 'utf8'), output, width);
}
