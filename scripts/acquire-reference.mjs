import { mkdir, writeFile } from 'node:fs/promises';

const origin = 'https://giahoai.bond';
const targets = [
  ['/', 'evidence/reference/index.html'],
  ['/assets/index-CggbcQiE.js', 'evidence/reference/index-CggbcQiE.js'],
  ['/assets/index-RVibnBSy.css', 'evidence/reference/index-RVibnBSy.css'],
];
for (const [url, destination] of targets) {
  await mkdir(destination.slice(0, destination.lastIndexOf('/')), { recursive: true });
  const response = await fetch(origin + url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(destination, bytes);
  console.log(`${destination}: ${bytes.length} bytes`);
}
