# Examiner Presence Kit — version 2.1

A working, portable examiner prototype for an existing IELTS speaking app.

## Face update in 2.1

Softer portrait lights, reduced skin shine and normal-map strength, a slightly relaxed resting eyelid pose, and a close-up camera with previous-render comparison. These improve the existing rig; they do not replace its geometry. Appearance settings are editable in `src/data/appearance.json`. See FACE_RENDERING.md.

## What works now

- One **real rigged 3D human**, seated in a simple examination room, supplied as `public/assets/evelyn-prototype.glb`.
- 28 retained facial controls; blinking, subtle eye movement, restrained smiles and occasional listening nods.
- One prerecorded Evelyn introduction with automatically derived mouth timing, played from the same audio clock that drives the face.
- Four named personality profiles. Evelyn has the included 3D prototype; Marcus, Chloe and Alistair still use the generated portrait references.
- An editable question bank with 12 original practice questions, topics, Part 2 cue cards and Part 3 relationship IDs.
- In-page JSON editing, validation, export, topic selection and a recording/text mismatch guard.
- A sample Part 2 preparation timer, device-voice fallback, and a separate assessment evidence gate.

## Honest quality boundary

The included 3D asset is a modified Microsoft Rocketbox character, not a recreation of the generated Evelyn portrait. It is visibly a realtime 3D prototype, with dated facial/skin detail and simple room geometry. It does **not** meet the reference image's photorealism. The other three examiners are not finished animated models.

Mouth timing is automatically estimated from the actual recording using Rhubarb; it is not perfect phonetic capture or an IELTS pronunciation score. Only the supplied recording has synchronization. Edited/new questions use the selected device voice until you supply matching recordings and cue data. Production voices and all four final character identities remain further work.

This kit is a **presentation component and development preview**, not a full IELTS mock, microphone recorder, AI interviewer or calibrated assessor. Your app's session controller, recording and scoring services must be integrated separately. No official scores are generated.

## Start in Antigravity

Read **ANTIGRAVITY_START_HERE.md** for the full integration prompt. For local preview:

```sh
npm install
npm test
npm run dev
```

Open the localhost URL printed in the terminal. Click **Load Evelyn 3D prototype**, then **Play recorded question**. The first Hometown question has the included synchronized recording. Use **Preview listening** to inspect silent behavior.

Node 22+ is recommended. This preview needs no API key. No microphone is accessed. Device voices may use the device speech service; the bundled audio file plays locally.

## Change the questions

Edit **src/data/questions.json**, not the animation source. Read **EDIT_QUESTIONS.md** for field definitions, examples and a paste-ready Antigravity request. Source changes are permanent; the in-page editor is session-only unless exported and copied back into that file.

## Important files

| File | Purpose |
| --- | --- |
| src/data/questions.json | Editable questions, topics, cue cards and follow-up links |
| src/questions.js | Validation, filtering and audio/text match checks |
| src/personas.js | Four delivery and mannerism profiles |
| src/presence.js | Content-independent blink, gaze and nod scheduling |
| src/avatar.js | GLB rendering, face animation and audio-clock mouth control |
| src/rocketbox.js | Included model's rig mapping, camera and simple room |
| public/assets/evelyn-prototype.glb | Self-contained, posed 3D prototype |
| public/audio/evelyn-introduction.* | Recorded introduction and matched timing manifest |
| public/assets/examiners.png | Four generated 2D art references |
| licenses/MICROSOFT_ROCKETBOX_LICENSE.md | Required MIT asset notice |
| VALIDATION.md | Checks performed and remaining limitations |

See **ASSET_PROVENANCE.md** for model and audio provenance. Keep the asset license with redistributed copies.
