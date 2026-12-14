import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fs from 'fs';

async function test() {
  const tts = new MsEdgeTTS();
  await tts.setMetadata('uz-UZ-MadinaNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="uz-UZ">
    <voice name="uz-UZ-MadinaNeural">
      <prosody pitch="+8%" rate="-5%">
        Salom! Sishya sun'iy intellektiga xush kelibsiz. Bu yerda <sub alias="ilts">IELTS</sub> imtihonining barcha to'rtta moduli: o'qish, tinglash, yozish va gapirish ko'nikmalari birgalikda tahlil qilinadi.
      </prosody>
    </voice>
  </speak>`;
  
  const { audioStream } = tts.rawToStream(ssml);
  const chunks = [];
  audioStream.on('data', c => chunks.push(c));
  audioStream.on('end', () => {
    const buf = Buffer.concat(chunks);
    console.log('Success! Buffer size:', buf.length);
  });
  audioStream.on('error', e => console.error('Error:', e));
}
test();
