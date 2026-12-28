// Bundles the TSX pages, then writes one HTML shell per page at its public URL path.
import { mkdirSync, readFileSync, readdirSync, watch, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));
const configFile = join(root, 'vite.config.mts');
const outDir = process.env.CP_OUT_DIR || join(root, '../../frontend/dist');
const escape = value => value.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function shell(id, meta, manifest) {
  const entry = manifest['src/main.tsx'];
  const preload = new Set();
  const visit = key => {
    const chunk = manifest[key];
    if (!chunk || preload.has(chunk.file)) return;
    preload.add(chunk.file);
    (chunk.imports || []).forEach(visit);
  };
  visit(`src/pages/${id}.tsx`);
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(meta.title)}</title>
  <link rel="icon" type="image/svg+xml" href="/frontend/assets/icons/favicon.svg">
  <script src="/frontend/js/core/theme.js"></script>
${meta.css.map(href => `  <link rel="stylesheet" href="${escape(href)}">`).join('\n')}
${[...preload].map(file => `  <link rel="modulepreload" href="/frontend/dist/${file}">`).join('\n')}
  <script type="module" src="/frontend/dist/${entry.file}"></script>
</head>
<body${meta.bodyClass ? ` class="${escape(meta.bodyClass)}"` : ''}>
  <div id="root" data-page="${escape(id)}" style="display:contents"></div>
  <noscript>Trang này cần bật JavaScript.</noscript>
</body>
</html>
`;
}

async function buildAll() {
  await build({ configFile, logLevel: 'warn' });
  const manifest = JSON.parse(readFileSync(join(outDir, '.vite/manifest.json'), 'utf8'));
  const server = await createServer({ configFile, appType: 'custom', server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, logLevel: 'error' });
  const written = new Map();
  try {
    const ids = readdirSync(join(root, 'src/pages'), { recursive: true })
      .map(file => file.replaceAll('\\', '/')).filter(file => file.endsWith('.tsx')).map(file => file.slice(0, -4));
    for (const id of ids) {
      const { meta } = await server.ssrLoadModule(`/src/pages/${id}.tsx`);
      if (!meta?.title || !Array.isArray(meta.css)) throw new Error(`${id}.tsx phải export meta { title, css }`);
      for (const path of [id, ...(meta.aliases || [])]) {
        if (written.has(path)) throw new Error(`Trùng đường dẫn ${path}: ${written.get(path)} và ${id}`);
        written.set(path, id);
        const file = join(outDir, 'html', `${path}.html`);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, shell(id, meta, manifest));
      }
    }
  } finally {
    await server.close();
  }
  console.log(`Frontend: ${written.size} trang.`);
}

await buildAll();
if (process.argv.includes('--watch')) {
  let timer;
  let running = Promise.resolve();
  watch(join(root, 'src'), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => { running = running.then(buildAll).catch(error => console.error(error)); }, 200);
  });
}
