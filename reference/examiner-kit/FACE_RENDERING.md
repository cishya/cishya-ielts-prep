# Facial rendering — version 2.1

## Inspect the actual model

Run the preview, click Load Evelyn 3D prototype, then select Face close-up. Switch Face rendering between enhanced and previous rendering. This comparison uses the same mesh, texture, camera and animation system. Timing of blinks and gaze may differ during live comparison. Play recorded question to inspect the face in motion.

## Changes

- Broad warm key and cooler fill lights replace harsh directional highlights in enhanced mode. A generated room environment supplies indirect illumination.
- The bundled head material has higher roughness, lower specular intensity, no clearcoat, and a weaker normal map. Existing photo texture, UV layout and normal-map orientation are preserved.
- Resting eyelids close by a small amount (0.075); the existing full blink remains possible. Expressions remain content-independent and do not imply a score.
- Close-up and interview cameras can be selected without reloading the model.

## Adjustable in Antigravity

Edit `src/data/appearance.json`, then refresh the preview. The source file is the saved configuration; the preview's mode/camera selections are temporary.

| Setting | Effect |
| --- | --- |
| skin.roughness | Larger values broaden and soften highlights; keep between 0 and 1. |
| skin.specularIntensity | Strength of surface reflections, between 0 and 1. |
| skin.normalStrength | Relief from the existing normal map; avoid exaggerated pores. |
| skin.normalY | Preserved at 1 for this imported map; change only after checking another asset's convention. |
| restingEyelids | Resting blink weight, between 0 and 1; small values reduce a wide-eyed pose. |
| lighting | Key, fill, rim and environment intensities, plus exposure. Use nonnegative intensities and positive exposure. |
| closeup / interview | Rig-specific camera positions, targets and field of view in degrees. |

`src/appearance.js` owns lights, environment and material restoration. Skin adjustments match material name `f002_head`; other assets need their own material selection and settings. The supplied eyes share the head material. They have not received a separate physically accurate cornea or tear-line shader. Enhanced lighting also affects the room and clothing.

## Quality boundary and next asset specification

This is a rendering improvement to the existing Microsoft Rocketbox prototype. No new facial geometry, texture resolution, hair strands, anatomical eyelids, subsurface scattering or expression capture was created. It remains visibly computer-generated, particularly in close-up and speech. The other three examiners remain portrait references with behavior profiles.

For a substantial further jump, replace the character with a licensed or commissioned detailed facial rig: accurate eyelid/eyeball contact, separate eye/cornea and tear-line geometry, clean lip interior and teeth, wrinkle-aware expressions, neutral diffuse/albedo texture, normal and roughness maps, and suitable hair. Review it under neutral lighting in a 10-second close-up talking clip before accepting it. Remap its facial controls and head axes, retune the lighting and camera, and review speech on target devices. A high-resolution still alone does not demonstrate a usable animated model.

## Handoff instruction

“Keep the existing examiner behavior and adjustable question bank. Integrate the version 2.1 FaceAppearance module and appearance.json with explicit component cleanup. Preserve a portrait fallback. Check the actual GLB in close-up and while playing matched speech. Keep enhanced/baseline comparison available in development. Do not claim the current asset is photorealistic or that all four examiners have animated models.”
