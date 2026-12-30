# Causeway Bay life-simulation integration

## Branch and baseline

- Repository: `delta-light767/HongKongThreejs`
- Development branch: `feature/life-sim-integration`
- Base: the repository's `main` branch, retaining the Causeway Bay / Hong Kong scene.
- The Hong Kong project was edited in place. The previous standalone `city-world-v16.html` was not copied over the project.

## What this first integration commit adds

- `src/gameplay/life-sim.js`: a small gameplay interaction layer that reuses the existing Three.js scene and player controller.
- Shop interaction points are generated from `hotels.userData.footprints`, so the number of business interaction points follows the actual ground-floor building inventory rather than a hard-coded handful.
- Press **F** near a frontage to open a shop panel. The first pass supplies eight rotating business types (bakery, café, pharmacy, bookshop, grocery, florist, tailor and cycle shop), product/service choices, a simple HK$ wallet and purchase state.
- Press **H** on foot to open the home/wardrobe panel. It contains sleep/wake state, outfit preset selection and a daily routine panel.
- The module is called from the existing main update loop and does not create a second renderer, crowd or vehicle physics system.

## Existing systems deliberately retained

- Hong Kong Causeway Bay buildings, street geometry, bilingual sign artwork, traffic layout and left-side traffic.
- Existing Mixamo people, shared animation clips, pedestrian crowd update and seated traffic drivers.
- Existing vehicle models, parked fleet, door-entry logic, driver seating, vehicle physics, chase camera, radio and traffic simulation.
- Existing low/medium/high quality tiers and WebGL renderer.

## Important current limitations

This is an initial code integration, not a completed life-simulation game:

1. The home and wardrobe are currently interactive UI/state flows. A physical apartment interior, bed mesh, staged wake-up animation, walk-to-wardrobe animation and visible clothing retint still need implementation.
2. Shop interactions currently use the real building frontage coordinates, but they are menu-based. Enterable 3D interiors, counters, seating, kitchens, stock shelves, staff work loops, customer queues, food preparation, carrying/eating/cleaning animations and persistent business inventories remain to be built.
3. The current module does not yet assign the existing Mixamo crowd agents to shop-specific employee schedules. Existing crowd animation and driving systems are retained.
4. No new custom human GLBs or animation clips from `city-world-v16.html` have been imported. That source file was not present in the connected GitHub workspace during this edit, so its embedded assets cannot honestly be described as integrated.
5. No browser rendering or performance test has been run for this commit. The static integration test is not a substitute for Playwright/WebGL verification.

## Vehicle coverage

The repository already has a parked fleet path: each parked spot is taken, its static collider disabled, a live vehicle created, and a player driver attached when the user enters at a door. The existing `tools/any-car-test.mjs` checks the generic fleet takeover flow for representative body classes. It does not, by itself, prove that every rendered vehicle instance in every runtime scene is rideable. A full runtime registry audit should compare all loaded parked fleet entries and moving traffic instances against the drivable-entry registry, then attempt door entry for every unique body type.

## Next acceptance gates

- [ ] Import the actual user-supplied character assets and animation clips, then retarget and validate them against the repository's Mixamo rig.
- [ ] Build a walkable apartment interior with collisions, furniture, bed, staged wake-up animation, wardrobe and visible outfit changes.
- [ ] Add actual 3D shop interiors to every ground-floor business frontage, not just UI prompts.
- [ ] Add role-based shop staff/customer schedules, order preparation, service animations, inventory, money persistence and save/load.
- [ ] Build a complete vehicle registry audit covering all parked cars, moving traffic cars, motorcycles and bicycles; prove every supported vehicle type has a valid entry/exit/seat/physics path.
- [ ] Run unit tests, Vite production build, Playwright desktop/mobile tests and visual checks on the target Intel HD 4600 class GPU.
- [ ] Record actual test output and any known failures before calling the integration complete.
