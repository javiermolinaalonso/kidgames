#!/usr/bin/env node
/**
 * Despliegue (issue #72): cada URL de sitemap.xml existe en el repo y la copia
 * el paso "Reunir solo lo que se publica" de .github/workflows/pages.yml a _site/.
 */
const fs = require('fs'), path = require('path');
const { ROOT } = require('../scripts/lib/manifest');
const { deployList, isDeployed } = require('../scripts/lib/deploy');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const errors = [];

const list = deployList();
if (!list.dirs.size) errors.push('pages.yml: no se encuentra el "cp -r ... _site/"');
const copied = rel => isDeployed(rel, list);

const locs = [...read('sitemap.xml').matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)].map(m => m[1]);
if (!locs.length) errors.push('sitemap.xml: sin URLs');
for (const loc of locs) {
  const rel = loc === '' || loc.endsWith('/') ? loc + 'index.html' : loc;
  if (!fs.existsSync(path.join(ROOT, rel))) errors.push(`sitemap: /${loc} no tiene archivo (${rel})`);
  else if (!copied(rel)) errors.push(`sitemap: /${loc} no se copia a _site/ en pages.yml`);
}

if (errors.length) { console.log(errors.map(e => '  ' + e).join('\n')); process.exit(1); }
console.log(`✓ ${locs.length} URLs del sitemap se publican`);
