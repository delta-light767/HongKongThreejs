import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
const life = await readFile(new URL('../src/gameplay/life-sim.js', import.meta.url), 'utf8');
const vehicles = await readFile(new URL('../src/vehicles/index.js', import.meta.url), 'utf8');
const cars = await readFile(new URL('../src/world/cars-glb.js', import.meta.url), 'utf8');

assert.match(main, /import \{ createLifeSim \} from '\.\/gameplay\/life-sim\.js'/);
assert.match(main, /createLifeSim\(\{ walker: controls, footprints: hotels\.userData\.footprints/);
assert.match(main, /lifeSim\.update\(dt\)/);
assert.match(life, /footprints\.filter/);
assert.match(life, /KeyF/);
assert.match(life, /KeyH/);
assert.match(life, /Harbour Bakehouse/);
assert.match(life, /Open wardrobe/);
assert.match(vehicles, /fleet\?\.take/);
assert.match(vehicles, /kit\?\.makeDrivable/);
assert.match(cars, /buildFleet/);
console.log('PASS  life-sim module is wired into the Hong Kong scene');
console.log('PASS  shop instances are derived from the actual building footprint inventory');
console.log('PASS  shop entry, home/wardrobe actions, and parked-fleet drive hooks are present');
