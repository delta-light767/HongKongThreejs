# Nova Coast Environment — life-simulation integration

## Branch and baseline

- Repository: `delta-light767/HongKongThreejs`
- Development branch: `feature/life-sim-integration`
- Base: the repository's `main` branch, retaining the Nova Coast / Open World scene.
- The Open World project is being edited in place. The standalone `city-world-v16.html` is a source for selected systems and assets, not a replacement for the Open World project.

## What this first integration adds

- `src/gameplay/life-sim.js`: a small gameplay interaction layer that reuses the existing Three.js scene and player controller.
- Shop interaction points are generated from `hotels.userData.footprints`, so the number of business interaction points follows the actual ground-floor building inventory rather than a hard-coded handful.
- Press **F** near a frontage to open a shop panel. The first pass supplies eight rotating business types (bakery, café, pharmacy, bookshop, grocery, florist, tailor and cycle shop), product/service choices, a simple HK$ wallet and purchase state.
- Press **H** on foot to open the home/wardrobe panel. It contains sleep/wake state, outfit preset selection and a daily routine panel.
- The module is called from the existing main update loop and does not create a second renderer, crowd or vehicle physics system.

## Existing systems deliberately retained

- Open World Nova Coast buildings, street geometry, bilingual sign artwork, traffic layout and left-side traffic.
- Existing Mixamo people, shared animation clips, pedestrian crowd update and seated traffic drivers.
- Existing vehicle models, parked fleet, door-entry logic, driver seating, vehicle physics, chase camera, radio and traffic simulation.
- Existing low/medium/high quality tiers and WebGL renderer.

## city-world-v16 source inventory

The re-uploaded source has now been inspected. The complete source inventory is in [CITY_WORLD_V16_ASSET_INVENTORY.md](./CITY_WORLD_V16_ASSET_INVENTORY.md).

Key findings:
- 16 skinned Rocketbox human models (9 male, 7 female) and 22 matching animation clips.
- The clips use the `Bip01_*` rig. The Open World repository's current crowd uses the Mixamo `mixamorig*` rig; direct track assignment is incompatible. The Rocketbox assets should first run on their own rig, with retargeting treated as a separate validated task.
- 162 embedded GLB asset entries across characters, buildings, shops/interiors, vehicles and props.
- Source runtime constructs include 16 procedural traffic cars plus a player car, 10 auto-rickshaw instances, 10 procedural bicycle/motorcycle-like rider groups, and 24 procedural shop instances.
- The source contains a staged wake-up / get-up / wardrobe routine and procedural shop interiors, products, purchase, carry and eat interactions. These are implementation references, not yet integrated into the Open World scene.

The source is statically inspected only. Its embedded models and clips have not yet been extracted into the Open World repository or browser-tested there.

## Important current limitations

This is an initial code integration, not a completed life-simulation game:

1. The home and wardrobe are currently interactive UI/state flows. A physical apartment interior, bed mesh, staged wake-up animation, walk-to-wardrobe animation and visible clothing retint still need implementation.
2. Shop interactions currently use the real building frontage coordinates, but they are menu-based. Enterable 3D interiors, counters, seating, kitchens, stock shelves, staff work loops, customer queues, food preparation, carrying/eating/cleaning animations and persistent business inventories remain to be built.
3. The current module does not yet assign the existing Mixamo crowd agents to shop-specific employee schedules. Existing crowd animation and driving systems are retained.
4. The 16 Rocketbox models and 22 clips identified in v16 are not yet imported. They use a separate skeleton and need a dedicated loader / rig path before any retargeting.
5. No browser rendering or performance test has been run for this commit. The static integration test is not a substitute for Playwright/WebGL verification.

## Vehicle coverage

The repository already has a parked fleet path: each parked spot is taken, its static collider disabled, a live vehicle created, and a player driver attached when the user enters at a door. The existing `tools/any-car-test.mjs` checks the generic fleet takeover flow for representative body classes. It does not, by itself, prove that every rendered vehicle instance in every runtime scene is rideable. A full runtime registry audit should compare all loaded parked fleet entries and moving traffic instances against the drivable-entry registry, then attempt door entry for every unique body type.

The v16 source has additional vehicle models and rider groups, but these have not been transplanted into HongKongThreejs. Keep the Open World vehicle system as the authority for driving physics and add compatible vehicle types through its existing registry rather than introducing a second controller.

## Next acceptance gates

- [ ] Extract and import the Rocketbox models, textures and matching clips as a separate rig family; verify model scale, materials, animation playback and LOD before adding them to the active crowd.
- [ ] Build a walkable apartment interior with collisions, furniture, bed, staged wake-up animation, wardrobe and visible outfit changes.
- [ ] Add actual 3D shop interiors to every ground-floor business frontage, not just UI prompts.
- [ ] Add role-based shop staff/customer schedules, order preparation, service animations, inventory, money persistence and save/load.
- [ ] Build a complete vehicle registry audit covering all parked cars, moving traffic cars, motorcycles and bicycles; prove every supported vehicle type has a valid entry/exit/seat/physics path.
- [ ] Run unit tests, Vite production build, Playwright desktop/mobile tests and visual checks on the target Intel HD 4600 class GPU.
- [ ] Record actual test output and any known failures before calling the integration complete.
