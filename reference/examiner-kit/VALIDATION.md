# Validation — version 2.1

Completed:
- Version 2.1 enhanced and previous rendering modes loaded without browser errors; face close-up and interview cameras were visually inspected.
- The new rendering retains the source texture and normal orientation; it changes materials, lighting and resting eyelids, not mesh resolution.
- Vite production build passed.
- 18 Node tests passed for state/timing, evidence gates, expression bounds, question schema, duplicate IDs, empty parts, cue cards, follow-up references, topic filtering, exact recording matching and reduced motion.
- Headless Chromium loaded the actual supplied GLB with no missing required facial controls.
- Actual MP3 playback advanced the audio clock and activated real mesh morph weights.
- Editing the recorded question changed the visible text and blocked mismatched saved audio.
- Topic selection, Part 2 cue cards, applying/restoring JSON edits, mobile width and examiner-switch disposal passed browser checks with no page errors.
- The scene and narrow-screen layout were rendered; an actual-renderer video was exported.
- A broken source face texture discovered during the first render was regenerated and checked before GLB export.

Limits:
- Visual quality is below the photorealistic art reference. Naturalness is a qualitative target, not a passed scientific test.
- Only Evelyn has a real model and synchronized sample recording.
- No microphone, live TTS backend, transcription, full mock controller or scoring provider was integrated.
- No assessment calibration or examiner-score accuracy study was performed.
- The controlled-frame video is not a realtime performance benchmark. Test on the user's Windows laptop and target phones.
- Other browsers/device speech engines were not tested. The bundled recording is more deterministic than device speech.

The prototype UI intentionally distinguishes still reference art, a real prototype model, synchronized saved audio and unsynchronized device speech.
