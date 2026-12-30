# Hong Kong Life-Simulation Integration

## Target

Extend this repository in place. Causeway Bay / Hong Kong remains the visual and geographic foundation. Do not replace it with the separate city-world-v16.html world, do not import a different city's art direction, and do not flatten the existing modular project into one giant HTML file.

The v16 project is a gameplay/character reference. Its human assets, animation clips, home/wardrobe flow and interaction ideas should be integrated into the Hong Kong systems with explicit asset provenance and compatible coordinate/rig conversions.

## Baseline audit (repository source, branch base)

### Vehicles

- src/vehicles/specs.js exports the open-world specs for the bicycle, ATV, hero/classic car and seven modern body styles: hatch, sedan, wagon, coupe, crossover, SUV and pickup.
- src/world/cars-glb.js builds the hero car and parked fleet from the project's GLB models, with procedural fallback.
- src/world/traffic.js creates moving traffic using the available car kit. Traffic population is quality-tiered (high 30, medium 18, low 8).
- src/vehicles/index.js already supports entering the hero car, parked fleet vehicles and stopped traffic vehicles. It materialises a drivable vehicle, removes the old parked collider/instance and hands the former driver to the pedestrian system.
- Existing ride tests include tools/any-car-test.mjs, tools/car-ride-test.mjs, tools/ride-test.mjs, tools/right-hand-drive-test.mjs, and the vehicle simulation tests.

Important: a registered vehicle body spec is not proof that every visible instance can be entered in a browser. The acceptance suite must enumerate every spawned parked/traffic instance and prove enter → start → steer → brake/reverse → exit, correct driver seat alignment, wheel rotation and collision coverage. Preserve per-instance identity and avoid testing only a single representative car.

### People and animation assets

- public/models/people/ contains nine named character models: Bryce, Elizabeth, Josh, Lewis, Martha, Megan, Shannon, Sophie and Suzie, plus clips.glb and a skate model.
- src/world/mixamo.js loads/retargets the character and animation assets.
- src/world/crowd.js manages pedestrians, walkers, sitters and traffic drivers, including spacing, LOD and animation updates.
- src/player/avatar.js drives the visible player character in third-person view.
- blender/people.py, blender/hero.py and blender/modern.py are related authoring sources.

The separate v16 HTML is not present as a readable file in this integration workspace yet. Do not claim its specific human meshes or clips have been imported. Once the source file is available, inventory every embedded character/clip, identify skeleton and clip compatibility, then integrate assets without replacing the existing Hong Kong crowd.

### Shops and businesses

- src/world/hk-buildings.js defines 32 bilingual fictional shop identities.
- src/textures/shop-interiors.js defines eight procedural interior styles.
- At baseline these are primarily visual shopfront/interior systems. A rendered interior or sign is not proof of an enterable, functioning business.
- This branch exports HK_SHOP_CATALOG, giving each of the 32 shop identities a stable ID and an interior style. Future stock, employee schedules, customer activity and save data must key off these IDs rather than fragile array positions.

Every generated shop instance must eventually have a unique instance ID, catalog identity, entry/exit portal, collision-safe interior, open/closed state, inventory, staff roles and customer interaction loop. A category-level test is insufficient.

## Required gameplay integration

1. **Player home and waking sequence**
   - Build a real, walkable apartment interior that fits the Hong Kong building scale and facade layout.
   - Start the player in bed; animate wake, sit up, rotate legs over the edge, place both feet on the floor, stand, and regain control only when the transition completes.
   - Provide a usable wardrobe with multiple clothing sets and a persistent selected outfit.
   - Doors, bed, wardrobe and apartment exit must be interactable; transitions must not teleport the character through walls or leave the camera/rig behind.

2. **Human characters**
   - Preserve current Hong Kong pedestrians and drivers.
   - Inventory and import the v16 human models and clips only after validating file contents, licensing, skeleton hierarchy, scale, forward axis and animation retargeting.
   - Use real skinned meshes and animation clips, not capsule/primitive substitutes.
   - Add contextual idles, walking, running, turning, sitting, working, carrying, eating, cleaning and non-graphic movement/action reactions.
   - Maintain foot planting, hand/object alignment, animation crossfades and low-tier LOD.

3. **All vehicles**
   - Every visible parked car and eligible stopped traffic car must be enterable, not just selected body styles.
   - Preserve Hong Kong left-side traffic and right-hand-drive interiors.
   - Add reliable door selection, seat alignment, foot placement, hand-to-wheel IK, wheel/steering linkage, engine start/stop, lights, indicators, horn, reverse, braking, parking and dismount.
   - Include motorcycles and bicycles with correct mounting/dismounting and rider pose.
   - Build an instance registry and automated per-instance acceptance tests. The test report must state exact counts and failures.

4. **Functioning businesses**
   - Make each generated shop interior reachable and collision-safe.
   - Add a reusable business simulation: opening hours, stock, purchase/order interactions, staff jobs, customer queueing, service, food preparation/serving where applicable, eating, cleanup and restocking.
   - Use the existing eight interior styles and preserve the Hong Kong shopfront language/signage.
   - Keep business simulation deterministic enough for automated tests and save/load.

5. **World simulation**
   - NPC daily routines, home/work destinations, pedestrian crossings and traffic avoidance.
   - Weather/day-night and Hong Kong street ambience (crossing signals, tram/bus/street sounds); do not retain beach/wave ambience as the dominant city sound.
   - Save/load player location, outfit, home state, vehicle ownership/parking, shop inventory and business state.

6. **Performance and compatibility**
   - Maintain the existing quality tiers and GPU guard.
   - Target the user's Intel HD 4600 / 8 GB RAM class machine: WebGL2 fallback path, conservative draw calls, texture budgets, instancing, animation LOD and reduced shadow/bloom at low quality.
   - Do not introduce a WebGPU-only dependency.

## Verification gates

- Run npm test and npm run build.
- Run existing vehicle, traffic, people-spacing and collision tests.
- Add browser tests that enumerate all spawned vehicles and all shop instances, not a hand-picked subset.
- Test first-person and third-person character alignment, apartment waking, wardrobe changes, shop entry/exit and business workflows.
- Capture repeatable screenshots at fixed camera positions and inspect for visible clipping, floating feet, intersecting geometry, broken pivots and missing interiors.
- Test Chrome and Opera with WebGL2 and the low quality tier on integrated graphics where available.
- Report verified results separately from proposed or untested features. Never claim completion based only on source inspection or a passing catalogue test.

## Current branch changes

- Added stable HK_SHOP_CATALOG identities for the 32 authored bilingual shop entries.
- Added tools/world-inventory-test.mjs and wired it to npm test. This is a source-level inventory gate only; it does not replace browser acceptance tests.