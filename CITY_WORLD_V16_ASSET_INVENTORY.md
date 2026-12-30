# city-world-v16 asset inventory

Source: the user-supplied `city-world-v16.html` (167,044,586 bytes; 4,682 lines; Three.js r128 embedded).

## Animated humans

The source's `D.models` library contains **16 skinned Rocketbox characters** (9 male, 7 female) and **22 animation clips** (11 male-rig, 11 female-rig). The 16 character roster is:

1. Male Adult 01
2. Female Adult 01
3. Male Adult 05
4. Female Adult 05
5. Male Adult 08
6. Female Adult 08
7. Male Adult 12
8. Female Adult 11
9. Female Party 01
10. Business Male 01
11. Business Female 02
12. Construction Male 01
13. Medical Female 01
14. Police Male 01
15. Fire Male 01
16. Chef Female 01

Animation families: walk, stroll, fast walk, cool walk, run, sprint, stand, look around, wave, cheer and clap. The clips use `Bip01_*` bone names. HongKongThreejs currently uses the Mixamo `mixamorig*` rig, so these clips cannot be bound directly to existing Mixamo characters. Correct options are to run the Rocketbox clips on their matching Rocketbox skeletons or build and validate an explicit retargeter.

## Embedded GLB library

There are **162** embedded `m_*` GLB entries in the HTML. They include human characters, buildings, shop/interior assets, street props and vehicles. Relevant transport model entries include auto-rickshaw, blue pickup, blue sport motorcycle, café-racer motorcycle, Indian decorated truck, Indonesian becak, mini cargo truck, classic Indian sedan, state transport bus, mountain bike, naked street motorcycle and Pakistani decorated truck.

Relevant business/interior entries include café, coffee shop, restaurant and kitchen, fast-food restaurant, ramen shop, kebab shop, retro diner, barber shop, clothing store, convenience store, Indian kirana grocery, Indian market row, pet shop, ice-cream shop, shopping street and storefront rows. These 162 entries are asset definitions, not 162 placed or interactive world objects.

## Runtime source counts

- 16 procedural traffic cars plus 1 player car in the core car system.
- 10 auto-rickshaw traffic instances in a separate loop.
- 6 GLB traffic model selections: state transport bus, sedan, blue pickup, mini cargo truck, Indian decorated truck and a second sedan configuration.
- 10 procedural rider groups, alternating bicycle and motorcycle-like builds, with animated human riders.
- 24 procedural shop instances in four downtown clusters (3 on each side of each cluster).
- Eight shop categories: bakery, café, pharmacy, books, grocery, flowers, tailor and cycles.

Counts are source-code instance counts/model selections, not a claim that all 162 embedded GLBs are drivable. A runtime audit must still enumerate every spawned vehicle and test entry, exit, collision, seat alignment and physics.

## Home and shop behaviours in v16

The source has a procedural home with bed, wardrobe, furniture and doors. Its wake-up sequence animates a lying pose through sitting/standing and walking toward the wardrobe; outfit presets apply a shader-based tint. Shops have procedural counters, shelves and category-specific display objects, shopkeeper characters, product lists/prices, purchase state, carried items, a timed preparation interaction and eating behaviour.

These systems are references to adapt, not ready-made Hong Kong features. Placement, collision, NPC schedules, building interiors and save state must be integrated with the Hong Kong world.

## Integration rules

- Keep Causeway Bay, Hong Kong street layout/signage, the existing Mixamo crowd and current vehicle/traffic systems as the host.
- Import Rocketbox characters and clips as a separate rig family first. Do not directly bind `Bip01_*` tracks to `mixamorig*` bones.
- Validate bone mapping, bind pose, root motion, foot contact and hand poses before any retargeting.
- Rebuild home/shop placement against actual Hong Kong building footprints.
- Use distance culling / LOD and avoid keeping every high-detail model active on Intel HD 4600-class hardware.
- Preserve per-asset attribution. The source header identifies Rocketbox characters/animations as Microsoft Rocketbox under MIT; other embedded assets have separate credits/notices.

## Verification

This is a static source inventory. It does not claim the old HTML was launched, each animation visually inspected, or any extracted asset imported into HongKongThreejs. Browser/WebGL validation remains required.
