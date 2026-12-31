import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('public/models/rocketbox');
const manifest = JSON.parse(await fs.readFile(path.join(root, 'manifest.json'), 'utf8'));
const clips = JSON.parse(await fs.readFile(path.join(root, 'clips.json'), 'utf8'));
const compact = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
assert.equal(manifest.models.length, 16, 'expected 16 Rocketbox models');
assert.equal(Object.keys(clips).length, 22, 'expected 22 Rocketbox animation clips');

let textureCount = 0;
for (const model of manifest.models) {
  const glb = await fs.readFile(path.join(root, 'people', path.basename(model.glb)));
  assert.equal(glb.toString('ascii', 0, 4), 'glTF', model.name + ': invalid GLB magic');
  assert.equal(glb.readUInt32LE(4), 2, model.name + ': expected GLB v2');
  const jsonLength = glb.readUInt32LE(12);
  const document = JSON.parse(glb.toString('utf8', 20, 20 + jsonLength));
  const nodeNames = new Set((document.nodes ?? []).map((node) => compact(node.name ?? '')));
  for (const [clipName, clip] of Object.entries(clips)) {
    for (const [trackName] of clip.t ?? []) {
      assert.ok(nodeNames.has(compact(trackName)),
        model.name + ': missing bone/node ' + trackName + ' referenced by ' + clipName);
    }
  }
  for (const [materialName, texture] of Object.entries(model.textures ?? {})) {
    const file = path.join(root, 'textures', path.basename(texture.url));
    const bytes = await fs.readFile(file);
    if (texture.mime === 'image/jpeg') assert.equal(bytes[0], 0xff, materialName + ': invalid JPEG');
    else if (texture.mime === 'image/png') assert.equal(bytes.toString('hex', 0, 4), '89504e47', materialName + ': invalid PNG');
    textureCount++;
  }
}
console.log('Rocketbox assets verified: ' + manifest.models.length + ' models, ' +
  textureCount + ' textures, ' + Object.keys(clips).length +
  ' clips; every animation track resolves on every model.');
