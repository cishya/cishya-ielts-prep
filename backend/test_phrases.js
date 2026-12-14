import { edgeTtsDaemon } from './services/edgeTtsDaemon.js';

async function run() {
  const texts = [
    'Xoʻp boʻladi, marhamat, endi oʻzbek tilida gaplashamiz.',
    'Aytgancha, bugun IELTS Speaking mashqini qaysi qismidan boshlaymiz?',
    'Assalomu alaykum! Men Cishya AI — sizning ijodiy suhbatdoshingiz va IELTS bo\'yicha hamkoringizman.',
    'Xo\'p bo\'ladi! Nutqingiz bo\'yicha batafsil feedback beraman.',
    'Endi savolni ingliz tilida beraman: "What do you enjoy most about your hometown?" Marhamat, javobingizni tinglayman.',
    'Bilim, fikr, qiziqish, birinchi, toʻgʻri, koʻngil, maʼno, eʼtibor.'
  ];
  for (const text of texts) {
    const t0 = Date.now();
    try {
      const res = await edgeTtsDaemon.synthesize(text, 'uz-UZ-MadinaNeural', '+1%', '-4Hz', 9000);
      console.log(`SUCCESS in ${Date.now() - t0}ms: ${text.slice(0, 30)}... bytes: ${res.buffer.length}`);
    } catch(e) {
      console.error(`FAILED in ${Date.now() - t0}ms: ${text.slice(0, 30)}... error: ${e.message}`);
    }
  }
  process.exit(0);
}
run();
