import assert from 'node:assert/strict';
import * as THREE from 'three';
import { decodeRocketboxClips, rocketboxBoneAliases } from '../src/world/rocketbox-animation.js';

const root = new THREE.Group();
const pelvis = new THREE.Bone();
pelvis.name = 'Bip01 Pelvis';
const head = new THREE.Bone();
head.name = 'Bip01 Head';
pelvis.add(head);
root.add(pelvis);
const packed = new Int16Array([0, 0, 0, 32767, 0, 0, 0, 32767]);
const encoded = Buffer.from(packed.buffer).toString('base64');
const clips = decodeRocketboxClips({
  mWalk: { d: 1, t: [['Bip01_Pelvis', encoded], ['Bip01_Head', encoded]] },
}, root);
assert.equal(clips.size, 1);
assert.deepEqual(clips.get('mWalk').tracks.map((track) => track.name), [
  'Bip01 Pelvis.quaternion',
  'Bip01 Head.quaternion',
]);
const aliases = rocketboxBoneAliases(root);
assert.equal(aliases.Hips, pelvis);
assert.equal(aliases.Head, head);
console.log('Rocketbox animation compatibility tests passed.');
