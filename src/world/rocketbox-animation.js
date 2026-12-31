import * as THREE from 'three';

// Rocketbox clips are authored for their own Bip01 rigs. Keep that rig intact:
// resolve the source track spelling against the GLB node names instead of
// renaming skinned bones (which would risk breaking skin bindings).
const compact = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

export function decodeRocketboxClips(rawClips, root) {
  const nodes = new Map();
  root.traverse((node) => {
    if (node.name) nodes.set(compact(node.name), node.name);
  });
  const result = new Map();
  for (const [clipName, source] of Object.entries(rawClips ?? {})) {
    const tracks = [];
    for (const [sourceName, encoded] of source.t ?? []) {
      const targetName = nodes.get(compact(sourceName));
      if (!targetName) continue;
      const binary = atob(encoded);
      if (binary.length % 8 !== 0) throw new Error(`Invalid Rocketbox quaternion data: ${clipName}/${sourceName}`);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const packed = new Int16Array(bytes.buffer);
      if (packed.length % 4 !== 0) throw new Error(`Invalid quaternion track width: ${clipName}/${sourceName}`);
      const values = Float32Array.from(packed, (value) => value / 32767);
      const count = values.length / 4;
      if (!count) continue;
      const times = Float32Array.from({ length: count }, (_, i) =>
        count === 1 ? 0 : (source.d * i) / (count - 1));
      tracks.push(new THREE.QuaternionKeyframeTrack(`${targetName}.quaternion`, times, values));
    }
    if (tracks.length) result.set(clipName, new THREE.AnimationClip(clipName, source.d, tracks));
  }
  return result;
}

// Stable aliases used by Nova Coast's crowd, foot-speed and IK code. The
// original GLB bones remain named Bip01; aliases are only lookup keys.
export function rocketboxBoneAliases(root) {
  const bones = new Map();
  root.traverse((node) => { if (node.isBone) bones.set(compact(node.name), node); });
  const aliases = {};
  const bind = (alias, source) => {
    const bone = bones.get(compact(source));
    if (bone) aliases[alias] = bone;
  };
  bind('Hips', 'Bip01 Pelvis');
  bind('Spine', 'Bip01 Spine');
  bind('Spine1', 'Bip01 Spine1');
  bind('Spine2', 'Bip01 Spine2');
  bind('Neck', 'Bip01 Neck');
  bind('Head', 'Bip01 Head');
  bind('LeftShoulder', 'Bip01 L Clavicle');
  bind('LeftArm', 'Bip01 L UpperArm');
  bind('LeftForeArm', 'Bip01 L Forearm');
  bind('LeftHand', 'Bip01 L Hand');
  bind('RightShoulder', 'Bip01 R Clavicle');
  bind('RightArm', 'Bip01 R UpperArm');
  bind('RightForeArm', 'Bip01 R Forearm');
  bind('RightHand', 'Bip01 R Hand');
  bind('LeftUpLeg', 'Bip01 L Thigh');
  bind('LeftLeg', 'Bip01 L Calf');
  bind('LeftFoot', 'Bip01 L Foot');
  bind('LeftToeBase', 'Bip01 L Toe0');
  bind('RightUpLeg', 'Bip01 R Thigh');
  bind('RightLeg', 'Bip01 R Calf');
  bind('RightFoot', 'Bip01 R Foot');
  bind('RightToeBase', 'Bip01 R Toe0');
  return aliases;
}
