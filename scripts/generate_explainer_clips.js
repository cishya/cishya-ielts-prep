import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outDir = path.resolve('public', 'assets', 'audio', 'how_it_works');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const clips = [
  {
    name: 'scene1_en.wav',
    text: "Welcome to Cishya! We assess all four skills — Reading passages, Listening audio with real exam accents, Writing Task 1 and Task 2 essays, and live Speaking dialogue with your 3D companion — all evaluated together in real time.",
    lang: 'en'
  },
  {
    name: 'scene1_uz.wav',
    text: "Salom! Cishya sun'iy intellektiga xush kelibsiz! Bu yerda shunchaki bitta bo‘lim emas, balki Reading, Listening, Writing va Speaking — barcha to‘rtta ko‘nikma bir joyda, real vaqtda tahlil qilinadi.",
    lang: 'uz'
  },
  {
    name: 'scene2_en.wav',
    text: "Instead of wondering what to study, Cishya pinpoints your exact weak points across all four modules and automatically builds tomorrow's targeted schedule, so you never feel lost or confused.",
    lang: 'en'
  },
  {
    name: 'scene2_uz.wav',
    text: "Endi nima o‘qishni bilmay boshingiz qotmaydi! Cishya sun'iy intellekti to‘rtta modul bo‘yicha xatolaringizni aniqlaydi va ertangi kun uchun aynan sizga moslashtirilgan shaxsiy o‘quv rejasini tuzib beradi.",
    lang: 'uz'
  },
  {
    name: 'scene3_en.wav',
    text: "Every day, Cishya motivates you: Can you do it better than yesterday? Once you finish your daily tasks, it compares your performance across all skills and proves how much you've improved!",
    lang: 'en'
  },
  {
    name: 'scene3_uz.wav',
    text: "Har kuni ertalab Cishya sun'iy intellekti sizni ruhlantiradi: Bugun kechagidan ham yaxshiroq natija ko‘rsata olasizmi? Mashg‘ulotlarni tugatishingiz bilan, kechagi va bugungi yutuqlaringiz taqqoslanib, o‘sishingiz yaqqol ko‘rsatiladi!",
    lang: 'uz'
  },
  {
    name: 'scene4_en.wav',
    text: "Talk with your 3D companion anytime to get examiner suggestions, ask questions on any module, and stay confident. Let's conquer all four IELTS skills and reach your dream Band 8.0 together!",
    lang: 'en'
  },
  {
    name: 'scene4_uz.wav',
    text: "Cishya sun'iy intellekti har kuni siz bilan birga! 3D hamrohingiz bilan istalgan paytda suhbatlashib, to‘rtta modul bo‘yicha maslahatlar olishingiz mumkin. Keling, barcha ko‘nikmalarni birgalikda rivojlantirib, orzuingizdagi yuqori ballga erishamiz!",
    lang: 'uz'
  }
];

async function generateAll() {
  console.log('Generating', clips.length, 'studio voice clips to', outDir);
  for (const clip of clips) {
    const destPath = path.join(outDir, clip.name);
    console.log(`Synthesizing [${clip.lang}] ${clip.name}...`);
    try {
      const res = await fetch('http://localhost:3001/api/voice/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clip.text,
          lang: clip.lang,
          persona: 'female'
        })
      });

      if (!res.ok) {
        console.error(`Failed ${clip.name}: HTTP ${res.status}`);
        const errText = await res.text();
        console.error(errText);
        continue;
      }

      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(destPath, buffer);
      console.log(`✓ Saved ${clip.name} (${buffer.length} bytes)`);
    } catch (err) {
      console.error(`Error generating ${clip.name}:`, err.message);
    }
  }
  console.log('All voice clips generated successfully!');
}

generateAll();
