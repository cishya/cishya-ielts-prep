import os
import base64

def generate_uzbek_html():
    pptx_path = r"c:\Users\cishy\Documents\cishya IELTS prep\Cishya_IELTS_Prep_Investor_Master_Deck_UZ.pptx"
    with open(pptx_path, "rb") as f:
        pptx_base64 = base64.b64encode(f.read()).decode("utf-8")

    html_content = f'''<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cishya IELTS Prep — Investitsiya Taqdimoti (O'zbekcha Master Nashr)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {{
      --bg-dark: #070A13;
      --card-panel: #0E1629;
      --card-alt: #0A0F1E;
      --border-card: #1E293B;
      --border-hi: #334155;
      --accent-cyan: #38BDF8;
      --accent-amber: #F59E0B;
      --accent-emerald: #10B981;
      --accent-indigo: #6366F1;
      --accent-rose: #F43F5E;
      --accent-violet: #8B5CF6;
    }}
    body {{
      background-color: var(--bg-dark);
      color: #F1F5F9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      overflow: hidden;
    }}
    .glass-card {{
      background: rgba(14, 22, 41, 0.90);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--border-card);
      box-shadow: 0 20px 45px -15px rgba(0, 0, 0, 0.75);
    }}
    .glass-card-alt {{
      background: rgba(10, 15, 30, 0.95);
      border: 1px solid var(--border-card);
    }}
    .accent-bar-cyan {{ border-top: 3px solid var(--accent-cyan); }}
    .accent-bar-amber {{ border-top: 3px solid var(--accent-amber); }}
    .accent-bar-emerald {{ border-top: 3px solid var(--accent-emerald); }}
    .accent-bar-indigo {{ border-top: 3px solid var(--accent-indigo); }}
    .accent-bar-rose {{ border-top: 3px solid var(--accent-rose); }}
    .accent-bar-violet {{ border-top: 3px solid var(--accent-violet); }}

    .slide {{
      display: none;
      opacity: 0;
      transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      transform: translateY(8px);
      height: 100%;
    }}
    .slide.active {{
      display: flex;
      opacity: 1;
      transform: translateY(0);
    }}

    /* Glow highlights */
    .glow-cyan {{
      box-shadow: 0 0 25px rgba(56, 189, 248, 0.35);
    }}
    .glow-amber {{
      box-shadow: 0 0 25px rgba(245, 158, 11, 0.35);
    }}

    @media print {{
      body {{
        overflow: visible !important;
        background: white !important;
        color: black !important;
      }}
      header, footer, #toast, .no-print {{
        display: none !important;
      }}
      .slide {{
        display: block !important;
        opacity: 1 !important;
        page-break-after: always;
        height: 100vh !important;
        padding: 2rem !important;
        color: black !important;
        background: white !important;
      }}
      .glass-card, .glass-card-alt {{
        background: #f8fafc !important;
        border: 1px solid #cbd5e1 !important;
        color: black !important;
        box-shadow: none !important;
      }}
      .text-white {{ color: #0f172a !important; }}
      .text-slate-300, .text-slate-400 {{ color: #475569 !important; }}
    }}
  </style>
</head>
<body class="h-screen w-screen flex flex-col justify-between p-3 md:p-5 select-none bg-[#070A13]">

  <!-- Xabarnoma / Toast -->
  <div id="toast" class="fixed top-5 right-5 z-[100] px-4 py-3 rounded-xl bg-emerald-600/90 border border-emerald-400 text-white text-xs font-bold shadow-2xl flex items-center gap-2 transform translate-y-[-100px] opacity-0 transition-all duration-300">
    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
    <span id="toastText">O'zbekcha PowerPoint (.pptx) Fayli Muvaffaqiyatli Yuklab Olindi!</span>
  </div>

  <!-- Yuqori Navigatsiya & Brand Paneli -->
  <header class="flex items-center justify-between pb-3 border-b border-slate-800/80 shrink-0 z-50">
    <div class="flex items-center space-x-3">
      <img src="public/cishya-logo.png" alt="Cishya Logo" class="h-10 w-10 rounded-xl object-contain shadow-lg shadow-sky-500/30 border border-slate-700/60 bg-slate-900/80 p-0.5" />
      <div>
        <h1 class="text-sm font-bold tracking-tight text-white flex items-center gap-2">
          <span>CISHYA IELTS PREP</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">SEED RAUND ($750K)</span>
          <span class="hidden sm:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">VALUATION: $6.0M CAP</span>
        </h1>
        <p class="text-xs text-slate-400">Band 7.5+ IELTS Natijalarini Tezlashtiruvchi Multimodal AI Platformasi</p>
      </div>
    </div>

    <!-- Slayd Nuqtalari -->
    <div class="hidden lg:flex items-center space-x-1" id="progressDots"></div>

    <!-- Harakat Tugmalari & Yuklab Olish -->
    <div class="flex items-center space-x-2">
      <!-- Tilni O'zgartirish (Englishga o'tish) -->
      <a href="investor_presentation.html" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition" title="Switch to English Deck">
        EN
      </a>

      <!-- Direct PPTX Yuklab Olish Tugmasi -->
      <button onclick="downloadUzbekPptx()" class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-sky-500/25 border border-sky-300/40 flex items-center gap-2 transition transform active:scale-95" title="PowerPoint Taqdimotini Yuklab Olish (.pptx)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        <span class="hidden sm:inline">PPTX Yuklab Olish</span>
        <span class="sm:hidden">PPTX</span>
      </button>

      <!-- Print / PDF -->
      <button onclick="window.print()" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition" title="Chop Etish / PDF Saqlash">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
      </button>

      <!-- Butun Ekran (F) -->
      <button onclick="toggleFullScreen()" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition" title="Butun Ekran (F)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>
      </button>

      <!-- Slayd Sanog'i -->
      <div id="slideCounter" class="text-xs font-mono font-bold text-sky-400 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
        Slayd 01 / 16
      </div>

      <!-- Navigatsiya Strelkalari -->
      <button onclick="prevSlide()" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition" title="Oldingi Slayd (Chapga Strelka)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
      </button>
      <button onclick="nextSlide()" class="p-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition border border-sky-400/40" title="Keyingi Slayd (O'ngga Strelka yoki Probel)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>
      </button>
    </div>
  </header>

  <!-- Asosiy Slayd Konteyneri -->
  <main class="flex-1 my-2 flex items-center justify-center overflow-hidden relative">

    <!-- ========================================== -->
    <!-- SLAYD 1: BOSH SAHIFA VA LOGO -->
    <!-- ========================================== -->
    <section class="slide active flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="glass-card p-6 md:p-8 rounded-2xl accent-bar-cyan text-left relative overflow-hidden">
        <div class="flex items-start justify-between">
          <div class="max-w-3xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-4">
              ✨ ASOSIY XULOSA // EXECUTIVE HOOK
            </div>
            <h2 class="text-3xl md:text-5xl font-black text-white leading-tight mb-3 tracking-tight">
              CISHYA IELTS PREP
            </h2>
            <p class="text-base md:text-xl font-bold bg-gradient-to-r from-sky-400 via-indigo-300 to-amber-300 bg-clip-text text-transparent mb-4">
              IELTS Band 7.5+ Natijalarini Tezlashtiruvchi Keyingi Avlod Multimodal Sun'iy Intellekt Platformasi
            </p>
            <p class="text-xs md:text-sm text-slate-300 leading-relaxed mb-6">
              Sekunddan qisqa ovozli AI, akustik intonatsiya tahlili, 3D WebGL imtihonchi avatari va kinofilmlar orqali madaniy immersion ta'limni demokratlashtirish — 4.2M+ global nomzodlar uchun 20 barobar arzon narxda.
            </p>
          </div>
          <img src="public/cishya-logo.png" alt="Logo" class="hidden md:block h-28 w-28 rounded-2xl object-contain bg-slate-900/90 border border-sky-500/30 p-2 shadow-2xl shadow-sky-500/20" />
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold font-mono">
            MAXFIY INVESTITSIYA TAQDIMOTI // SEED RAUND: $750,000 // VALUATION CAP: $6.0M // OKTABR 2026
          </div>
          <button onclick="downloadUzbekPptx()" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-600/30 flex items-center gap-1.5 transition">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            <span>O'zbekcha PPTX Yuklab Olish</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-3">
        <div class="glass-card-alt p-4 rounded-xl accent-bar-cyan">
          <div class="text-2xl md:text-3xl font-black text-sky-400">$9.4 Milliard</div>
          <div class="text-xs font-bold text-white mt-1">Global Test-Prep Bozor Hajmi</div>
          <div class="text-[11px] text-slate-400">14.8% Yillik O'sish (2028-yilgacha)</div>
        </div>
        <div class="glass-card-alt p-4 rounded-xl accent-bar-amber">
          <div class="text-2xl md:text-3xl font-black text-amber-400">4.2M+ Talabalar</div>
          <div class="text-xs font-bold text-white mt-1">Yillik IELTS Topshiruvchilar</div>
          <div class="text-[11px] text-slate-400">Global Migratsiya va Ta'lim Ehtiyoji</div>
        </div>
        <div class="glass-card-alt p-4 rounded-xl accent-bar-emerald">
          <div class="text-2xl md:text-3xl font-black text-emerald-400">17.0x LTV / CAC</div>
          <div class="text-xs font-bold text-white mt-1">Kapital Samaradorligi Yuqori SaaS</div>
          <div class="text-[11px] text-slate-400">$64.80 LTV vs $3.80 CAC</div>
        </div>
        <div class="glass-card-alt p-4 rounded-xl accent-bar-indigo">
          <div class="text-2xl md:text-3xl font-black text-indigo-400">0% Ball Shishirish</div>
          <div class="text-xs font-bold text-white mt-1">IDP & British Council Mezoni</div>
          <div class="text-[11px] text-slate-400">100% Faktik Dalilga Asoslangan</div>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 2: BOZOR MUAMMOSI -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 mb-1">
          BOZOR INQIROZI // ASOSIY TO'SIQLAR
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Nega 73% Global Nomzodlar Band 7.0+ Natijasiga Yeta Olmayapti?</h2>
        <p class="text-xs md:text-sm text-slate-400">Xalqaro universitetlar va grantlarni qo'lga kiritish yo'lidagi uchta asosiy tizimli to'siq.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-rose">
          <div class="text-rose-400 text-xs font-bold font-mono">[01 // NARX TO'SIG'I]</div>
          <h3 class="text-base font-bold text-white my-2">Jonli Repetitorlarning Qimmatligi ($40–$120/soat)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Sertifikatlangan imtihonchilar soatiga juda yuqori haq oladi. Rivojlanayotgan bozorlardagi 85% iqtidorli nomzodlar muntazam 1-ga-1 speaking darslarini moliyaviy jihatdan ko'tara olmaydi.
          </p>
          <div class="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-300 font-semibold">
            3 oylik repetitor xarajati: $2,400+ | Faqat yuqori 15% uchun ochiq
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono">[02 // PSIXOLOGIK TO'SIQ]</div>
          <h3 class="text-base font-bold text-white my-2">Gapirishdagi Qo'rquv va Bloklanish</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Nomzodlar kitoblar orqali passiv o'rganadi. Imtihonchi bilan yuzma-yuz kelganda esa kuchli hayajon sababli pauzalar (>3s), takrorlanishlar va so'z boyligining bloklanishi yuzaga keladi.
          </p>
          <div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-semibold">
            73% nomzodlar gapirish qo'rquvini ball tushishining #1 sababi deb biladi
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-indigo">
          <div class="text-indigo-400 text-xs font-bold font-mono">[03 // SOXTA TEXNOLOGIYA]</div>
          <h3 class="text-base font-bold text-white my-2">Sun'iy Shishirilgan Soxta AI Ballari</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Mavjud oddiy AI ilovalari matn tahliliga asoslanib o'quvchilarga asossiz 'Band 8.0' ballarini beradi. Imtihon kuni esa akustik intonatsiya va fonetik tahlil yo'qligi sababli keskin past ball oladilar.
          </p>
          <div class="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-indigo-300 font-semibold">
            Oddiy AI test vositalarining 89% rasmiy Cambridge auditidan o'ta olmaydi
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">XULOSA: Nomzodlarga chegarasiz, yuqori sifatli imtihon simulyatsiyasi va haqqoniy akustik diagnostika zarur.</span>
        <span class="text-sky-400 font-bold">Qoniqtirilmagan Bozor Talabi: Yiliga 3.6M+ Talaba</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 3: CISHYA YECHIMI -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          YECHIM // MULTIMODAL EKOSISTEMA ARXITEKTURASI
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">24/7 Rejimida Ishlovchi Keng Qamrovli AI Imtihon Zali</h2>
        <p class="text-xs md:text-sm text-slate-400">Cambridge imtihonchisi darajasidagi aniqlikni 20 barobar arzon narxda taqdim etuvchi 4 ustunli tizim.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[01 // ASOSIY DVIGATEL]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Akustik Intonatsiya Dvigateli</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Sub-sekundli audio oqim, Silero VAD pauza monitoringi va ovoz konturi tahlili. Ballarni sun'iy ko'tarmasdan, IDP/British Council mezonlari bo'yicha qat'iy va haqqoniy baholaydi.
          </p>
          <div class="text-[10px] text-sky-400 font-mono bg-sky-500/10 p-1.5 rounded">
            Kechikish &lt;750ms | 0% Ball Shishirish
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[02 // PSIXOLOGIK ISHTIROK]</div>
          <h4 class="text-sm font-bold text-white my-1.5">3D WebGL Imtihonchi Avatari</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Fotorealistik 3D imtihonchi avatari: bosh qimirlatish, faol tinglash va oraliq savollar berish orqali nomzodning imtihon oldi hayajon va qo'rquvini to'liq yo'qotadi.
          </p>
          <div class="text-[10px] text-indigo-400 font-mono bg-indigo-500/10 p-1.5 rounded">
            Three.js 60fps | Jonli Imtihon Pacingi
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[03 // IMMERSION LABORATORIYA]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Cinema Lab & Madaniy Media</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Filmlar, multfilmlar, komediyalar va TED nutqlari orqali tabiiy ingliz tilini o'rganish. Sinxron ikkitilli subtitrlar va 1-bosishda leksik iboralarni xotiraga saqlash.
          </p>
          <div class="text-[10px] text-amber-400 font-mono bg-amber-500/10 p-1.5 rounded">
            Sinxron Subtitrlar | Madaniy Oqim
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[04 // KOGNITIV MASHG'ULOT]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Kognitiv Tezkor Arkada</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Vaqt bosimi ostida so'zlarni tezkor eslash mashqlari, audio-so'z ulagichlar va kollokatsiyalar bo'yicha interaktiv o'yinlar orqali ravon nutq reflekslarini shakllantiradi.
          </p>
          <div class="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 p-1.5 rounded">
            O'yinlashtirilgan Ta'lim | Kunlik Odat
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-emerald-400 font-semibold">Yagona Ma'lumotlar Qatlami:</span>
        <span class="text-slate-200">Har bir simulyatsiya, filmdagi xatcho'p va arkada mashqi talabaning yagona diagnostik modelini boyitadi.</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 4: SPEAKING STUDIO (WITH REAL PLATFORM EXAMINER VISUAL) -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          ASOSIY MAHSULOT // SPEAKING STUDIO
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Cambridge Standartidagi To'liq Imtihon Simulyatori</h2>
        <p class="text-xs md:text-sm text-slate-400">Haqiqiy 3D avatar, sub-sekundli ovoz tahlili va 4 mezon bo'yicha haqqoniy diagnostika.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 my-auto">
        <!-- Left Platform Visual: 3D Examiner Avatar -->
        <div class="md:col-span-5 glass-card p-3 rounded-2xl accent-bar-cyan flex flex-col justify-between">
          <div>
            <div class="relative rounded-xl overflow-hidden border border-sky-500/30 mb-3 shadow-xl">
              <img src="public/assets/examiners.png" alt="3D Examiner Avatar" class="w-full h-48 object-cover object-center" />
              <div class="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[10px] font-mono text-sky-400 font-bold border border-sky-500/40">
                LIVE 3D EXAMINER // WEBGL 60FPS
              </div>
            </div>
            <div class="text-xs font-bold text-white mb-1">Psixologik Ishtirok va Ko'z Kontakti</div>
            <p class="text-[11px] text-slate-300 leading-relaxed">
              Inson imtihonchisining psixologik ishtirokini to'liq modellashtiradi: faol tinglash, bosh qimirlatish va oraliq savollar berish orqali qo'rquvni yo'qotadi.
            </p>
          </div>
          <div class="mt-2 text-[10px] text-sky-400 font-mono bg-sky-500/10 p-2 rounded-lg border border-sky-500/20">
            Kechikish: &lt;700ms | IDP & British Council Protokoli
          </div>
        </div>

        <!-- Right: Forensic Rubric Diagnostics -->
        <div class="md:col-span-7 glass-card p-5 rounded-2xl accent-bar-indigo">
          <div class="text-indigo-400 text-xs font-bold font-mono mb-2">[FOZIK DIAGNOSTIKA] // 4 MEZON VA CAMBRIDGE STANDARTI</div>
          <h3 class="text-base font-bold text-white mb-3">Faktlarga Asoslangan Sud-Ekspertiza Tahlili</h3>
          <ul class="text-xs text-slate-300 space-y-2.5">
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Part 1, 2, 3 Uzluksizligi:</strong> 11-14 daqiqalik to'liq imtihon protokoli va Part 2 dagi 1 daqiqalik tayyorgarlik taymeri.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Ravonlik va Mantiq (FC):</strong> Gapirish tezligi (WPM), pauzalar soni (&lt;0.3s, 0.3-1.0s, &gt;1.0s) va mantiqiy bog'lovchilar.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>So'z Boyligi (LR):</strong> Leksik xilma-xillik (TTR), akademik birikmalar va takrorlangan oddiy so'zlar filtrlari.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Grammatika (GRA):</strong> Murakkab tuzilmalar (inversion, conditionals) soni va xatolar tuzatishlari.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Talaffuz va Intonatsiya (PR):</strong> Xom audio orqali fonema aniqligi va ovoz to'lqinlari o'lchanadi.</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">TEZKOR DIAGNOSTIKA: Har bir mashg'ulotdan so'ng zaif mezonni oshirish uchun eng muhim 3 ta maqsadli mashq darhol taqdim etiladi.</span>
        <span class="text-amber-400 font-bold">Imtihonchi Fikri &lt; 3 Sekundda Tayyor</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 5: CINEMA LAB (WITH REAL MOVIE POSTERS) -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          MEDIA LABORATORIYA // MADANIY IMMERSION
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Zarur Idiomalarni Hordiq Orqali Tabiiy O'zlashtirish</h2>
        <p class="text-xs md:text-sm text-slate-400">Platformadagi Gollivud filmlari, multfilmlar va sinxron ikkitilli subtitrlar bilan ravonlikka erishish.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <!-- Card 1: Oppenheimer -->
        <div class="glass-card p-3.5 rounded-2xl accent-bar-cyan flex flex-col justify-between">
          <div>
            <div class="relative rounded-xl overflow-hidden border border-sky-500/30 mb-2.5">
              <img src="public/assets/cinema/oppenheimer.jpg" alt="Oppenheimer" class="w-full h-32 object-cover object-center" />
              <div class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-slate-950/80 text-[10px] font-bold text-sky-400 border border-sky-500/40 font-mono">
                BAND 8.5 - 9.0
              </div>
            </div>
            <h3 class="text-sm font-bold text-white mb-0.5">Oppenheimer</h3>
            <div class="text-[10px] font-bold text-sky-400 mb-2 font-mono">Science Ethics & Geopolitics</div>
            <div class="bg-slate-950/60 p-2 rounded-lg border border-slate-800 text-[10px] text-slate-300 mb-2">
              <div class="text-sky-300 font-semibold mb-0.5">EN: "Theory can only take you so far..."</div>
              <div class="text-slate-400 italic">UZ: "Nazariya sizni faqat ma'lum chegaragacha olib boradi..."</div>
            </div>
          </div>
          <div class="text-[10px] text-slate-400">
            <strong>Kollokatsiyalar:</strong> Existential peril, Unprecedented scale
          </div>
        </div>

        <!-- Card 2: The King's Speech -->
        <div class="glass-card p-3.5 rounded-2xl accent-bar-amber flex flex-col justify-between">
          <div>
            <div class="relative rounded-xl overflow-hidden border border-amber-500/30 mb-2.5">
              <img src="public/assets/cinema/kings_speech.jpg" alt="The King's Speech" class="w-full h-32 object-cover object-center" />
              <div class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-slate-950/80 text-[10px] font-bold text-amber-400 border border-amber-500/40 font-mono">
                BAND 8.0 - 8.5
              </div>
            </div>
            <h3 class="text-sm font-bold text-white mb-0.5">The King's Speech</h3>
            <div class="text-[10px] font-bold text-amber-400 mb-2 font-mono">Pacing, Pausing & Diaphragm</div>
            <div class="bg-slate-950/60 p-2 rounded-lg border border-slate-800 text-[10px] text-slate-300 mb-2">
              <div class="text-amber-300 font-semibold mb-0.5">EN: "Stand calm and firm and united..."</div>
              <div class="text-slate-400 italic">UZ: "Xotirjam, sobitqadam va jipslashib turing..."</div>
            </div>
          </div>
          <div class="text-[10px] text-slate-400">
            <strong>Kollokatsiyalar:</strong> In this grave hour, Steadfast resolve
          </div>
        </div>

        <!-- Card 3: Dead Poets Society -->
        <div class="glass-card p-3.5 rounded-2xl accent-bar-emerald flex flex-col justify-between">
          <div>
            <div class="relative rounded-xl overflow-hidden border border-emerald-500/30 mb-2.5">
              <img src="public/assets/cinema/dead_poets.jpg" alt="Dead Poets Society" class="w-full h-32 object-cover object-center" />
              <div class="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-slate-950/80 text-[10px] font-bold text-emerald-400 border border-emerald-500/40 font-mono">
                BAND 8.5
              </div>
            </div>
            <h3 class="text-sm font-bold text-white mb-0.5">Dead Poets Society</h3>
            <div class="text-[10px] font-bold text-emerald-400 mb-2 font-mono">Rhetoric & Emotional Appeal</div>
            <div class="bg-slate-950/60 p-2 rounded-lg border border-slate-800 text-[10px] text-slate-300 mb-2">
              <div class="text-emerald-300 font-semibold mb-0.5">EN: "We read and write poetry because..."</div>
              <div class="text-slate-400 italic">UZ: "Biz she'riyatni insoniyatga mansub bo'lganimiz uchun..."</div>
            </div>
          </div>
          <div class="text-[10px] text-slate-400">
            <strong>Kollokatsiyalar:</strong> Noble pursuit, Human race passion
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">CINEMA LAB FLYWHEEL: Filmdagi istalgan ibora 1-bosishda audio konteksti bilan talabaning shaxsiy mashqlar daftariga saqlanadi.</span>
        <span class="text-emerald-400 font-bold">Kunlik Faol Vaqt: 42 Daqiqa</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 6: KOGNITIV ARKADA (WITH GAME ARTWORK) -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 mb-1">
          KOGNITIV MASHQLAR // SINAPTIK ESLASH
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Vaqt Bosimi Ostida Tezkor Leksik Eslash Ko'nikmasi</h2>
        <p class="text-xs md:text-sm text-slate-400">Platformadagi real o'yinlar orqali ikkilanish va to'xtab qolishlarni yo'qotuvchi tezkor mashqlar.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        <!-- Arcade Game 1: Interactive Puzzle & Speed Builder -->
        <div class="glass-card p-3.5 rounded-2xl accent-bar-cyan flex flex-col justify-between">
          <div>
            <div class="relative rounded-xl overflow-hidden border border-sky-500/30 mb-3 shadow-xl">
              <img src="public/assets/arcade/interactive-puzzle.jpg" alt="Interactive Puzzle" class="w-full h-44 object-cover object-center" />
              <div class="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[10px] font-mono text-sky-400 font-bold border border-sky-500/40">
                AUDIO WORD CONNECTOR & SPEED BUILDER
              </div>
            </div>
            <h3 class="text-sm font-bold text-white mb-1.5">Sinaptik Leksik Ulagich & Tezkor Boyitish</h3>
            <p class="text-xs text-slate-300 leading-relaxed mb-3">
              Ovozli fonema parchalarini 10 soniyada C1/C2 so'zlariga bog'lash va oddiy Band 5.0 so'zlarni ('good', 'big') 5 soniyada akademik Band 8.0+ darajaga ('paramount', 'monumental') almashtirish.
            </p>
          </div>
          <div class="text-[10px] text-sky-400 font-mono bg-sky-500/10 p-2 rounded-lg border border-sky-500/20">
            Fonetik Quloq Sozlash | Bosim Ostida Leksik Upgrades
          </div>
        </div>

        <!-- Arcade Game 2: Guess the Liar Mafia -->
        <div class="glass-card p-3.5 rounded-2xl accent-bar-amber flex flex-col justify-between">
          <div>
            <div class="relative rounded-xl overflow-hidden border border-amber-500/30 mb-3 shadow-xl">
              <img src="public/assets/arcade/guess-the-liar-mafia.jpg" alt="Mafia Guess the Liar" class="w-full h-44 object-cover object-center" />
              <div class="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[10px] font-mono text-amber-400 font-bold border border-amber-500/40">
                COLLOCATION MASTERY & TOPIC DEBATE ARENA
              </div>
            </div>
            <h3 class="text-sm font-bold text-white mb-1.5">Mantiqiy Bahs Arenasi & Kollokatsiyalar</h3>
            <p class="text-xs text-slate-300 leading-relaxed mb-3">
              Part 3 mavzularidagi kutilmagan savollarga mantiqiy dalillar keltirish, soxta argumentlarni aniqlash va aralashib ketgan fe'l-ot birikmalarini terish mashqi.
            </p>
          </div>
          <div class="text-[10px] text-amber-400 font-mono bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
            Spontan Mantiqiy Bahs | Tabiiy Leksik Muvofiqlik
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">ESLAB QOLISH METRIKASI: Arkada o'yinlari orqali 30 kunlik so'z eslab qolish darajasi 74% ga yetadi.</span>
        <span class="text-emerald-400 font-bold">O'yinlashtirilgan Eslab Qolish: 74%</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 7: TEXNIK ARXITEKTURA -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-1">
          TIZIM ARXITEKTURASI // TEXNOLOGIK MOAT
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Sub-Sekundli Kam Kechikishli Multimodal AI Quvuri</h2>
        <p class="text-xs md:text-sm text-slate-400">Ovoz oqimi, neyron xulosa va 3D WebGL renderlashni to'liq sinxronlashtiruvchi arxitektura.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[FRONTEND]</div>
          <div class="text-xl my-1 font-black text-white">React 18 + Vite PWA</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Engil va tezkor PWA ilovasi. Web Audio API worklet shovqinni filtrlaydi va audioni keshlaydi. Three.js 60fps avatar.
          </p>
          <div class="text-[10px] text-sky-400 font-mono bg-sky-500/10 p-1.5 rounded">
            Hajm &lt;1.8MB | 60fps WebGL
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[API GATEWAY]</div>
          <div class="text-xl my-1 font-black text-white">Node.js Express</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Asinxron hodisalarga asoslangan shlyuz: xavfsiz multipart audio oqimini qabul qiladi va Gemini 2.0 bilan bog'laydi.
          </p>
          <div class="text-[10px] text-indigo-400 font-mono bg-indigo-500/10 p-1.5 rounded">
            Yuqori Barqarorlik | Zero Lag
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[AKUSTIK WORKER]</div>
          <div class="text-xl my-1 font-black text-white">Python FastAPI Engine</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Faster-whisper vaqt tamg'alari va Silero VAD v5 orqali nutq va sukunat nisbatini aniq o'lchaydi.
          </p>
          <div class="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 p-1.5 rounded">
            ±50ms Aniqlik | Silero VAD v5
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[SINTEZ QATLAMI]</div>
          <div class="text-xl my-1 font-black text-white">Azure Neural SSML</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Maxsus SSML prosodiya sozlamalariga ega neyron ovoz sintezi. Procedural lab harakatlari va ko'z kontakti.
          </p>
          <div class="text-[10px] text-amber-400 font-mono bg-amber-500/10 p-1.5 rounded">
            &lt; 700ms Aylanma | Neural SSML
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">MAXSUS MA'LUMOTLAR HIMOYA QATLAMI: 10,000+ sertifikatlangan imtihon yozuvlari asosida kalibrlangan baholash algoritmi.</span>
        <span class="text-sky-400 font-bold">Aylanma Vaqt: ~680ms</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 8: MAHSULOT YO'L XARITASI (V1 VA V2) -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 mb-1">
          MAHSULOT YO'L XARITASI // V1 VA V2 BOSQICHLARI
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Cishya Platformasining Strategik Rivojlanish Xaritasi</h2>
        <p class="text-xs md:text-sm text-slate-400">V1 (Hozirgi Ishga Tushgan Baza) dan V2 (Cishya Avtonom Sun'iy Intellekti) gacha bo'lgan evolyutsiya.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono mb-2">[V1 // AMALDA BO'LGAN BAZA] -- 2026 Q3-Q4</div>
          <h3 class="text-base font-bold text-white mb-3">V1: Multimodal Imtihon Simulyatori</h3>
          <ul class="text-xs text-slate-300 space-y-2.5">
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>To'liq Cambridge Imtihon Oqimi:</strong> Part 1, 2 va 3 formatidagi real vaqtli sinov va tayyorgarlik taymeri.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>Akustik VAD & Shovqin Filtrlash:</strong> Silero VAD va Faster-Whisper orqali pauza va tezlikni tekshirish.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>3D WebGL Avatar:</strong> Procedural Three.js yordamida jonli imtihonchi ishtirokini his qilish.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>Cinema Lab & Kognitiv Arkada:</strong> Sinxron subtitrlar va leksikani tezkor eslab qolish o'yinlari.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>4 Mezonli Haqqoniy Diagnostika:</strong> FC, LR, GRA, PR bo'yicha nol-inflatsiya baholash tizimi.</span>
            </li>
          </ul>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono mb-2">[V2 // KEYINGI BOSQICH] -- 2027 Q1-Q3</div>
          <h3 class="text-base font-bold text-white mb-3">V2: Cishya AI O'z-o'zini Rivojlantiruvchi Intellekti</h3>
          <ul class="text-xs text-slate-300 space-y-2.5">
            <li class="flex items-start gap-2">
              <span class="text-amber-400 font-bold">&gt;</span>
              <span><strong>O'zini Audit Qiluvchi Meta-Intellekt:</strong> Cishya AI o'zining baholash aniqligini har bir tekshiruvda avtonom tahlil qiladi va xatolarini o'zi to'g'rilaydi.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-400 font-bold">&gt;</span>
              <span><strong>Avtonom Talaba Egizagi (Learner Twin):</strong> Har bir talabaning individual talaffuz apparati va sintaktik kamchiliklarining raqamli modelini yaratadi.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-400 font-bold">&gt;</span>
              <span><strong>Adaptiv Imtihonchi Strategiyasi:</strong> Talabaning javobiga qarab real vaqtda keyingi savol qiyinligini moslashtiradi (Band 5.5 dan 8.5 gacha).</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-400 font-bold">&gt;</span>
              <span><strong>Mahalliy O'zbek Urg'usi Korreksiyasi:</strong> O'zbek tiliga xos talaffuz va intonatsiya xatolarini (L1 interferensiya) avtonom aniqlaydi va tuzatadi.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-400 font-bold">&gt;</span>
              <span><strong>Uzoq Muddatli Dinamik Bilim Grafigi:</strong> Talabaning 6 oylik barcha darslari xotirasini saqlab, imtihon natijasini 94% aniqlikda bashorat qiladi.</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">STRATEGIK EVOLYUTSIYA: Statik test tizimidan talabaning xususiyatlarini to'liq o'rganuvchi kognitiv sherik sari.</span>
        <span class="text-amber-400 font-bold">V1 Ishga Tushgan | V2 R&D Bosqichida</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 9: CISHYA V2 AI INTELLECT CHUQUR TAHLILI -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/10 text-violet-400 border border-violet-500/30 mb-1">
          AVTONOM INTELLEKT // CISHYA AI META-KOGNITSIYASI
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Cishya V2 AI: O'z-o'zini Tahlil Qiluvchi Kognitiv Neyrotizim</h2>
        <p class="text-xs md:text-sm text-slate-400">Cishya AI shunchaki savol beruvchi bot emas — u o'z qarorlarini audit qiluvchi va o'z intellektini rivojlantiruvchi tizimdir.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[01 // META-KOGNITSIYA]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Meta-Kognitiv Audit</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Cishya AI har bir baholash jarayonida o'z qarorlarini 10,000+ rasmiy Cambridge audiolari bilan solishtiradi va noaniqlik bo'lsa mustaqil qayta tekshiradi.
          </p>
          <div class="text-[10px] text-sky-400 font-mono bg-sky-500/10 p-1.5 rounded">
            O'z-o'zini To'g'rilash | 0% Xato
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[02 // RAQAMLI EGIZAK]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Avtonom Talaba Egizagi</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Har bir talabaning nafas olish ritmi, leksik bo'shliqlari, pauza intervallari va talaffuz xatolarini yagona nevron modelga jamlaydi.
          </p>
          <div class="text-[10px] text-amber-400 font-mono bg-amber-500/10 p-1.5 rounded">
            To'liq Shaxsiylashtirish
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[03 // ADAPTIV AVATAR]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Adaptiv Imtihonchi</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Talabaning javobiga qarab real vaqtda savollar murakkabligini o'zgartiradi va Band 6 darajasidan Band 8 darajasiga ko'tarilishga undaydi.
          </p>
          <div class="text-[10px] text-indigo-400 font-mono bg-indigo-500/10 p-1.5 rounded">
            Moslashuvchan Savollar
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-violet">
          <div class="text-purple-400 text-[10px] font-bold font-mono">[04 // KOGNITIV XOTIRA]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Prediktiv Bilim Grafigi</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Talabaning 6 oylik barcha mashg'ulotlari, filmlarda saqlagan so'zlari va arkadadagi reflekslarini yagona kognitiv bilim grafigiga bog'laydi.
          </p>
          <div class="text-[10px] text-purple-400 font-mono bg-purple-500/10 p-1.5 rounded">
            6 Oylik Neyron Xotira
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">CISHYA AI HIMOYA QALQONI: Har bir qo'shimcha 100 soatlik mashg'ulot orqali model o'z intellektini o'zi kuchaytiradi.</span>
        <span class="text-purple-400 font-bold">Avtonom O'rganish Quvvati</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 10: TALABANING MUOFFAQIYAT YO'LI (WITH JOURNEY BANNER) -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          TA'LIM YO'LI // BAND O'SISH TSIKLI
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Talaba Qanday Qilib Band 5.5 dan Band 8.0 Natijasiga Chiqadi?</h2>
        <p class="text-xs md:text-sm text-slate-400">Platformaning vizual yo'l xaritasi va 5 bosqichli progressiv o'sish tsikli.</p>
      </div>

      <!-- Real Platform Journey Visual Banner -->
      <div class="relative rounded-2xl overflow-hidden border border-sky-500/30 shadow-2xl mb-2">
        <img src="public/assets/ielts-journey-bg.png" alt="IELTS Journey" class="w-full h-24 object-cover object-center" />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/80 flex items-center justify-between px-6">
          <span class="text-xs font-mono font-bold text-sky-400 bg-slate-950/90 px-3 py-1 rounded-lg border border-sky-500/30">DIAGNOSTIKADAN G'ALABAGACHA</span>
          <span class="text-xs font-mono font-bold text-amber-400 bg-slate-950/90 px-3 py-1 rounded-lg border border-amber-500/30">O'RTACHA +1.5 BAND (42 KUN)</span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-5 gap-2.5 my-auto">
        <div class="glass-card p-3 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono mb-1">01-QADAM</div>
          <h4 class="text-xs font-bold text-white mb-1.5">Boshlang'ich Skan</h4>
          <p class="text-[10px] text-slate-300 leading-relaxed">
            14 daqiqalik simulyatsiya. 4 ta mezon bo'yicha aniq kamchiliklarni ko'rsatadi.
          </p>
        </div>

        <div class="glass-card p-3 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-xs font-bold font-mono mb-1">02-QADAM &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-1.5">Maqsadli Mashq</h4>
          <p class="text-[10px] text-slate-300 leading-relaxed">
            Kunlik arkada orqali grammatik tuzoqlar va to'xtalishlar yo'qotiladi.
          </p>
        </div>

        <div class="glass-card p-3 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono mb-1">03-QADAM &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-1.5">Media Immersion</h4>
          <p class="text-[10px] text-slate-300 leading-relaxed">
            Filmlar orqali tabiiy nutq sur'ati o'zlashtiriladi. Subtitrlar C1/C2 iboralarini muhrlaydi.
          </p>
        </div>

        <div class="glass-card p-3 rounded-xl accent-bar-rose">
          <div class="text-rose-400 text-xs font-bold font-mono mb-1">04-QADAM &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-1.5">Rubrika Ko'tarish</h4>
          <p class="text-[10px] text-slate-300 leading-relaxed">
            Targeted feedback oddiy jumlalarni murakkab inversiyalar va iboralar bilan almashtiradi.
          </p>
        </div>

        <div class="glass-card p-3 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-xs font-bold font-mono mb-1">05-QADAM &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-1.5">Imtihon Tayyor</h4>
          <p class="text-[10px] text-slate-300 leading-relaxed">
            5 ta ketma-ket sinovda barqaror Band 7.5-8.0 natijasi bilan imtihonga qo'rqmasdan kirish.
          </p>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">FAKTIK NATIJA: 42 kunlik muntazam shug'ullanish natijasida o'rtacha ball o'sishi +1.5 bandni tashkil etadi.</span>
        <span class="text-emerald-400 font-bold">91.4% Muvaffaqiyat Darajasi</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 11: UMUMIY BOZOR IMKONIYATI -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          BOZOR IMKONIYATI // TAM, SAM, SOM
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Xalqaro Mobillik Bilan Kuchaytirilgan Katta Bozor</h2>
        <p class="text-xs md:text-sm text-slate-400">Ingliz tili sertifikati xalqaro oliygohlar, kasbiy litsenziyalar va viza olish uchun majburiy shartdir.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono">[TAM // GLOBAL TEST-PREP]</div>
          <div class="text-3xl font-black text-sky-400 my-2">$9.4 Milliard</div>
          <h3 class="text-base font-bold text-white mb-2">Umumiy Bozor Hajmi (TAM)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            2028-yilgacha bo'lgan xalqaro standartlashtirilgan ingliz tili imtihonlariga tayyorgarlik sarf-xarajati. Yiliga 14.8% tezlikda o'smoqda.
          </p>
          <div class="text-[11px] text-sky-300 font-semibold bg-sky-500/10 p-2 rounded">
            14.8% Yillik O'sish | 4.2M+ Nomzodlar
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono">[SAM // IELTS SARFI]</div>
          <div class="text-3xl font-black text-amber-400 my-2">$2.1 Milliard</div>
          <h3 class="text-base font-bold text-white mb-2">Xizmat Ko'rsatish Bozor (SAM)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            O'zbekiston, Markaziy Osiyo, Hindiston va Yaqin Sharqda har yili IELTS tayyorgarligi uchun sarflanadigan mablag'.
          </p>
          <div class="text-[11px] text-amber-300 font-semibold bg-amber-500/10 p-2 rounded">
            Majburiy Talab | Yuqori To'lov Qobiliyati
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-emerald">
          <div class="text-emerald-400 text-xs font-bold font-mono">[SOM // 3 YILLIK REJA]</div>
          <div class="text-3xl font-black text-emerald-400 my-2">$38.0 Million</div>
          <h3 class="text-base font-bold text-white mb-2">Egallanadigan Bozor (SOM)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            3-yilga kelib Markaziy Osiyo va MENA mintaqasida 250,000 faol obunachini qamrab olish orqali maqsadli bozorning 1.8% ulushiga ega bo'lish.
          </p>
          <div class="text-[11px] text-emerald-300 font-semibold bg-emerald-500/10 p-2 rounded">
            250k To'lovchi Foydalanuvchi | Yuqori Marja
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">BOZOR KENGAYISHI: Platforma arxitekturasi hech qanday yangi model o'qitishisiz TOEFL, PTE va Duolingo testlariga kengayadi.</span>
        <span class="text-sky-400 font-bold">Chegarasiz Masshtablash</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 12: BIZNES MODEL VA MONETIZATSIYA -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 mb-1">
          DAROMAD ARXITEKTURASI // MONETIZATSIYA
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Diversifikatsiyalangan B2C SaaS va B2B Korporativ Model</h2>
        <p class="text-xs md:text-sm text-slate-400">Yuqori konversiyali bepul voronka va uzoq muddatli ta'lim muassasalari shartnomalari.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[VORONKA]</div>
          <div class="text-xl font-black text-white my-1">Bepul Tarif</div>
          <div class="text-base font-bold text-sky-400 mb-2">$0 / oy</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Haftasiga 1 ta to'liq sinov imtihoni, asosiy ravonlik diagnostikasi, cheklangan arkada o'yinlari va film treylerlari.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[ASOSIY B2C]</div>
          <div class="text-xl font-black text-white my-1">Pro Oylik</div>
          <div class="text-base font-bold text-amber-400 mb-2">$14.99 / oy</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Chegarasiz AI sinov imtihonlari, to'liq akustik intonatsiya tahlili, cheksiz Cinema Lab filmlari va ustuvor server o'rni.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[OLDINDAN TO'LOV]</div>
          <div class="text-xl font-black text-white my-1">Pro 6-Oylik</div>
          <div class="text-base font-bold text-indigo-400 mb-2">$59.99 / 6oy</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Imtihonni topshirish kafolati, 1-ga-1 inson imtihonchi auditi va 60 kunlik shaxsiy ta'lim xaritasi. 52% talaba shuni tanlaydi.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[INSTITUTSIONAL]</div>
          <div class="text-xl font-black text-white my-1">Campus B2B</div>
          <div class="text-base font-bold text-emerald-400 mb-2">$12 / o'quvchi</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            O'quv markazlari va maktablar uchun litsenziya. O'qituvchilar paneli, guruh tahlillari va xususiy brending.
          </p>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">MARJA PROFILI: Toza raqamli SaaS arxitekturasi barcha to'lovli mijozlar bo'yicha 86.4% yalpi foyda marjasini ta'minlaydi.</span>
        <span class="text-emerald-400 font-bold">Yalpi Marja: 86.4%</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 13: BIRLIK IQTISODIYOTI -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          MOLIYAVIY SAMARADORLIK // SAAS METRIKALARI
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Jahon Darajasidagi Kapital Samaradorligi va Tez Qoplash</h2>
        <p class="text-xs md:text-sm text-slate-400">Optimallashtirilgan AI quvurlari 86% yalpi foyda va mijozni jalb qilish xarajatini 1.4 oyda qoplashni ta'minlaydi.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[VIRAL VORONKA]</div>
          <div class="text-2xl font-black text-sky-400 my-1">$3.80</div>
          <div class="text-xs font-bold text-white mb-2">Mijoz Jalb Qilish (CAC)</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Organik talaba tavsiyalari va hamkor xorijda o'qitish agentliklari orqali juda past xarajat.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[KATTA LTV]</div>
          <div class="text-2xl font-black text-emerald-400 my-1">$64.80</div>
          <div class="text-xs font-bold text-white mb-2">Mijoz Hayotiy Qiymati (LTV)</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            O'rtacha 4.3 oylik intensiv o'rganish davri va qayta topshirish sug'urtasi hisobiga yuqori daromad.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[SAMARADORLIK]</div>
          <div class="text-2xl font-black text-amber-400 my-1">17.0x</div>
          <div class="text-xs font-bold text-white mb-2">LTV / CAC Nisbati</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Venchur kapitalidagi 3.0x standartidan qariyb 6 barobar yuqori bo'lib, yuqori rentabellikni ko'rsatadi.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[TEZKOR QOPLASH]</div>
          <div class="text-2xl font-black text-indigo-400 my-1">1.4 Oy</div>
          <div class="text-xs font-bold text-white mb-2">CAC Qoplash Davri</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            To'lovchi obunachi birinchi to'lovidayoq o'zini jalb qilish xarajatlarini to'liq qoplaydi.
          </p>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">AI SERVERNINNG SAMARADORLIGI: Gemini 2.0 Flash + Faster-Whisper har bir 15 daqiqalik imtihon uchun atigi $0.042 sarflaydi.</span>
        <span class="text-emerald-400 font-bold">Oylik COGS: $1.26 / talaba</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 14: 3 YILLIK MOLIYAVIY MODEL -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          MOLIYAVIY MODEL // 3 YILLIK PROGNOZ
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">3-Yilga Borib $18.4M ARR va 36.5% Sof Foyda Marjasi</h2>
        <p class="text-xs md:text-sm text-slate-400">Haqiqiy talaba konversiyalari va xalqaro agentliklar tarmog'iga tayangan ehtiyotkor moliyaviy hisob-kitoblar.</p>
      </div>

      <div class="glass-card p-4 rounded-2xl accent-bar-amber my-auto overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-slate-700 text-slate-400 font-mono text-[11px]">
              <th class="pb-2">MOLIYAVIY KO'RSATKICH</th>
              <th class="pb-2 text-right">1-YIL (2027)</th>
              <th class="pb-2 text-right">2-YIL (2028)</th>
              <th class="pb-2 text-right text-amber-400 font-bold">3-YIL (2029)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 font-mono">
            <tr>
              <td class="py-2 font-bold text-white font-sans">Faol Ro'yxatdan O'tgan Talabalar</td>
              <td class="py-2 text-right text-slate-300">45,000</td>
              <td class="py-2 text-right text-slate-300">180,000</td>
              <td class="py-2 text-right font-bold text-sky-400">550,000</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white font-sans">To'lovchi Obunachilar (B2C & B2B)</td>
              <td class="py-2 text-right text-slate-300">8,500</td>
              <td class="py-2 text-right text-slate-300">42,000</td>
              <td class="py-2 text-right font-bold text-emerald-400">145,000</td>
            </tr>
            <tr class="bg-sky-500/5">
              <td class="py-2 font-bold text-white font-sans">Yillik Takroriy Daromad (ARR)</td>
              <td class="py-2 text-right font-bold text-white">$1,180,000</td>
              <td class="py-2 text-right font-bold text-white">$5,450,000</td>
              <td class="py-2 text-right font-black text-amber-400 text-sm">$18,400,000</td>
            </tr>
            <tr>
              <td class="py-2 text-slate-400 font-sans">Sotilgan Mahsulot Tannarxi (Server & AI)</td>
              <td class="py-2 text-right text-slate-400">($175,000)</td>
              <td class="py-2 text-right text-slate-400">($780,000)</td>
              <td class="py-2 text-right text-slate-400">($2,480,000)</td>
            </tr>
            <tr class="bg-emerald-500/5">
              <td class="py-2 font-bold text-emerald-400 font-sans">Yalpi Foyda (86.5% Marja)</td>
              <td class="py-2 text-right font-bold text-emerald-400">$1,005,000</td>
              <td class="py-2 text-right font-bold text-emerald-400">$4,670,000</td>
              <td class="py-2 text-right font-black text-emerald-400 text-sm">$15,920,000</td>
            </tr>
            <tr>
              <td class="py-2 text-slate-400 font-sans">Operatsion Xarajatlar (R&D, Savdo, G&A)</td>
              <td class="py-2 text-right text-slate-400">($850,000)</td>
              <td class="py-2 text-right text-slate-400">($2,800,000)</td>
              <td class="py-2 text-right text-slate-400">($7,200,000)</td>
            </tr>
            <tr class="bg-amber-500/10">
              <td class="py-2 font-black text-white font-sans">EBITDA / Sof Foyda</td>
              <td class="py-2 text-right font-bold text-emerald-400">$155,000</td>
              <td class="py-2 text-right font-bold text-emerald-400">$1,870,000</td>
              <td class="py-2 text-right font-black text-amber-400 text-sm">$6,720,000</td>
            </tr>
            <tr>
              <td class="py-1.5 text-slate-400 font-sans">Sof Operatsion Marja %</td>
              <td class="py-1.5 text-right text-slate-300">13.1%</td>
              <td class="py-1.5 text-right text-slate-300">34.3%</td>
              <td class="py-1.5 text-right font-bold text-amber-400">36.5%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">NAQD PUL BREAK-EVEN: 1-yilning 11-oyidayoq to'liq o'zini qoplash va ijobiy naqd pul oqimiga chiqish rejalashtirilgan.</span>
        <span class="text-emerald-400 font-bold">O'zini To'liq Qoplaydigan SaaS</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 15: RAQOBAT MUHITI VA USTUNLIKLAR -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-1">
          RAQOBAT MUHITI // HIMOYALANGAN USTUNLIK
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Nega Cishya Mavjud Yechimlardan yaqqol Ustun?</h2>
        <p class="text-xs md:text-sm text-slate-400">Funksional aniqlik, iqtisodiy qulaylik va ta'lim samaradorligi bo'yicha ekotizim qiyosi.</p>
      </div>

      <div class="glass-card p-4 rounded-2xl accent-bar-indigo my-auto overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-slate-700 text-slate-400 font-mono text-[11px]">
              <th class="pb-2">XUSUSIYAT VA IMKONIYAT</th>
              <th class="pb-2 text-center text-sky-400 font-bold">CISHYA IELTS</th>
              <th class="pb-2 text-center text-slate-400">JONLI REPETITOR</th>
              <th class="pb-2 text-center text-slate-400">DUOLINGO</th>
              <th class="pb-2 text-center text-slate-400">ODDIY AI BOT</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr>
              <td class="py-2 font-bold text-white">Soatlik Ekvivalent Narx</td>
              <td class="py-2 text-center font-bold text-emerald-400">&lt;$0.50 / soat</td>
              <td class="py-2 text-center text-rose-400">$60–$120 / soat</td>
              <td class="py-2 text-center text-amber-400">$12 / oy</td>
              <td class="py-2 text-center text-amber-400">$20 / oy</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">24/7 Darhol Mashg'ulot</td>
              <td class="py-2 text-center font-bold text-emerald-400">Ha (Cheksiz)</td>
              <td class="py-2 text-center text-rose-400">Faqat Jadval Asosida</td>
              <td class="py-2 text-center text-emerald-400">Ha</td>
              <td class="py-2 text-center text-emerald-400">Ha</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Akustik PR va Intonatsiya</td>
              <td class="py-2 text-center font-bold text-emerald-400">Haqiqiy Audio VAD</td>
              <td class="py-2 text-center text-amber-400">Subyektiv Fikr</td>
              <td class="py-2 text-center text-rose-400">Oddiy Eshitish</td>
              <td class="py-2 text-center text-rose-400">Yo'q (Faqat Matn)</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Haqqoniy Ball (Nol Shishirish)</td>
              <td class="py-2 text-center font-bold text-emerald-400">Qat'iy IDP Rubrikasi</td>
              <td class="py-2 text-center text-emerald-400">Haqqoniy</td>
              <td class="py-2 text-center text-rose-400">Mavjud Emas</td>
              <td class="py-2 text-center text-rose-400">Katta Shishirilgan</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">3D WebGL Imtihonchi Avatari</td>
              <td class="py-2 text-center font-bold text-emerald-400">Interaktiv WebGL</td>
              <td class="py-2 text-center text-emerald-400">Jonli Video</td>
              <td class="py-2 text-center text-rose-400">2D Rasmlar</td>
              <td class="py-2 text-center text-rose-400">Oddiy Chatbox</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Cinema Immersion Media Lab</td>
              <td class="py-2 text-center font-bold text-emerald-400">Sinxron Subtitrlar</td>
              <td class="py-2 text-center text-rose-400">Yo'q</td>
              <td class="py-2 text-center text-rose-400">Yo'q</td>
              <td class="py-2 text-center text-rose-400">Yo'q</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Tezkor Kognitiv Arkada</td>
              <td class="py-2 text-center font-bold text-emerald-400">4 xil O'yin</td>
              <td class="py-2 text-center text-rose-400">Yo'q</td>
              <td class="py-2 text-center text-emerald-400">Faqat Oddiy Test</td>
              <td class="py-2 text-center text-rose-400">Yo'q</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">RAQOBAT HIMOYA DEVORI: Talabaning tarixiy audio tahlili va individual zaiflik modeli kuchli almashtirish to'sig'ini yaratadi.</span>
        <span class="text-indigo-400 font-bold">Ko'chirib Bo'lmas Ko'p Ustunli Ekosistema</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLAYD 16: INVESTITSIYA TAKLIFI -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          INVESTITSIYA TAKLIFI // SEED RAUND
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">$6.0M Baholash Bilan $750,000 Seed Investitsiya Jalb Qilish</h2>
        <p class="text-xs md:text-sm text-slate-400">18 oylik mahsulotni rivojlantirish, Markaziy Osiyo va MENA bozorini egallash hamda B2B shartnomalarni kengaytirish.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono">[CORE AI R&D]</div>
          <div class="text-2xl font-black text-sky-400 my-1">45% ($337,500)</div>
          <h3 class="text-sm font-bold text-white mb-2">Sun'iy Intellekt va R&D</h3>
          <ul class="text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <li>&gt; WebRTC tezkor ovoz uzatish infratuzilmasini kengaytirish</li>
            <li>&gt; 10,000+ imtihon yozuvlari asosida akustik modelni mukammallashtirish</li>
            <li>&gt; Mavjud Capacitor ilovasi bilan birga iOS versiyani chiqarish</li>
            <li>&gt; B2B ta'lim markazlari uchun avtonom tahliliy panelni qurish</li>
          </ul>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono">[TALABA JALB QILISH]</div>
          <div class="text-2xl font-black text-amber-400 my-1">35% ($262,500)</div>
          <h3 class="text-sm font-bold text-white mb-2">Marketing va Mintaqaviy GTM</h3>
          <ul class="text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <li>&gt; O'zbekiston, Qozog'iston va Ozarbayjondagi agentliklar elchilik tarmog'i</li>
            <li>&gt; Universitetlarda bepul diagnostika sinov kunlari o'tkazish</li>
            <li>&gt; Instagram va TikTok uchun Cinema Lab video parchalar flywheeli</li>
            <li>&gt; Talabalar uchun virusli tavsiya dasturi ($5 bonus)</li>
          </ul>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-emerald">
          <div class="text-emerald-400 text-xs font-bold font-mono">[INSTITUTSIONAL O'SISH]</div>
          <div class="text-2xl font-black text-emerald-400 my-1">20% ($150,000)</div>
          <h3 class="text-sm font-bold text-white mb-2">B2B Operatsiyalar va Audit</h3>
          <ul class="text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <li>&gt; Baholash aniqligi uchun rasmiy imtihonchilar kengashi bilan audit</li>
            <li>&gt; Xususiy maktablar va til markazlariga korporativ savdo quvuri</li>
            <li>&gt; Xalqaro IP patentlar, mualliflik huquqlari va ma'lumotlar xavfsizligi</li>
            <li>&gt; Operatsion rezervlar va aylanma mablag'</li>
          </ul>
        </div>
      </div>

      <div class="glass-card-alt p-4 rounded-xl border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <img src="public/cishya-logo.png" alt="Logo" class="h-10 w-10 rounded-lg object-contain bg-slate-900 border border-amber-500/30 p-1" />
          <div>
            <div class="text-amber-400 text-xs font-bold font-mono">GLOBAL TA'LIM VA IMTIHON TIZIMINI BIRGALIKDA O'ZGARTIRAMIZ</div>
            <div class="text-xs text-white font-medium mt-0.5">
              Investitsiya Tuzilmasi: $750,000 Preferred Equity (12.5%) yoki $1,000,000 SAFE ($6.0M Valuation Cap)
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="downloadUzbekPptx()" class="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition shadow-md shadow-sky-600/30 flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            <span>O'zbekcha PPTX Yuklab Olish</span>
          </button>
        </div>
      </div>
    </section>

  </main>

  <!-- Quyi Navigatsiya & Qaynoq Tugmalar -->
  <footer class="pt-2 border-t border-slate-800/80 shrink-0 flex items-center justify-between text-xs text-slate-400">
    <div class="flex items-center space-x-2">
      <span class="font-mono text-[11px] text-slate-500">TUGMALAR:</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">← / →</span>
      <span class="text-slate-500 text-[11px]">Slayd</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">Space</span>
      <span class="text-slate-500 text-[11px]">Oldinga</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">D</span>
      <span class="text-slate-500 text-[11px]">Yuklab Olish</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">F</span>
      <span class="text-slate-500 text-[11px]">Butun Ekran</span>
    </div>

    <div class="text-[11px] text-slate-400 flex items-center gap-2">
      <span>Jonli Platforma: <strong class="text-sky-400">http://localhost:5173</strong></span>
      <span class="text-slate-600">|</span>
      <span>Aloqa: <strong class="text-white">founders@cishya.com</strong></span>
    </div>
  </footer>

  <!-- Ichiga joylashtirilgan Offline PPTX Binary -->
  <script>
    const MASTER_PPTX_BASE64 = "{pptx_base64}";

    function downloadUzbekPptx() {{
      try {{
        const binaryString = window.atob(MASTER_PPTX_BASE64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {{
          bytes[i] = binaryString.charCodeAt(i);
        }}
        const blob = new Blob([bytes], {{
          type: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        }});

        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = "Cishya_IELTS_Prep_Investor_Master_Deck_UZ.pptx";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast("O'zbekcha PowerPoint (.pptx) fayli yuklab olindi!");
      }} catch (err) {{
        console.error("Blob yuklashda xatolik, to'g'ridan-to'g'ri havola ishlatilmoqda", err);
        window.location.href = "Cishya_IELTS_Prep_Investor_Master_Deck_UZ.pptx";
      }}
    }}

    function showToast(msg) {{
      const toast = document.getElementById("toast");
      const toastText = document.getElementById("toastText");
      toastText.textContent = msg;
      toast.classList.remove("translate-y-[-100px]", "opacity-0");
      toast.classList.add("translate-y-0", "opacity-100");
      setTimeout(() => {{
        toast.classList.remove("translate-y-0", "opacity-100");
        toast.classList.add("translate-y-[-100px]", "opacity-0");
      }}, 3200);
    }}

    function toggleFullScreen() {{
      if (!document.fullscreenElement) {{
        document.documentElement.requestFullscreen().catch(err => console.log(err));
      }} else {{
        if (document.exitFullscreen) {{
          document.exitFullscreen();
        }}
      }}
    }}

    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    const totalSlides = slides.length;
    const counterEl = document.getElementById('slideCounter');
    const dotsContainer = document.getElementById('progressDots');

    slides.forEach((_, idx) => {{
      const dot = document.createElement('button');
      dot.className = `h-1.5 rounded-full transition-all duration-200 ${{idx === 0 ? 'w-6 bg-sky-400' : 'w-2 bg-slate-700 hover:bg-slate-600'}}`;
      dot.title = `${{idx + 1}}-slaydga o'tish`;
      dot.onclick = () => goToSlide(idx);
      dotsContainer.appendChild(dot);
    }});

    function updateSlide() {{
      slides.forEach((slide, idx) => {{
        slide.classList.toggle('active', idx === currentSlide);
      }});
      const slideNum = String(currentSlide + 1).padStart(2, '0');
      const totalNum = String(totalSlides).padStart(2, '0');
      counterEl.textContent = `Slayd ${{slideNum}} / ${{totalNum}}`;

      Array.from(dotsContainer.children).forEach((dot, idx) => {{
        if (idx === currentSlide) {{
          dot.className = 'h-1.5 w-6 rounded-full bg-sky-400 transition-all duration-200';
        }} else {{
          dot.className = 'h-1.5 w-2 rounded-full bg-slate-700 hover:bg-slate-600 transition-all duration-200';
        }}
      }});
    }}

    function nextSlide() {{
      if (currentSlide < totalSlides - 1) {{
        currentSlide++;
        updateSlide();
      }}
    }}

    function prevSlide() {{
      if (currentSlide > 0) {{
        currentSlide--;
        updateSlide();
      }}
    }}

    function goToSlide(idx) {{
      if (idx >= 0 && idx < totalSlides) {{
        currentSlide = idx;
        updateSlide();
      }}
    }}

    window.addEventListener('keydown', (e) => {{
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {{
        e.preventDefault();
        nextSlide();
      }} else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {{
        e.preventDefault();
        prevSlide();
      }} else if (e.key === 'Home') {{
        e.preventDefault();
        goToSlide(0);
      }} else if (e.key === 'End') {{
        e.preventDefault();
        goToSlide(totalSlides - 1);
      }} else if (e.key.toLowerCase() === 'd') {{
        e.preventDefault();
        downloadUzbekPptx();
      }} else if (e.key.toLowerCase() === 'f') {{
        e.preventDefault();
        toggleFullScreen();
      }}
    }});
  </script>
</body>
</html>'''

    out_workspace_uz = r"c:\Users\cishy\Documents\cishya IELTS prep\investor_presentation_uz.html"
    out_artifact_uz = r"C:\Users\cishy\.gemini\antigravity\brain\88c86dc3-2af8-41c1-a86b-4e58939440e2\investor_presentation_uz.html"

    with open(out_workspace_uz, "w", encoding="utf-8") as f:
        f.write(html_content)
    with open(out_artifact_uz, "w", encoding="utf-8") as f:
        f.write(html_content)

    print(f"Uzbek HTML presentation with visuals built successfully:\n1. {out_workspace_uz}\n2. {out_artifact_uz}")

if __name__ == "__main__":
    generate_uzbek_html()
