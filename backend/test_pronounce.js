import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fs from 'fs';

async function testPronunciations() {
  const tts = new MsEdgeTTS();
  await tts.setMetadata('uz-UZ-MadinaNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);

  // We test several variations to find the absolute most natural, authentic Uzbek flow
  const variants = [
    {
      id: 'var1',
      ssml: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="uz-UZ">
        <voice name="uz-UZ-MadinaNeural">
          <prosody pitch="+8%" rate="-5%">
            Salom! Sishya sun'iy intellektiga xush kelibsiz! Bu yerda <sub alias="ay-elts">IELTS</sub> imtihonining to'rtta moduli: o'qish, tinglash, yozish va gapirish ko'nikmalari birgalikda, real vaqtda tahlil qilinadi.
          </prosody>
        </voice>
      </speak>`
    },
    {
      id: 'var2',
      ssml: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="uz-UZ">
        <voice name="uz-UZ-MadinaNeural">
          <prosody pitch="+8%" rate="-5%">
            Salom! Sishya sun'iy intellektiga xush kelibsiz! Bu yerda <sub alias="ilts">IELTS</sub> bo'yicha Ríding, Lísning, Ráyting va Spíking — barcha to'rtta ko'nikma birgalikda, real vaqtda tahlil qilinadi.
          </prosody>
        </voice>
      </speak>`
    }
  ];

  for (const v of variants) {
    try {
      const { audioStream } = tts.rawToStream(v.ssml);
      const chunks = [];
      audioStream.on('data', c => chunks.push(c));
      await new Promise((resolve, reject) => {
        audioStream.on('end', () => {
          const buf = Buffer.concat(chunks);
          fs.writeFileSync(`test_${v.id}.mp3`, buf);
          console.log(`Saved ${v.id}.mp3: ${buf.length} bytes`);
          resolve();
        });
        audioStream.on('error', reject);
      });
    } catch (e) {
      console.error(`Error for ${v.id}:`, e);
    }
  }
}

testPronunciations();
