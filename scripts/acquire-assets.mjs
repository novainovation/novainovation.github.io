import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const base = 'https://giahoai.bond';
const runtime = await readFile('evidence/reference/index-CggbcQiE.js', 'utf8');
const html = await readFile('evidence/reference/index.html', 'utf8');
const urls = new Set([
  ...runtime.matchAll(/['"]((?:\/assets\/|\/models\/)[^'"\s<>]+)['"]/g),
  ...html.matchAll(/(?:src|href|content)="((?:\/assets\/|\/favicon)[^"\s]+)"/g),
].map(m => m[1]).filter(x => !/index-[^/]+\.(js|css)$/.test(x)));

export function destination(url) {
  if (url.startsWith('/models/')) return `/assets/3d/${url.slice('/models/'.length)}`;
  if (url === '/favicon.svg') return '/assets/icons/favicon.svg';
  if (/\.mp3$/.test(url)) return `/assets/audio/${path.basename(url)}`;
  if (/\.svg$/.test(url)) return `/assets/icons/${path.basename(url)}`;
  return `/assets/images/${url.slice('/assets/'.length)}`;
}

for (const dir of ['images', 'videos', 'fonts', 'icons', '3d', 'audio']) {
  await mkdir(`public/assets/${dir}`, { recursive: true });
}
const inventory = [];
await Promise.all([...urls].map(async url => {
  const response = await fetch(base + url);
  const local = destination(url);
  if (!response.ok) {
    inventory.push({ source: base + url, local, status: response.status, available: false });
    console.warn(`${response.status}: ${url}`);
    return;
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  await mkdir(path.dirname(`public${local}`), { recursive: true });
  await writeFile(`public${local}`, bytes);
  inventory.push({
    source: base + url, local, available: true, bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    section: url.includes('models/') ? 'Fixed Lamborghini WebGL stage (all sections)'
      : url.includes('music') ? 'Global audio control'
      : /minecraft|capes|server-icon|mctiers/.test(url) ? '02 Gaming & Community'
      : /spider/.test(url) ? 'Katana/spider loading sequence' : 'Brand / metadata',
  });
  console.log(`${local}: ${bytes.length}`);
}));

// Match the browser's Google Fonts response, then make every font local.
const googleCssUrl = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';
const response = await fetch(googleCssUrl, { headers: {
  'User-Agent': 'Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36',
} });
let css = await response.text();
const fonts = [...new Set([...css.matchAll(/url\((https:\/\/[^)]+)\)/g)].map(x => x[1]))];
for (const url of fonts) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font ${response.status}: ${url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const local = `/assets/fonts/${path.basename(new URL(url).pathname)}`;
  await writeFile(`public${local}`, bytes);
  css = css.replaceAll(url, local);
  inventory.push({source:url, local, available:true, bytes:bytes.length,
    sha256:createHash('sha256').update(bytes).digest('hex'), section:'Inter / JetBrains Mono typography'});
}
await mkdir('src/styles', { recursive: true });
await writeFile('src/styles/fonts.css', css);
await writeFile('evidence/asset-inventory.json', JSON.stringify(inventory.sort((a,b)=>a.local.localeCompare(b.local)), null, 2));
await writeFile('evidence/reference/asset-path-map.json', JSON.stringify(Object.fromEntries([...urls].map(u=>[u,destination(u)])),null,2));
