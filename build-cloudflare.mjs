#!/usr/bin/env node
// Build static assets for Cloudflare without system make/zip dependencies.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createBasemapConfig } from './cloudflare/basemap.mjs';
import { injectArchiveBanner } from './cloudflare/archive-banner.mjs';
import AdmZip from 'adm-zip';

const root = path.dirname(fileURLToPath(import.meta.url));
// Local values stay in an ignored .env file; CI supplies build variables.
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  if (typeof process.loadEnvFile !== 'function') {
    throw new Error('Loading a local .env file requires Node.js 20.12 or newer.');
  }
  process.loadEnvFile(envFile);
}
const basemap = createBasemapConfig(process.env);

function runNode(script, args = [], cwd = root) {
  execFileSync(process.execPath, [path.join(root, script), ...args], {
    cwd,
    stdio: 'inherit'
  });
}

runNode('node_modules/rollup/dist/bin/rollup', ['--config']);

const examplesDir = path.join(root, 'docs/examples/data');
const examples = {
  globe: ['ne_50m_admin_0_countries.geojson'],
  'us-states': ['ne_50m_admin_1_states_provinces_lakes.geojson'],
  'ny-state': ['usa_can_admin1_lakes.geojson', 'usa_can_roads.geojson']
};
for (const [name, files] of Object.entries(examples)) {
  runNode('bin/mapshaper', [name + '.txt', '-o', name + '.msx'], examplesDir);
  const zip = new AdmZip();
  for (const file of files) zip.addLocalFile(path.join(examplesDir, file));
  zip.writeZip(path.join(examplesDir, name + '.zip'));
}

runNode('build-docs.mjs');

// Keep deployment-specific values out of the tracked www/basemap.js file.
const output = path.join(root, 'dist');
fs.rmSync(output, { recursive: true, force: true });
fs.cpSync(path.join(root, 'www'), output, { recursive: true });
fs.writeFileSync(path.join(output, 'basemap.js'), 'window.mapboxParams = ' + JSON.stringify(basemap, null, 2) + ';\n');
injectArchiveBanner(output);
console.log('Cloudflare static assets ready in dist/');
