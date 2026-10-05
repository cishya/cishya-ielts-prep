# Asset provenance

## 3D prototype

Source: Microsoft Rocketbox, Female_Adult_02_facial.fbx and its textures.
Repository: https://github.com/microsoft/Microsoft-Rocketbox
Original character folder: https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Avatars/Adults/Female_Adult_02
License: MIT, Copyright (c) 2020 Microsoft. The original license is included in licenses/MICROSOFT_ROCKETBOX_LICENSE.md.

Adaptations made for this kit: FBX imported with Three.js, centimetre scale converted to metres, limbs posed into a seated configuration, 28 facial targets retained, materials converted to physically based materials, textures embedded, and a self-contained GLB exported. The room is newly written Three.js geometry. The model was inspected in the browser after GLB export.

The name Evelyn is a fictional role in this prototype; the asset is not an exact match to the generated portrait or a real IELTS examiner.

GLB SHA-256: 135a8984c87f7cc0a3776a26110e0a193bba8449a8b55558a2f2b87a344fc510

## Recorded voice

The supplied original introduction was synthesized using the en-GB-SoniaNeural voice through the open-source edge-tts client. No live provider integration or credentials are included. The preview plays the saved MP3. This demonstrates one recorded question, not a guaranteed commercial speech service. Choose and configure your production speech provider separately.

Text: Good evening. My name is Evelyn. Could you tell me a little about your hometown?

Mouth cues were derived from the exact recording by Rhubarb Lip Sync 1.14.0 with the spoken text supplied as its dialog reference. Rhubarb's A–H/X categories are mapped to approximate rig visemes. This is automatic coarse alignment, not phoneme-perfect speech capture. Rhubarb binaries are not redistributed in the kit.
Source: https://github.com/DanielSWolf/rhubarb-lip-sync
Client source: https://github.com/rany2/edge-tts

MP3 SHA-256: 8b491c5a2c00cc718da1f5695194e6ed583facd14f905691c42da8307f16f1d1

## Generated art

public/assets/examiners.png is an AI-generated four-panel art reference created during this project. It is not a model render and does not provide geometry or facial rigs for the four identities.

## Video preview

Evelyn_3D_Demo.mp4 was exported from the working Three.js scene using controlled 24 fps frame stepping, then combined with the same question audio. It is not an image-generation animation. This export demonstrates behavior and timing but is not a measured device-performance benchmark.
