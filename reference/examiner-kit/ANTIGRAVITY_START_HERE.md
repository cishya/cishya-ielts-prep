# Antigravity handoff — version 2.1

This file is sufficient to resume implementation without the chat history.

## 1. Run the included prototype on Windows

1. Download and extract the ZIP.
2. Open the extracted `examiner-kit` folder in Antigravity. `package.json` should be directly in that folder.
3. Open a terminal and check `node --version`. Use Node 22 or newer. If needed, install Node.js LTS from https://nodejs.org and restart the editor.
4. Run one command at a time:

```powershell
npm install
npm test
npm run dev
```

5. Open the localhost URL printed in the terminal; keep the terminal running. Ctrl+C stops the server.
6. Click **Load Evelyn 3D prototype**. Keep Part 1 / All topics selected on the first question. Click **Play recorded question** to hear the synchronized introduction. Click **Preview listening** for silent movement.
7. Select **Face close-up** and compare the two **Face rendering** settings. Read FACE_RENDERING.md for adjustable appearance settings.
8. Try topic/part selection and the question editor. See EDIT_QUESTIONS.md for permanent changes.

If PowerShell blocks npm.ps1, use `npm.cmd install`, `npm.cmd test` and `npm.cmd run dev`. No execution-policy change is required. Do not open index.html directly with file://.

## 2. Integrate into your existing platform

Save or commit your existing work. Open the existing platform in Antigravity, then copy this kit into `reference/examiner-kit`. Do not overwrite the platform root or its package.json. Paste the instruction below.

--- BEGIN ANTIGRAVITY INSTRUCTION ---

Integrate `reference/examiner-kit` version 2.1 into this existing IELTS speaking platform. Read README.md, EDIT_QUESTIONS.md, BEHAVIOR_AND_ASSESSMENT.md, ASSET_SPEC.md, ASSET_PROVENANCE.md and src/ first.

Inspect the existing framework, routing, examiner IDs, question bank, session timing, speech playback, recording and assessment code. Reuse the existing architecture. Preserve unrelated features and stored IDs; map existing examiner IDs to evelyn, marcus, chloe and alistair where necessary. Do not replace the whole app or overwrite its package.json.

The kit includes ONE real model, public/assets/evelyn-prototype.glb, with actual facial controls and a seated pose. It is a modified Microsoft Rocketbox asset, not an exact reconstruction of the generated Evelyn portrait. Retain the MIT notice. The other three characters remain still art references. Keep these capabilities clear; do not claim four finished photoreal avatars.

Port the presentation into the existing framework. Use src/avatar.js, src/appearance.js, src/data/appearance.json, src/presence.js and the per-model configuration in src/rocketbox.js. For React, instantiate ExaminerAvatar in a useEffect with a DOM ref and dispose it in cleanup, including under StrictMode. For Next.js, use a client component; do not instantiate window, document, audio or WebGL on the server. Scope CSS to the component. Adapt asset URLs for the app's base path. Retain portrait fallback, reduced motion and model error handling.

The existing session controller must own question order, test section, preparation time, recording and transitions. Bind presentation states to real playback and turn events. Do not copy the preview's manual section navigation as a full mock controller. Prevent examiner audio from being assessed as the learner's speech. Cancel pending audio, timers and callbacks on reset, examiner change, route change and teardown. Reject stale async work using question/session IDs.

Carry over the version 2.1 facial material and lighting changes and the optional close-up/comparison controls. Read FACE_RENDERING.md. Keep src/data/appearance.json adjustable; its camera coordinates and skin settings are specific to the bundled rig. Retain the original normal-map orientation. Do not present these rendering changes as a new high-resolution mesh or subsurface-scattering skin shader.

QUESTIONS MUST REMAIN ADJUSTABLE. Use src/data/questions.json as the editable file in the standalone kit, or map the existing database/API into its schema. Keep question text and cue cards outside animation code. Preserve id, part, topic, enabled, cueCard and relatedTo fields. Validate edits with src/questions.js. Part 3 links point to Part 2 IDs; use them in the production session planner. Keep sample content separate from any claimed official/current exam bank. In-page edits are preview-only unless explicitly saved through the platform's content-management feature.

The included introduction audio and cue manifest demonstrate actual audio-clock-based synchronization. Use the same HTMLAudioElement for playback and avatar.setSpeech. Check question ID, exact visible text, exact spoken text and examiner ID before playing a stored recording. On text changes, regenerate audio and cues or use the labelled device-voice fallback. Never relabel an old audio file as if it contains new words. Metadata matching is not independent transcription verification; production media should be versioned together at generation time.

Browser speech has no reliable viseme timeline. Do not animate guessed phonemes from text length or amplitude. For dynamic production speech, connect our chosen TTS/aligner on the backend, keep API keys server-side, and return audio plus matching cue data. The prototype uses approximate Rhubarb mouth categories, not phoneme-perfect motion or pronunciation assessment. Handle loading, CORS, rejected play(), network failure and cancellation. Close the mouth on silence/end/cancel. Replacing the character requires new morph and bone mappings.

Personality changes professional mannerisms and delivery only. Keep the same four scoring criteria and evidence requirements for every examiner. Remove psychological-trap, forced-academic-register and word-blacklist penalties. Never infer scoring from smiles or facial expression. If audio is unusable, explain the actual recording problem. If pronunciation lacks evidence, withhold an overall estimate. Treat scores as unofficial and unvalidated unless real calibration has been completed. Preserve the existing scoring pipeline; this kit is not a scoring engine.

Test the real integrated screen: current question text, topic selection, Part 2 cue cards, recorded-question mismatch rejection, playback cancellation, route cleanup, all four selections, missing GLB, unavailable device voice, mobile layout and reduced motion. Verify correct Part 2 preparation/long-turn behavior under the existing controller. Run the app's build and tests. Report completed features and actual remaining model/provider/assessment gaps. Do not claim photorealism or naturalness based solely on a build passing.

--- END ANTIGRAVITY INSTRUCTION ---

## 3. Assets and dependencies to carry over

- `public/assets/evelyn-prototype.glb`
- `public/assets/examiners.png`
- `public/audio/evelyn-introduction.mp3` and `.json`
- `src/data/questions.json`, or its mapped equivalent in your platform
- animation, question-validation and voice source modules
- `licenses/MICROSOFT_ROCKETBOX_LICENSE.md`

The standalone kit uses Three.js 0.180.0 and Vite 6.3.6. Adapt to compatible existing dependencies rather than force an unrelated project upgrade. Keep only one Three.js instance in the app.

## 4. Per-character and speech configuration

`rocketConfig` in src/rocketbox.js contains the actual imported model's morph names, head-bone axes and camera. This is essential: generic X/Y head rotation assumptions do not fit every rig.

For another GLB, configure headBone, headAxes, morphMap, cameraPosition and cameraTarget explicitly. The runtime's `rocketbox:prototype` selector loads the bundled model and room; it is an internal demo asset selector, not an external URL.

A generated speech response should carry questionId, displayText, text, audioUrl and visemeCues with seconds-based start/end and normalized shape names. Read the included manifest for a concrete example. Validate non-overlap and timing; preserve matching voice asset versions. When using another phoneme/viseme provider, map its output to the rig rather than assuming the names match.

## 5. Remaining quality work

The working prototype still has visibly older facial geometry, limited skin/eye/hair realism, a simple room, and approximate speech mouth shapes. It is below the generated art reference. A final realistic Evelyn needs a better commissioned/licensed character asset and animation tuning. Marcus, Chloe and Alistair still need their own real character assets and voices. Automated pronunciation and band scoring are outside this component.
