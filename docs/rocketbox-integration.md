# Rocketbox people integration

## Extract the original assets

The original Rocketbox data is embedded in the offline HTML supplied for this project. Keep that HTML locally; it is the source input for the extraction tool.

From the repository root on Windows:

```powershell
node tools/extract-rocketbox.mjs "C:\\Users\\subha\\Downloads\\city-people-offline (1).html"
```

The extractor creates:

- `public/models/rocketbox/people/*.glb` — 16 original skinned models.
- `public/models/rocketbox/textures/*` — the embedded JPEG/PNG material maps.
- `public/models/rocketbox/clips.json` — 22 compact quaternion animation clips.
- `public/models/rocketbox/manifest.json` — names, civilian/specialist grouping, model and texture paths.
- `public/models/rocketbox/NOTICE.txt` — source attribution note.

Expected extracted payload is approximately 7.2 MB of GLBs, 2.8 MB of textures and 1.2 MB of clip data before Git compression. The extractor checks the expected 16-model source inventory and rejects malformed texture data URIs. After extraction, run `npm run assets:rocketbox:verify` to validate all GLB headers, texture signatures, and every animation-track-to-node binding across all 16 rigs.

## Character inventory

**Civilian / everyday people (9):** Male Adult 01, Female Adult 01, Male Adult 05, Female Adult 05, Male Adult 08, Female Adult 08, Male Adult 12, Female Adult 11, Female Party 01.

**Specialist / business roles (7):** Business Male 01, Business Female 02, Construction Male 01, Medical Female 01, Police Male 01, Fire Male 01, Chef Female 01.

The source contains 22 animation variants: male and female Walk, Stroll, Fast walk, Cool walk, Run, Sprint, Stand, Look around, Wave, Cheer and Clap. The source does not include a female Jump clip or a male/female pair for every possible action.

## Runtime integration status

This is the asset-ingestion stage, not the completed in-game character swap. The original GLBs use a Bip01 hierarchy and their clips bind to Bip01 quaternion tracks. Nova Coast's current crowd/player code expects Mixamo-named bones and a different clip library. Do not rename the skeleton or point the current crowd loader at these files until the retarget/compatibility layer has been validated against the actual extracted GLBs.

The new `src/world/rocketbox-animation.js` compatibility layer decodes the compact quaternion tracks and resolves source track names against the actual GLB node names (for example, Bip01_Pelvis to the GLB's Bip01 Pelvis). Inspection of the supplied source confirmed that all 22 clips' track names resolve against all 16 model node hierarchies. It also exposes stable Hips/Head/limb aliases for existing crowd and IK code. This deliberately preserves the source Bip01 rig: it is safer than renaming skinned bones or applying an unverified Mixamo rest-pose conversion. A focused test is included in `tools/rocketbox-animation-test.mjs` and is now part of `npm test`.

The current Mixamo crowd therefore remains the runtime fallback until the extracted assets are present and the loader/material/LOD path has been integrated and browser-tested. The extracted files should be committed only after reviewing the asset license and confirming the repository's distribution policy.
