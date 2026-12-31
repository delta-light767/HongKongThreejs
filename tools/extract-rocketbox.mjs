#!/usr/bin/env node
/**
 * Extract the Rocketbox people and animation data embedded in the supplied
 * city-people-offline HTML into the Nova Coast public asset tree.
 *
 * Usage:
 *   node tools/extract-rocketbox.mjs "C:/path/city-people-offline (1).html"
 *
 * The HTML is a local input; it is not fetched or uploaded by this script.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const input = process.argv[2];
if (!input) {
  console.error('Usage: node tools/extract-rocketbox.mjs <offline-people-html>');
  process.exit(2);
}
const source = await fs.readFile(path.resolve(input), 'utf8');
const marker = source.indexOf('const D={');
const end = source.indexOf(',N=700', marker);
if (marker < 0 || end < 0) throw new Error('Could not locate the embedded Rocketbox data object.');
const jsonStart = marker + 'const D='.length;
const data = JSON.parse(source.slice(jsonStart, end));
if (!Array.isArray(data.models) || !data.clips || data.models.length !== 16) {
  throw new Error('Unexpected source data: expected 16 models and an animation clip map.');
}

const base = path.join(root, 'public', 'models', 'rocketbox');
const modelDir = path.join(base, 'people');
const textureDir = path.join(base, 'textures');
await fs.mkdir(modelDir, { recursive: true });
await fs.mkdir(textureDir, { recursive: true });

const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const decodeDataUri = (value) => {
  const match = /^data:([^;,]+);base64,([\\s\\S]+)$/.exec(value);
  if (!match) throw new Error('Unsupported embedded texture data URI.');
  return { mime: match[1], bytes: Buffer.from(match[2], 'base64') };
};
const extFor = (mime) => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' })[mime] ?? 'bin';

const manifest = {
  source: 'city-people-offline HTML (Microsoft Rocketbox character set)',
  modelCount: data.models.length,
  clipCount: Object.keys(data.clips).length,
  models: [],
  clips: 'clips.json',
};
for (const model of data.models) {
  const id = slug(model.n);
  const glbName = id + '.glb';
  await fs.writeFile(path.join(modelDir, glbName), Buffer.from(model.glb, 'base64'));
  const textures = {};
  for (const [materialName, uri] of Object.entries(model.tex ?? {})) {
    const { mime, bytes } = decodeDataUri(uri);
    const file = id + '-' + slug(materialName) + '.' + extFor(mime);
    await fs.writeFile(path.join(textureDir, file), bytes);
    textures[materialName] = { url: '/models/rocketbox/textures/' + file, mime };
  }
  manifest.models.push({
    id,
    name: model.n,
    female: !!model.f,
    role: /Business|Construction|Medical|Police|Fire|Chef/.test(model.n) ? 'specialist' : 'civilian',
    glb: '/models/rocketbox/people/' + glbName,
    textures,
  });
}
await fs.writeFile(path.join(base, 'clips.json'), JSON.stringify(data.clips));
await fs.writeFile(path.join(base, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\\n');
await fs.writeFile(path.join(base, 'NOTICE.txt'), [
  'Rocketbox character assets extracted from the user-provided offline HTML.',
  'The source identifies the character library as Microsoft Rocketbox, MIT License, Copyright Microsoft 2020.',
  'Keep this notice with the extracted assets and verify the source distribution terms before redistribution.',
  '',
].join('\\n'));
console.log('Extracted ' + manifest.modelCount + ' GLBs, ' +
  manifest.models.reduce((n, m) => n + Object.keys(m.textures).length, 0) +
  ' textures, and ' + manifest.clipCount + ' animation clips into public/models/rocketbox/.');
