# Adjustable questions for Antigravity

## The one file to edit

`src/data/questions.json` contains all practice questions. No change to `avatar.js`, the 3D model or animation is necessary when editing text.

Ask Antigravity to change this file directly. Vite updates the development preview after saving. For production, rebuild using your existing app's build process. If your existing platform has a database or question API, adapt that data into the same schema instead of creating a second source of truth.

## Supported fields

| Field | Required | Meaning |
| --- | --- | --- |
| version | At bank level | Keep `1`; this is the content schema version |
| title | At bank level | Human-readable name of the question bank |
| questions | At bank level | Array of 3–1000 questions |
| id | Every question | Unique lowercase stable ID, using letters, digits, hyphens or underscores |
| part | Every question | Number `1`, `2` or `3` |
| topic | Every question | Topic name displayed by the filter |
| enabled | Every question | `true` to show; `false` to hide |
| text | Every question | Question text displayed and spoken by device speech |
| cueCard.points | Part 2 | Array of 1–6 cue-card prompts |
| cueCard.explain | Part 2 | Final explanation prompt |
| relatedTo | Optional Part 3 | ID of a related Part 2 question |
| recording | Optional | A matched recording manifest and its examiner ID |

Keep at least one enabled question in each part. Keep IDs stable when rewording a question. `relatedTo` records the intended relationship; the demo filters manually by part/topic. Your production session controller should use that relationship when choosing Part 3 questions following a cue card.

## Examples

A Part 1 item:

```json
{
  "id": "technology-use",
  "part": 1,
  "topic": "Technology",
  "enabled": true,
  "text": "What technology do you use most often?"
}
```

A Part 2 item:

```json
{
  "id": "technology-device",
  "part": 2,
  "topic": "Technology",
  "enabled": true,
  "text": "Describe a piece of technology that you find useful.",
  "cueCard": {
    "points": ["what it is", "when you started using it", "what you use it for"],
    "explain": "Explain why it is useful to you."
  }
}
```

A related Part 3 item:

```json
{
  "id": "technology-dependence",
  "part": 3,
  "topic": "Technology",
  "enabled": true,
  "relatedTo": "technology-device",
  "text": "Do people rely too heavily on technology today?"
}
```

Add these objects to the existing questions array. These are original practice questions, not claims about current official test questions.

## Voice and mouth synchronization after editing

**Hear question** always uses the current question text, including the current Part 2 cue-card prompts. It uses device speech and does not invent lip synchronization.

**Play recorded question** is available only when a question has recording metadata for the selected examiner. Before playback, the app checks:

1. The recording's `questionId` matches the question ID.
2. `displayText` matches the visible question text exactly.
3. `text` matches the spoken question plus any explicitly configured recording introduction.
4. The examiner matches `recording.examinerId`.

If you edit a recorded question, the old recording is blocked until you regenerate the audio and timing together. Do not merely change the manifest text to defeat the check; the audio must actually contain the new words. The app can compare metadata, but it cannot independently transcribe and verify an arbitrary audio file.

For a new synchronized recording, generate/record the speech, derive timing from that exact audio, store both files, and attach:

```json
"recording": {
  "manifestUrl": "/audio/technology-use-evelyn.json",
  "examinerId": "evelyn"
}
```

Use the included manifest as the schema example. Optional `recording.intro` prepends an examiner-specific introduction for that recording only. It is never spoken by another examiner's device-voice fallback.

## Edit within the preview

Expand **Edit the question bank**. Change the JSON and click **Apply changes**. Invalid IDs, missing cue cards, broken Part 3 links or empty parts show a validation error. The existing working bank stays intact after an invalid edit.

These edits last only until reload. Click **Export JSON**, then replace `src/data/questions.json` with the exported file to keep them. **Restore file version** reloads the version bundled from the source file. Export does not silently overwrite your project.

## Paste this into Antigravity

Edit the examiner kit's `src/data/questions.json`. Add [NUMBER] original practice questions about [TOPICS] across Parts 1, 2 and 3. Preserve the schema, stable existing IDs and other topics. Give Part 2 questions structured cueCard.points and cueCard.explain, and link relevant Part 3 questions using relatedTo. Keep at least one enabled item in each part. Do not change examiner animation, scoring criteria or session timing. If rewording a recorded question, remove its recording entry or regenerate its audio and timing together; never relabel old audio as new speech. Run npm test and npm run build, and report which questions were added or changed.
