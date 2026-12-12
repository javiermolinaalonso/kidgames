#!/usr/bin/env node
/**
 * Qué ha cambiado en la web desde la última versión publicada de la app Android (issue #76):
 *   npm run app:diff            (o, desde app/, npm run diff)
 *   npm run app:diff -- --json  informe en JSON
 *   --ref=<rama|commit>         compara hasta ese punto en lugar de HEAD
 * Compara con la última etiqueta android-v<versionName>; la lógica está en scripts/lib/app-release.js.
 */
const { ROOT } = require('./lib/manifest');
const { gitReport, formatReport } = require('./lib/app-release');

const ref = (process.argv.find(a => a.startsWith('--ref=')) || '--ref=HEAD').slice(6);
const report = gitReport(ROOT, { ref });
console.log(process.argv.includes('--json') ? JSON.stringify(report, null, 2) : formatReport(report));
