// Source-level completeness gate for the Hong Kong business and vehicle catalogues.
// Run with: npm test
import assert from 'node:assert/strict';
// Browser modules read location during initialization; provide the minimal Node test context.
globalThis.location = { search: '' };
globalThis.matchMedia = () => ({ matches: false });
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { maxTouchPoints: 0, userAgent: 'Node.js', hardwareConcurrency: 8, deviceMemory: 8 } });
globalThis.screen = { width: 1920, height: 1080 };
globalThis.devicePixelRatio = 1;
globalThis.window = globalThis;
const { HK_SHOP_CATALOG } = await import('../src/world/hk-buildings.js');
const { OPEN_SPECS, BODY_NAMES } = await import('../src/vehicles/specs.js');
const { SHOP_KINDS } = await import('../src/textures/shop-interiors.js');

assert.equal(HK_SHOP_CATALOG.length, 32, 'all 32 authored Hong Kong business identities must be registered');
assert.equal(new Set(HK_SHOP_CATALOG.map((s) => s.id)).size, HK_SHOP_CATALOG.length, 'shop IDs must be unique');
for (const shop of HK_SHOP_CATALOG) {
  assert.ok(shop.chinese && shop.english, `shop ${shop.id} needs bilingual signage data`);
  assert.ok(SHOP_KINDS.includes(shop.interiorKind), `shop ${shop.id} needs a valid interior style`);
}

const expectedBodies = ['bike', 'atv', 'hero', 'classic', ...BODY_NAMES];
for (const body of expectedBodies) {
  const spec = OPEN_SPECS[body];
  assert.ok(spec, `missing open-world vehicle spec: ${body}`);
  assert.ok(spec.wheelbase > 0 && spec.length > 0 && spec.width > 0, `${body} needs dimensions`);
  assert.ok(Array.isArray(spec.wheels) && spec.wheels.length >= 2, `${body} needs wheel definitions`);
  assert.ok(Array.isArray(spec.circles) && spec.circles.length > 0, `${body} needs collision coverage`);
  assert.ok((spec.vtop?.length === 2 || spec.vmax?.pavement?.length === 2) && spec.accel > 0 && spec.brake > 0, `${body} needs drive and brake tuning`);
}
assert.equal(new Set(expectedBodies).size, expectedBodies.length, 'vehicle body inventory must not contain duplicate IDs');

console.log(`PASS: ${HK_SHOP_CATALOG.length} bilingual shop identities and ${expectedBodies.length} rideable vehicle specifications are registered.`);
console.log('Note: this is a source catalogue gate, not proof of browser-level entry, animation, collision or driving behaviour.');
