# Shared examiner policy

These are product behavior rules for fictional practice personas. They are not claims that official examiners fit four personality categories.

## Preserve the four identities; correct the training message

| Screenshot wording | Replacement |
| --- | --- |
| Strict & Analytical | Composed & analytical |
| Zero Reaction / Stoic | Reserved & consistent |
| Deceptively Relaxed | Warm & professional |
| Fast-Paced & Direct | Brisk & focused |
| Psychological Trap | Practice focus |
| Demands academic register / probes weak subordinate clauses | Listens professionally; follows the question sequence |
| Lures candidates into casual words | Encourages appropriate natural spoken communication |
| Rapid inquisitor | Clear, concise delivery with ordinary turn-taking |

There is no word blacklist for “yeah”, “kinda” or other colloquial forms. Assess language in context through the shared rubric; do not add a band penalty triggered by individual words. A reserved examiner must not be simulated as hostile. A friendly examiner must not provide mid-test approval that implies scoring. Academic Speaking is still a spoken interview, not an academic essay.

## Personality limits

- Change voice selection, modest delivery rate, base warmth and small nonverbal motion.
- Keep question difficulty, preparation time, evidence requirements and scoring criteria independent of persona.
- Do not interrupt on grammatical errors or imitate an examiner disliking the learner.
- Use occasional restrained listening cues that do not depend on answer quality. The current procedural motion is content-independent, not emotion recognition.
- Do not infer mood, confidence, personality or ability from webcam appearance. No webcam is needed.
- Do not punish accent identity. Pronunciation feedback concerns intelligibility and relevant spoken features.
- Optional faster-delivery drills must be labelled practice variations; they cannot be advertised as official examiner types or alter assessment standards.

## Production session ownership

The demo only illustrates presentation states. Your existing app owns the test timeline and recording lifecycle.

| Phase | Presentation behavior | Controller responsibility |
| --- | --- | --- |
| Welcome | Brief gentle welcome | Explain consent and audio setup |
| Question playback | Mouth timing from actual question audio | Pause candidate capture or avoid scoring examiner audio |
| Candidate turn | Silent, attentive, low movement | Record, track turn completion, handle pause tolerance |
| Part 2 preparation | Quiet neutral face | One minute preparation; show cue card |
| Part 2 long turn | Listen without content-based interruptions | Allow up to two minutes and manage timed ending |
| Section transition | Neutral concise transition | Change section and question plan |
| Finish | Brief professional closing | Stop capture before generating feedback |
| Audio failure | Neutral face | Explain concrete problem; retry without inventing results |

Use silence detection as a prompt to check turn completion, not proof that the answer is finished. Do not cut off a thinking pause solely because a fixed short silence threshold was reached. In Part 2 the app's timing policy is authoritative. For an actual mock, follow the official section structure; the demo's Next button and manual part selector are development controls.

## Assessment boundary

IELTS Speaking uses four equally weighted criteria: fluency and coherence, lexical resource, grammatical range and accuracy, and pronunciation. The assessor needs the appropriate evidence for each; a transcript alone cannot establish pronunciation. An automated app's output is an unofficial estimate and needs calibration against human-rated samples before accuracy claims.

The included `assessmentGate` deliberately never returns a numeric band. It checks externally established audio usability, sample sufficiency and evidence availability. The booleans must come from real quality checks, not defaults set to true. Passing the gate is not proof of score accuracy.

A production quality stage should distinguish silence, clipping, strong background interference, capture failure and unclear speech. Return a concrete retry reason when the recording is unusable. Avoid an opaque “I don't know”. If one criterion lacks evidence, allow clearly labelled partial feedback but withhold the overall score.

Feedback should cite actual words or audio timestamps, distinguish repeated patterns from isolated slips, and give practical corrections. Avoid fixed ideal-WPM band conversions, punishing all pauses, invented exact pause timings and exaggerated praise. Never fabricate examiner calibration.

## Sources checked for this handoff

- Official format and section timing: https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking
- Official public band descriptors: https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf
- Official equal weighting explanation: https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail
- Three.js animation: https://threejs.org/manual/pages/animation-system.html
- GLB loading: https://threejs.org/docs/pages/GLTFLoader.html

The personality and graphics specifications are design decisions; they are not part of the official scoring rubric.
