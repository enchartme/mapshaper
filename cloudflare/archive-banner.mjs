import fs from 'node:fs';
import path from 'node:path';

const targets = ['sponsor.html', 'docs/index.html', 'privacy.html', 'terms.html'];
const stylesheet = '<link rel="stylesheet" href="/assets/archive-banner.css">';
const upstreamContext = '<p class="encharted-archive-context">The text below is preserved from the upstream project and may describe mapshaper.org rather than this hosted copy.</p>';

// Decorate only the deployment output; upstream HTML and docs stay unchanged.
export function injectArchiveBanner(output) {
  const template = fs.readFileSync(new URL('./archive-banner.html', import.meta.url), 'utf8');
  fs.copyFileSync(new URL('./archive-banner.css', import.meta.url), path.join(output, 'assets/archive-banner.css'));
  for (const target of targets) {
    const file = path.join(output, target);
    const html = fs.readFileSync(file, 'utf8');
    if (html.includes('id="encharted-archive-notice"')) continue;
    if (!/<main\b[^>]*>/i.test(html) || !/<\/head>/i.test(html)) {
      throw new Error('Cannot inject archive banner: expected main and head elements in ' + target);
    }
    const isPolicy = target === 'privacy.html' || target === 'terms.html';
    const banner = template.replace('{{UPSTREAM_CONTEXT}}', isPolicy ? upstreamContext : '');
    const decorated = html
      .replace(/<\/head>/i, stylesheet + '\n</head>')
      .replace(/<main\b[^>]*>/i, opening => opening + '\n' + banner);
    fs.writeFileSync(file, decorated);
  }
}
