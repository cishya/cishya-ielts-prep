# Character and animation contract — version 2

## Supplied model

`public/assets/evelyn-prototype.glb` is a self-contained seated character with 28 retained facial controls. Read ASSET_PROVENANCE.md and retain the included MIT notice. Use the exact `rocketConfig` in src/rocketbox.js for its head-bone axes, face names and camera. Do not substitute generic rig names.

The included model is below the photorealistic reference quality. It has dated geometry/textures, limited hair detail and coarse mouth shapes. The other three examiners remain portraits. A better final asset can replace this model through the same adapter, but needs its own mapping and visual checks.

## For replacement models

- GLB / glTF 2.0, self-contained textures, Y-up, sensible metre scale and seated pose.
- Default face keys: eyeBlinkLeft, eyeBlinkRight, mouthSmileLeft, mouthSmileRight, plus the gaze and viseme keys used by the adapter. Alternatively provide morphMap aliases.
- An identified head bone and explicit local pitch/yaw axes.
- Mouth, eyelids, eyes, teeth and tongue should deform correctly in isolation and in combination.
- Optional clips: Idle, Listening, Speaking. Keep seated root alignment consistent through crossfades. Exclude head/face tracks controlled procedurally unless adapting the runtime for additive motion.
- Current adapter uses GLTFLoader without Draco, Meshopt or KTX2 decoders. Add and validate decoders before compressed exports.
- Start with one active model, hair cards, 2K textures and a measured device budget. Use portrait fallback when necessary. No specific frame rate is guaranteed.

## Current motion behavior

PresenceMotion schedules blinks at irregular intervals, occasional small listening nods and restrained gaze shifts. These are content-independent and do not communicate a score. The seated root remains fixed so hands do not rise through the desk. No breathing clip or chest motion is included in this model. Reduced-motion mode suppresses head/gaze movement while allowing ordinary blinking.

The audio adapter reads currentTime from the actual playback element. Cues ease between mouth targets and close at end/cancel. Only the included recorded question has supplied synchronized cues; device speech has no reliable lip timing and does not pretend otherwise.

## What still needs work for final realism

A higher-detail character, realistic skin shading and eye materials, improved hair, more lifelike facial expression curves, richer speech coarticulation, hand/desk contact refinement, and per-device profiling. The simple room and 2010s-era character style should not be marketed as indistinguishable from a person.

## Acceptance checks

Test neutral pose, full blink, restrained smile, each speech shape, closed lips during silence, end/cancel halfway through a word, two-minute listening behavior, switching character, reduced motion and mobile fallback. Inspect the entire face and hand contacts. Run actual playback, not only a generated still or code build. New identities need separate validation.
