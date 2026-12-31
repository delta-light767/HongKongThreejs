import * as THREE from 'three';

// Deterministic, camera-centred world streaming. Chunks are generated from their integer
// coordinate, so leaving and returning recreates the same landscape without save-state drift.
const SIZE = 180;
const KEEP = 2;
const BUILD_BUDGET = 1;
const hash = (x, z, seed = 0) => {
  let n = Math.imul(x ^ seed, 0x45d9f3b) ^ Math.imul(z + seed, 0x119de1f3);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
const mat = (color, roughness = 0.86, metalness = 0.02) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function createNovaWorldStream(scene, walkWorld, quality = 'low') {
  const chunks = new Map();
  const terrainMat = mat(0x777b78, 0.98);
  const roadMat = mat(0x30383b, 0.92);
  const concreteMat = mat(0xaaa69c, 0.92);
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x6f9da8, roughness: 0.24, metalness: 0.35 });
  const buildingMats = [0xb9aa91, 0x9a9b96, 0xc5bcae, 0x777d80, 0xc0b2a0].map(c => mat(c));
  const roofMat = mat(0x555b5c, 0.8, 0.12);
  const treeMat = mat(0x426b48, 0.94);
  const trunkMat = mat(0x6a503b, 0.96);
  const maxActive = quality === 'high' ? 25 : quality === 'medium' ? 16 : 9;
  const originalInside = walkWorld.inside;
  const baseBounds = { ...walkWorld.bounds };
  const seed = 0x4e4f5641;

  function makeChunk(cx, cz) {
    const root = new THREE.Group();
    root.name = 'nova-stream-chunk';
    root.position.set(cx * SIZE, 0, cz * SIZE);
    const addBox = (x,y,z,w,h,d,material) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
      mesh.position.set(x,y+h/2,z); mesh.castShadow = h > 3; mesh.receiveShadow = true; root.add(mesh);
      return mesh;
    };
    // Continuous ground and street strip; deterministic chunk coordinates avoid seams.
    addBox(0,-0.24,0,150,0.45,SIZE,terrainMat);
    addBox(-18,0.015,0,10,0.08,SIZE,roadMat);
    addBox(-30,0.02,0,5,0.12,SIZE,concreteMat);
    addBox(-6,0.02,0,5,0.12,SIZE,concreteMat);
    for (let i=0;i<8;i++) {
      const z=-SIZE/2+12+i*22;
      const r=hash(cx*13+i,cz*17,seed);
      const side=i%2?1:-1;
      const x=side*(39+r*24);
      const w=12+r*10, d=13+r*11, h=7+r*25;
      const bm=buildingMats[Math.floor(r*buildingMats.length)];
      addBox(x,0,z,w,h,d,bm);
      addBox(x,h,z,w+0.5,0.65,d+0.5,roofMat);
      // simple repeated window bands on street-facing side
      const faceX=x-side*(w/2+0.025);
      for(let floor=1;floor<Math.min(6,Math.floor(h/3));floor++){
        for(let win=-1;win<=1;win++){
          const pane=new THREE.Mesh(new THREE.PlaneGeometry(1.35,1.35),glassMat);
          pane.position.set(faceX, floor*3+1.1, z+win*3.2);
          pane.rotation.y=side>0?Math.PI/2:-Math.PI/2; root.add(pane);
        }
      }
      // occasional small house / workshop annex
      if(r>0.58) addBox(x+side*(w/2+4),0,z+8,8,4.2,9,buildingMats[(Math.floor(r*9)+1)%buildingMats.length]);
    }
    // Vegetation and roadside furniture are low-poly instances per chunk.
    for(let i=0;i<14;i++){
      const r=hash(i+cx*31,cz*29,seed+7), z=-SIZE/2+r*SIZE;
      const side=r>0.5?1:-1, x=-18+side*(18+r*12);
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.23,2.8,6),trunkMat);
      trunk.position.set(x,1.4,z); trunk.castShadow=true; root.add(trunk);
      const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5+r,1),treeMat);
      crown.position.set(x,3.5+r,z); crown.scale.y=1.35; crown.castShadow=true; root.add(crown);
    }
    scene.add(root);
    return root;
  }
  let lastCenter = null, pending = [], wantedKeys = new Set();
  function update(camera) {
    const cx=Math.floor(camera.position.x/SIZE), cz=Math.floor(camera.position.z/SIZE);
    if(!lastCenter || lastCenter.cx!==cx || lastCenter.cz!==cz){
      lastCenter={cx,cz};
      const wanted=[];
    for(let dz=-KEEP;dz<=KEEP;dz++) for(let dx=-KEEP;dx<=KEEP;dx++){
      const x=cx+dx,z=cz+dz;
      wanted.push({x,z,d:dx*dx+dz*dz});
    }
    wanted.sort((a,b)=>a.d-b.d);
    const cap=Math.min(maxActive,(quality==='high'?25:quality==='medium'?16:9));
      const keep=new Set(wanted.slice(0,cap).map(p=>p.x+','+p.z));
      wantedKeys=keep;
      for(const [key,obj] of chunks) if(!keep.has(key)){scene.remove(obj);obj.traverse(o=>{o.geometry?.dispose();});chunks.delete(key);}
      pending=wanted.slice(0,cap).filter(p=>!chunks.has(p.x+','+p.z));
    }
    for(let built=0;built<BUILD_BUDGET&&pending.length;built++){
      const p=pending.shift(), key=p.x+','+p.z;
      if(wantedKeys.has(key)&&!chunks.has(key)) chunks.set(key,makeChunk(p.x,p.z));
    }
    // Extend the walking corridor as chunks are approached; never impose an artificial end.
    const reach=(Math.max(Math.abs(cz)+KEEP,5)*SIZE);
    walkWorld.bounds={...baseBounds,z0:-reach,z1:reach};
    walkWorld.inside=(x,z)=>x>=baseBounds.x0&&x<=baseBounds.x1&&Math.abs(z)<=reach;
    walkWorld.softDistance=()=>Infinity;
  }
  function dispose(){for(const obj of chunks.values()){scene.remove(obj);obj.traverse(o=>{o.geometry?.dispose();});}chunks.clear();}
  return {update,dispose,get activeChunks(){return chunks.size;},chunkSize:SIZE};
}
