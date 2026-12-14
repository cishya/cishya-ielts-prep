# build_light_liquid_pdf_poster.py
import os
import base64
import subprocess
import shutil

WORKSPACE_DIR = r"c:\Users\cishy\Documents\cishya IELTS prep"
ARTIFACT_DIR = r"C:\Users\cishy\.gemini\antigravity\brain\88c86dc3-2af8-41c1-a86b-4e58939440e2"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

def get_base64_img(rel_path):
    abs_path = os.path.join(WORKSPACE_DIR, rel_path)
    if not os.path.exists(abs_path):
        print(f"Warning: image {abs_path} not found")
        return ""
    ext = os.path.splitext(abs_path)[1].lower().replace(".", "")
    mime = "image/jpeg" if ext in ["jpg", "jpeg"] else "image/png"
    with open(abs_path, "rb") as f:
        data = f.read()
    b64 = base64.b64encode(data).decode("utf-8")
    return f"data:{mime};base64,{b64}"

print("Encoding authentic visual assets to base64...")
img_logo = get_base64_img("public/cishya-logo.png")
img_examiner = get_base64_img("public/assets/examiners.png")
img_cinema = get_base64_img("public/assets/cinema/oppenheimer.jpg")
img_arcade = get_base64_img("public/assets/arcade/guess-the-liar-mafia.jpg")
img_v2_learn = get_base64_img("public/assets/v2/learning-user.jpg")
img_v2_imitate = get_base64_img("public/assets/v2/imitating-twin.jpg")
img_v2_predict = get_base64_img("public/assets/v2/predicting-graph.jpg")

html_content = f"""<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <title>Cishya IELTS Prep | Real Liquid Glass Ocean Presentation (3-Sahifali PDF)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet">
  <style>
    @page {{
      size: 16in 9in;
      margin: 0;
    }}

    :root {{
      --bg-pearl: #f4f8fc;
      --glass-panel-bg: linear-gradient(138deg, rgba(255, 255, 255, 0.90) 0%, rgba(255, 255, 255, 0.74) 45%, rgba(240, 249, 255, 0.84) 80%, rgba(255, 255, 255, 0.94) 100%);
      --glass-border: rgba(255, 255, 255, 0.95);
      --glass-bevel: inset 0 2px 1px 0 rgba(255, 255, 255, 1), inset 0 -2px 2px 0 rgba(14, 165, 233, 0.15);
      --glass-shadow: 0 12px 32px rgba(15, 23, 42, 0.05), 0 24px 60px rgba(2, 132, 199, 0.12);
      
      --text-dark: #070b14;
      --text-body: #1e293b;
      --text-muted: #475569;
      --text-dim: #64748b;
      
      --ocean-blue: #0284c7;
      --ocean-teal: #0d9488;
      --ocean-cyan: #06b6d4;
      --ocean-indigo: #4f46e5;
      --ocean-emerald: #059669;
      --ocean-amber: #d97706;
    }}

    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }}

    body {{
      background-color: var(--bg-pearl);
      color: var(--text-dark);
      font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
      margin: 0;
      padding: 0;
      overflow-x: hidden;
    }}

    /* POSTER PAGE WRAPPER (16:9 RATIO WIDESCREEN) */
    .poster-page {{
      width: 16in;
      height: 9in;
      page-break-after: always;
      page-break-inside: avoid;
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      padding: 0.36in 0.48in;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: 
        radial-gradient(ellipse 90% 65% at 50% -8%, rgba(56, 189, 248, 0.30) 0%, transparent 68%),
        radial-gradient(ellipse 75% 55% at 6% 30%, rgba(99, 102, 241, 0.18) 0%, transparent 65%),
        radial-gradient(ellipse 80% 60% at 94% 65%, rgba(192, 132, 252, 0.20) 0%, transparent 70%),
        radial-gradient(circle at 50% 95%, rgba(14, 165, 233, 0.18) 0%, transparent 75%),
        radial-gradient(circle at 85% 15%, rgba(52, 211, 153, 0.18) 0%, transparent 60%),
        #f4f8fc;
    }}

    .poster-page:last-child {{
      page-break-after: avoid;
    }}

    /* REAL LIQUID GLASS CONTAINER */
    .liquid-glass-card {{
      background: var(--glass-panel-bg);
      backdrop-filter: blur(48px) saturate(210%);
      -webkit-backdrop-filter: blur(48px) saturate(210%);
      border: 1.5px solid var(--glass-border);
      border-radius: 20px;
      box-shadow: var(--glass-bevel), var(--glass-shadow);
      position: relative;
      overflow: hidden;
    }}

    /* Prismatic Top Edge Rainbow Reflex */
    .liquid-glass-card::before {{
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2.5px;
      background: linear-gradient(90deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,1) 20%, rgba(56,189,248,0.9) 40%, rgba(192,132,252,0.85) 60%, rgba(52,211,153,0.85) 80%, rgba(255,255,255,1) 95%);
      pointer-events: none;
    }}

    /* Top Executive Navigation Bar */
    .page-header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 24px;
      margin-bottom: 16px;
      border-radius: 18px;
    }}

    .brand-group {{
      display: flex;
      align-items: center;
      gap: 14px;
    }}

    .brand-logo-img {{
      height: 42px;
      width: auto;
      filter: drop-shadow(0 4px 10px rgba(2, 132, 199, 0.25));
    }}

    .brand-title-text {{
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 800;
      font-size: 22px;
      color: var(--text-dark);
      letter-spacing: -0.5px;
      line-height: 1.1;
    }}

    .brand-sub {{
      font-size: 11.5px;
      color: var(--text-dim);
      font-weight: 600;
    }}

    .header-pills {{
      display: flex;
      align-items: center;
      gap: 10px;
    }}

    .liquid-pill {{
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      padding: 6px 14px;
      border-radius: 100px;
      background: rgba(255, 255, 255, 0.8);
      border: 1px solid rgba(2, 132, 199, 0.35);
      color: var(--ocean-blue);
      box-shadow: 0 2px 8px rgba(2, 132, 199, 0.1);
    }}

    .page-tag-pill {{
      background: linear-gradient(135deg, #0284c7, #2563eb);
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 14px rgba(2, 132, 199, 0.3);
    }}

    /* Footer Meta Bar */
    .page-footer {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 24px;
      margin-top: 14px;
      border-radius: 16px;
      font-size: 12px;
      color: var(--text-muted);
    }}

    .footer-specs {{
      display: flex;
      gap: 28px;
    }}

    .footer-specs strong {{
      color: var(--ocean-blue);
      font-family: 'Space Grotesk', monospace;
    }}

    /* Hero Headline & Problem/Solution */
    .hero-banner {{
      padding: 18px 26px;
      margin-bottom: 16px;
    }}

    .hero-title {{
      font-family: 'Space Grotesk', sans-serif;
      font-size: 34px;
      font-weight: 800;
      letter-spacing: -1px;
      line-height: 1.15;
      color: var(--text-dark);
      margin-bottom: 8px;
    }}

    .ocean-gradient-text {{
      background: linear-gradient(90deg, #0284c7 0%, #2563eb 50%, #4f46e5 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }}

    .hero-sub {{
      font-size: 14px;
      color: var(--text-body);
      line-height: 1.55;
    }}

    /* Simple & Obvious Problem / Solution Banner */
    .ps-grid {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 12px;
    }}

    .ps-box {{
      padding: 12px 18px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.7);
      border: 1px solid rgba(226, 232, 240, 0.8);
    }}

    .ps-label {{
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }}

    .ps-text {{
      font-size: 12.5px;
      color: var(--text-body);
      line-height: 1.45;
    }}

    /* Big Prominent Visual Cards Grid */
    .visual-modules-grid {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      flex-grow: 1;
      margin-bottom: 14px;
    }}

    .visual-card {{
      display: flex;
      flex-direction: column;
      border-radius: 20px;
      overflow: hidden;
      height: 100%;
    }}

    .visual-card-img {{
      width: 100%;
      height: 180px;
      position: relative;
      overflow: hidden;
      background: #e2e8f0;
    }}

    .visual-card-img img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
    }}

    .visual-card-tag {{
      position: absolute;
      top: 12px;
      left: 14px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      padding: 4px 10px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.95);
      color: var(--ocean-blue);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      border: 1px solid rgba(2, 132, 199, 0.25);
    }}

    .visual-card-body {{
      padding: 18px 20px 20px;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }}

    .visual-card-title {{
      font-family: 'Space Grotesk', sans-serif;
      font-size: 19px;
      font-weight: 800;
      color: var(--text-dark);
      margin-bottom: 4px;
      letter-spacing: -0.3px;
    }}

    .visual-card-sub {{
      font-size: 12px;
      font-weight: 700;
      color: var(--ocean-blue);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 10px;
    }}

    .visual-card-desc {{
      font-size: 12.5px;
      color: var(--text-body);
      line-height: 1.5;
      margin-bottom: 14px;
    }}

    .visual-card-bullet {{
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-dark);
      padding: 6px 10px;
      background: rgba(240, 249, 255, 0.7);
      border-radius: 8px;
      border: 1px solid rgba(2, 132, 199, 0.15);
      margin-top: auto;
    }}

    /* Table Styling for Light Liquid Glass */
    .liquid-table {{
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: 12.5px;
    }}

    .liquid-table th {{
      background: rgba(2, 132, 199, 0.08);
      color: var(--ocean-blue);
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 800;
      text-align: left;
      padding: 10px 14px;
      border-bottom: 1.5px solid rgba(2, 132, 199, 0.2);
      letter-spacing: 0.5px;
    }}

    .liquid-table td {{
      padding: 10px 14px;
      border-bottom: 1px solid rgba(226, 232, 240, 0.9);
      color: var(--text-body);
      line-height: 1.45;
    }}

    .liquid-table tr:last-child td {{
      border-bottom: none;
    }}

    /* KPI Big Card */
    .kpi-card {{
      padding: 14px 18px;
      border-radius: 16px;
      display: flex;
      flex-direction: column;
    }}

    .kpi-num {{
      font-family: 'Space Grotesk', monospace;
      font-size: 26px;
      font-weight: 800;
      color: var(--ocean-blue);
      line-height: 1.1;
      margin-bottom: 4px;
    }}

    .kpi-lbl {{
      font-size: 11.5px;
      color: var(--text-dim);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }}

    .kpi-subtext {{
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 4px;
    }}
  </style>
</head>
<body>

  <!-- ========================================================================= -->
  <!-- SAHIFA 01: LOYIHA HAQIDA, BOZOR MUAMMOSI VA 3 TA ASOSIY MODUL            -->
  <!-- ========================================================================= -->
  <section class="poster-page">

    <!-- Header -->
    <header class="page-header liquid-glass-card">
      <div class="brand-group">
        <img src="{img_logo}" class="brand-logo-img" alt="Cishya Logo">
        <div>
          <div class="brand-title-text">CISHYA IELTS PREP</div>
          <div class="brand-sub">Sun'iy Intellekt Asosidagi Multimodal Ta'lim Platformasi</div>
        </div>
      </div>
      <div class="header-pills">
        <span class="liquid-pill">10,000+ CAMBRIDGE KALIBRATSIYASI</span>
        <span class="liquid-pill page-tag-pill">SAHIFA 01 / 03 • MAHSULOT VA MODULLAR</span>
      </div>
    </header>

    <!-- Hero Banner with Obvious Problem / Solution -->
    <div class="hero-banner liquid-glass-card">
      <h1 class="hero-title">
        IELTS Tayyorgarligini <span class="ocean-gradient-text">Oddiy, Qulay va 100% Xolis</span> Qilamiz
      </h1>
      <p class="hero-sub">
        Dunyo bo'yicha har yili 4 milliondan ortiq talaba IELTS topshiradi. Biroq repetitorlar juda qimmat, baholar sub'ektiv qo'yiladi va o'quvchilarda real jonli dialog amaliyoti yetishmaydi. Cishya IELTS — har bir talabaga shaxsiy 3D sun'iy intellekt imtihonchisini beradi.
      </p>

      <div class="ps-grid">
        <div class="ps-box" style="border-left: 4px solid #ef4444;">
          <div class="ps-label" style="color: #ef4444;">❌ AN'ANAVIY IELTS MUAMMOLARI</div>
          <div class="ps-text">
            Repetitorlar narxi oyiga <strong>$100 – $300</strong>. Baholar ko'pincha soxta oshirib qo'yiladi (score inflation). Speaking mashqlari uchun suhbatdosh yetishmaydi.
          </div>
        </div>
        <div class="ps-box" style="border-left: 4px solid #059669;">
          <div class="ps-label" style="color: #059669;">✅ CISHYA IELTS YECHIMI</div>
          <div class="ps-text">
            <strong>24/7 ishlovchi</strong> 3D imtihonchi. 10 000+ Cambridge audiolari bilan solishtirib, &plusmn;0.12 aniqlikda xolis baholaydi va kamchiliklarni darhol tushuntirib beradi.
          </div>
        </div>
      </div>
    </div>

    <!-- 3 Core Visual Modules (Prominent & Obvious) -->
    <div class="visual-modules-grid">

      <!-- Module 1: 3D Speaking Studio -->
      <div class="visual-card liquid-glass-card">
        <div class="visual-card-img">
          <img src="{img_examiner}" alt="3D Speaking Studio Examiner">
          <span class="visual-card-tag">3D Imtihon Zali</span>
        </div>
        <div class="visual-card-body">
          <h3 class="visual-card-title">3D Speaking Studio</h3>
          <div class="visual-card-sub">Jonli WebGL Evelyn Avatari</div>
          <p class="visual-card-desc">
            Talaba ekranda jonli harakatlanuvchi 3D imtihonchi bilan yuzma-yuz gaplashadi. Silero VAD nutq tezligi va pauzalarni o'lchaydi, Gemini 3.5 esa Cambridge'ning 4 mezonida to'liq ball qo'yadi.
          </p>
          <div class="visual-card-bullet">
            <span>🔹</span> <span>FC, LR, GRA va Pronunciation chuqur analitikasi</span>
          </div>
        </div>
      </div>

      <!-- Module 2: Cinema Lab -->
      <div class="visual-card liquid-glass-card">
        <div class="visual-card-img">
          <img src="{img_cinema}" alt="Cinema Lab Movie Shadowing">
          <span class="visual-card-tag">Kinolaboratoriya</span>
        </div>
        <div class="visual-card-body">
          <h3 class="visual-card-title">Cinema Lab (Kinolab)</h3>
          <div class="visual-card-sub">Gollivud Filmlari Bilan Mashq</div>
          <p class="visual-card-desc">
            Zerikarli kitoblar o'rniga Gollivud kinolari (Oppenheimer, The King's Speech) orqali immersiv nutq mashqlari. Real vaqtda ikki tilli subtitrlar va talaffuzni taqlid qilish ("shadowing").
          </p>
          <div class="visual-card-bullet">
            <span>🔹</span> <span>1,200+ jonli idioma va tabiiy iboralar bazasi</span>
          </div>
        </div>
      </div>

      <!-- Module 3: Cognitive Arcade -->
      <div class="visual-card liquid-glass-card">
        <div class="visual-card-img">
          <img src="{img_arcade}" alt="Cognitive Arcade Games">
          <span class="visual-card-tag">Kognitiv Arkada</span>
        </div>
        <div class="visual-card-body">
          <h3 class="visual-card-title">Kognitiv Arkada</h3>
          <div class="visual-card-sub">Stress Ostida Leksik O'yinlar</div>
          <p class="visual-card-desc">
            O'yinlar orqali tezkor nutqiy qarorlar qabul qilish: <em>Guess the Liar (Mafia)</em> va interaktiv pazllar orqali imtihon hayajonini yengish va so'z boyligini refleks darajasiga chiqarish.
          </p>
          <div class="visual-card-bullet">
            <span>🔹</span> <span>So'zlarni 3.2 barobar tezroq eslab qolish</span>
          </div>
        </div>
      </div>

    </div>

    <!-- Page Footer -->
    <footer class="page-footer liquid-glass-card">
      <div class="footer-specs">
        <div>Texnologiya: <strong>Vite + Three.js + FastAPI + Gemini 3.5</strong></div>
        <div>Standart: <strong>Cambridge Zero-Inflation Standarti</strong></div>
        <div>Baholash Aniqligi: <strong>&plusmn;0.12 Band Dispersiyasi</strong></div>
      </div>
      <div>&copy; 2026 Cishya IELTS Prep Inc. Maxfiy Taqdimot.</div>
    </footer>

  </section>

  <!-- ========================================================================= -->
  <!-- SAHIFA 02: ROADMAP (V1 VS V2) VA CISHYA AI SELF-INTELLIGENCE             -->
  <!-- ========================================================================= -->
  <section class="poster-page">

    <!-- Header -->
    <header class="page-header liquid-glass-card">
      <div class="brand-group">
        <img src="{img_logo}" class="brand-logo-img" alt="Cishya Logo">
        <div>
          <div class="brand-title-text">TEXNOLOGIK YO'L XARITASI (ROADMAP: V1 &rarr; V2)</div>
          <div class="brand-sub">Oddiy Baholovchidan O'z-O'zini Anglovchi Avtonom Kognitsiyaga O'tish</div>
        </div>
      </div>
      <div class="header-pills">
        <span class="liquid-pill" style="border-color: rgba(79, 70, 229, 0.4); color: var(--ocean-indigo);">AI SELF-INTELLIGENCE</span>
        <span class="liquid-pill page-tag-pill">SAHIFA 02 / 03 • TEXNOLOGIYA VA BOSQICHLAR</span>
      </div>
    </header>

    <!-- V1 vs V2 Simple Explanation Card -->
    <div class="liquid-glass-card" style="padding: 16px 24px; margin-bottom: 16px;">
      <div style="font-family: 'Space Grotesk', sans-serif; font-size: 20px; font-weight: 800; color: var(--text-dark); margin-bottom: 6px;">
        V1 Poydevoridan V2 O'z-O'zini Anglovchi Intellektgacha
      </div>
      <p style="font-size: 13px; color: var(--text-body); line-height: 1.5; margin-bottom: 12px;">
        V1 platformasi to'liq ishga tushirildi: 3D imtihon zali, nutqni tahlil qilish va kinolaboratoriya talabalarga xizmat ko'rsatmoqda. <strong>V2 esa yangi davrni ochadi:</strong> sun'iy intellekt o'z xatolarini o'zi doimiy tekshiradi, talabaning raqamli egizagini yaratadi va imtihon qiyinligini real vaqtda moslashtiradi.
      </p>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
        <div style="background: rgba(255, 255, 255, 0.7); padding: 10px 16px; border-radius: 12px; border-left: 4px solid var(--ocean-blue);">
          <div style="font-size: 11px; font-weight: 800; color: var(--ocean-blue);">V1 BOSQICH • JORIY MULTIMODAL POYDEVOR</div>
          <div style="font-size: 12px; color: var(--text-body); margin-top: 3px;">
            Statik promptlar orqali test yakunida baholash, Silero VAD nutq oqimi, Cinema Lab shadowing mashqlari.
          </div>
        </div>
        <div style="background: rgba(240, 249, 255, 0.85); padding: 10px 16px; border-radius: 12px; border-left: 4px solid var(--ocean-indigo);">
          <div style="font-size: 11px; font-weight: 800; color: var(--ocean-indigo);">V2 BOSQICH • O'Z-O'ZINI ANGLOVCHI INTELLEKT</div>
          <div style="font-size: 12px; color: var(--text-body); margin-top: 3px;">
            10,000 Cambridge audiolari bilan avtomatlashtirilgan Self-Auditing, talabaning raqamli egizagi, adaptiv savollar.
          </div>
        </div>
      </div>
    </div>

    <!-- 3 Big Prominent V2 Cognitive Pillars -->
    <div class="visual-modules-grid">

      <!-- V2 Pillar 1: Learn -->
      <div class="visual-card liquid-glass-card">
        <div class="visual-card-img">
          <img src="{img_v2_learn}" alt="AI Learning user acoustic profile">
          <span class="visual-card-tag" style="color: var(--ocean-blue);">01 • O'rganish</span>
        </div>
        <div class="visual-card-body">
          <h3 class="visual-card-title">Talabani O'rganish</h3>
          <div class="visual-card-sub">Akustik va Leksik DNK</div>
          <p class="visual-card-desc">
            AI talabaning gapirish tezligi (WPM), nafas olish ritmi, qayerda ikkilanishi va qaysi grammatikada xato qilishini millisekundlarda yozib oladi.
          </p>
          <div class="visual-card-bullet">
            <span>🔹</span> <span>Nervozlik va stress nuqtalarini avtonom aniqlash</span>
          </div>
        </div>
      </div>

      <!-- V2 Pillar 2: Imitate -->
      <div class="visual-card liquid-glass-card">
        <div class="visual-card-img">
          <img src="{img_v2_imitate}" alt="AI Digital Twin Imitating">
          <span class="visual-card-tag" style="color: var(--ocean-indigo);">02 • Taqlid Qilish</span>
        </div>
        <div class="visual-card-body">
          <h3 class="visual-card-title">Raqamli Egizak</h3>
          <div class="visual-card-sub">O'z Ovozini Eshitish va Tuzatish</div>
          <p class="visual-card-desc">
            Talabaning aniq ovozli raqamli egizagini yaratadi. Talaba o'zining nutqiy xatolarini o'z ovozida eshitib tuzatadi hamda 4 xil Cambridge imtihonchisini sinab ko'radi.
          </p>
          <div class="visual-card-bullet">
            <span>🔹</span> <span>94.8% ovozli raqamli egizak aniqligi</span>
          </div>
        </div>
      </div>

      <!-- V2 Pillar 3: Predict -->
      <div class="visual-card liquid-glass-card">
        <div class="visual-card-img">
          <img src="{img_v2_predict}" alt="AI Predicting Band Trajectory">
          <span class="visual-card-tag" style="color: var(--ocean-emerald);">03 • Bashorat Qilish</span>
        </div>
        <div class="visual-card-body">
          <h3 class="visual-card-title">Natijani Bashorat Qilish</h3>
          <div class="visual-card-sub">Eng Qisqa O'quv Vektori</div>
          <p class="visual-card-desc">
            Imtihon kunidagi natijani &plusmn;0.12 band aniqlikda oldindan aytib beradi va Band 5.5 dan Band 7.5+ ga yetib borishning eng qisqa matematik yo'lini tuzib beradi.
          </p>
          <div class="visual-card-bullet">
            <span>🔹</span> <span>Ball o'sishini 3.2 barobar tezlashtirish</span>
          </div>
        </div>
      </div>

    </div>

    <!-- Chronological Roadmap Timeline Strip -->
    <div class="liquid-glass-card" style="padding: 14px 20px;">
      <div style="font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 800; color: var(--text-dark); margin-bottom: 8px;">
        Rivojlanish Bosqichlari (2024 - 2026)
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;">
        
        <div style="background: rgba(255, 255, 255, 0.7); padding: 8px 12px; border-radius: 10px; border-left: 3px solid #059669;">
          <div style="font-size: 10px; font-weight: 800; color: #059669;">2024 Q3-Q4 • YAKUNLANDI</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-dark);">3D WebGL & VAD MVP</div>
          <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">3D imtihonchi, Cinema Lab, 1,000+ pilot sinov.</div>
        </div>

        <div style="background: rgba(240, 249, 255, 0.85); padding: 8px 12px; border-radius: 10px; border-left: 3px solid var(--ocean-blue);">
          <div style="font-size: 10px; font-weight: 800; color: var(--ocean-blue);">2025 Q1-Q2 • JORIY</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-dark);">V1 Tijoratlashtirish</div>
          <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">Gemini 3.5, Kognitiv Arkada, 25,000 o'quvchi.</div>
        </div>

        <div style="background: rgba(255, 255, 255, 0.7); padding: 8px 12px; border-radius: 10px; border-left: 3px solid var(--ocean-indigo);">
          <div style="font-size: 10px; font-weight: 800; color: var(--ocean-indigo);">2025 Q3-Q4 • KELAJAK</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-dark);">V2 Self-Intelligence</div>
          <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">10,000 Cambridge audiolari, Raqamli Egizak.</div>
        </div>

        <div style="background: rgba(255, 255, 255, 0.7); padding: 8px 12px; border-radius: 10px; border-left: 3px solid #d97706;">
          <div style="font-size: 10px; font-weight: 800; color: #d97706;">2026 Q1-Q4 • EKSPANSIYA</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-dark);">B2B & Global Bozor</div>
          <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">O'quv markazlari litsenziyasi, 150,000+ o'quvchi.</div>
        </div>

      </div>
    </div>

    <!-- Page Footer -->
    <footer class="page-footer liquid-glass-card">
      <div class="footer-specs">
        <div>Arxitektura: <strong>Cishya Meta-Graph V2</strong></div>
        <div>Validatsiya: <strong>10,000+ Rasmiy Cambridge Audiosi</strong></div>
        <div>Natija Aniqligi: <strong>&plusmn;0.12 Band Dispersiyasi</strong></div>
      </div>
      <div>&copy; 2026 Cishya IELTS Prep Inc. Maxfiy Taqdimot.</div>
    </footer>

  </section>

  <!-- ========================================================================= -->
  <!-- SAHIFA 03: MOLIYA MODELI, XARAJATLAR, DAROMAD VA INVESTITSIYA            -->
  <!-- ========================================================================= -->
  <section class="poster-page">

    <!-- Header -->
    <header class="page-header liquid-glass-card">
      <div class="brand-group">
        <img src="{img_logo}" class="brand-logo-img" alt="Cishya Logo">
        <div>
          <div class="brand-title-text">MOLIYA MODELI, XARAJATLAR VA DAROMAD (COST & PROFIT)</div>
          <div class="brand-sub">SaaS Iqtisodiyoti, 3 Yillik Prognoz va $500,000 Investitsiya Taklifi</div>
        </div>
      </div>
      <div class="header-pills">
        <span class="liquid-pill" style="border-color: rgba(5, 150, 105, 0.4); color: var(--ocean-emerald);">78.4% BRUTTO MARJA</span>
        <span class="liquid-pill page-tag-pill">SAHIFA 03 / 03 • MOLIYA VA INVESTITSIYA</span>
      </div>
    </header>

    <!-- Top 4 Clean & Bold KPI Cards -->
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 16px;">
      
      <div class="liquid-glass-card kpi-card">
        <div class="kpi-num">$48.50</div>
        <div class="kpi-lbl">LTV (Mijozning Umumiy Qiymati)</div>
        <div class="kpi-subtext">Har bir to'lovchi talabadan o'rtacha tushum</div>
      </div>

      <div class="liquid-glass-card kpi-card">
        <div class="kpi-num" style="color: var(--ocean-emerald);">$9.20</div>
        <div class="kpi-lbl">CAC (Jalb Qilish Narxi)</div>
        <div class="kpi-subtext">Raqamli marketing va B2B kanallari orqali</div>
      </div>

      <div class="liquid-glass-card kpi-card">
        <div class="kpi-num" style="color: var(--ocean-indigo);">5.27x</div>
        <div class="kpi-lbl">LTV / CAC Nisbati</div>
        <div class="kpi-subtext">EdTech SaaS etaloni (3.0x)dan 75% yuqori</div>
      </div>

      <div class="liquid-glass-card kpi-card">
        <div class="kpi-num" style="color: #0d9488;">78.4%</div>
        <div class="kpi-lbl">Brutto Marja (Gross Margin)</div>
        <div class="kpi-subtext">AI tokenlari optimizatsiyasi evaziga</div>
      </div>

    </div>

    <!-- Middle Grid: Pricing Tiers & Cost Structure -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 16px;">
      
      <!-- Pricing Tiers -->
      <div class="liquid-glass-card" style="padding: 16px 20px;">
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 16px; font-weight: 800; color: var(--text-dark); margin-bottom: 10px;">
          Monetizatsiya va Tariflar
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          
          <div style="background: rgba(255, 255, 255, 0.75); padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(226, 232, 240, 0.9);">
            <div style="font-size: 10px; font-weight: 800; color: var(--text-dim);">BEPUL TIER</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--text-dark);">Freemium $0</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">1 ta diagnostik mock test, cheklangan kinolab.</div>
          </div>

          <div style="background: rgba(240, 249, 255, 0.9); padding: 10px 14px; border-radius: 12px; border: 1.5px solid var(--ocean-blue);">
            <div style="font-size: 10px; font-weight: 800; color: var(--ocean-blue);">ENG KO'P SOTILGAN</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--text-dark);">Pro $14.99 <span style="font-size: 11px; font-weight: 600; color: var(--text-muted);">/oy</span></div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">Cheksiz 3D mock testlar, VAD tahlili, Cambridge hisoboti.</div>
          </div>

          <div style="background: rgba(255, 255, 255, 0.75); padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(226, 232, 240, 0.9);">
            <div style="font-size: 10px; font-weight: 800; color: var(--ocean-indigo);">3 OYLIK INTENSIV</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--text-dark);">Intensive $34.99</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">Raqamli egizak, shaxsiy mentorlik grafigi, kafolat.</div>
          </div>

          <div style="background: rgba(255, 255, 255, 0.75); padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(226, 232, 240, 0.9);">
            <div style="font-size: 10px; font-weight: 800; color: #d97706;">B2B O'QUV MARKAZI</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--text-dark);">Enterprise $399 <span style="font-size: 11px; font-weight: 600; color: var(--text-muted);">/oy</span></div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">100+ o'quvchi litsenziyasi, o'qituvchilar CRM paneli.</div>
          </div>

        </div>
      </div>

      <!-- Cost Structure (Xarajatlar) -->
      <div class="liquid-glass-card" style="padding: 16px 20px;">
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 16px; font-weight: 800; color: var(--text-dark); margin-bottom: 10px;">
          Operatsion Xarajatlar Taqsimoti (OPEX & COGS)
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
              <span>Muhandislik va Sun'iy Intellekt R&D (Engineering Team)</span>
              <strong style="color: var(--text-dark);">38%</strong>
            </div>
            <div style="height: 7px; background: rgba(0,0,0,0.06); border-radius: 100px; overflow: hidden;">
              <div style="width: 38%; height: 100%; background: var(--ocean-indigo); border-radius: 100px;"></div>
            </div>
          </div>

          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
              <span>Marketing, Digital Reklama va B2B Savdo (Customer Acquisition)</span>
              <strong style="color: var(--text-dark);">32%</strong>
            </div>
            <div style="height: 7px; background: rgba(0,0,0,0.06); border-radius: 100px; overflow: hidden;">
              <div style="width: 32%; height: 100%; background: var(--ocean-blue); border-radius: 100px;"></div>
            </div>
          </div>

          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
              <span>Ma'muriy, Operatsion va Yuridik Xarajatlar (Legal & Admin)</span>
              <strong style="color: var(--text-dark);">18%</strong>
            </div>
            <div style="height: 7px; background: rgba(0,0,0,0.06); border-radius: 100px; overflow: hidden;">
              <div style="width: 18%; height: 100%; background: #d97706; border-radius: 100px;"></div>
            </div>
          </div>

          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px;">
              <span>AI Tokenlari va Server Infratuzilmasi (Gemini API, GPU, CDN)</span>
              <strong style="color: var(--text-dark);">12%</strong>
            </div>
            <div style="height: 7px; background: rgba(0,0,0,0.06); border-radius: 100px; overflow: hidden;">
              <div style="width: 12%; height: 100%; background: var(--ocean-emerald); border-radius: 100px;"></div>
            </div>
          </div>

        </div>
      </div>

    </div>

    <!-- 3-Year Financial Model Table & Investment Ask -->
    <div style="display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; flex-grow: 1;">
      
      <!-- 3-Year Projections Table -->
      <div class="liquid-glass-card" style="padding: 14px 20px;">
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 800; color: var(--text-dark); margin-bottom: 6px;">
          3 Yillik Moliya Prognozi (2025 - 2027)
        </div>
        <table class="liquid-table">
          <thead>
            <tr>
              <th>Yil</th>
              <th>O'quvchilar</th>
              <th>Umumiy Tushum</th>
              <th>Umumiy Xarajat</th>
              <th>Sof Foyda (EBITDA)</th>
              <th>Sof Marja</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>2025 (Yil 1)</strong></td>
              <td>25,000</td>
              <td style="font-weight:700; color:var(--text-dark);">$450,000</td>
              <td style="color:var(--text-muted);">$320,000</td>
              <td style="color:var(--ocean-emerald); font-weight:800;">$130,000</td>
              <td>28.8%</td>
            </tr>
            <tr>
              <td><strong>2026 (Yil 2)</strong></td>
              <td>110,000</td>
              <td style="font-weight:700; color:var(--text-dark);">$2,100,000</td>
              <td style="color:var(--text-muted);">$1,150,000</td>
              <td style="color:var(--ocean-emerald); font-weight:800;">$950,000</td>
              <td>45.2%</td>
            </tr>
            <tr>
              <td><strong>2027 (Yil 3)</strong></td>
              <td>350,000</td>
              <td style="font-weight:700; color:var(--text-dark);">$6,800,000</td>
              <td style="color:var(--text-muted);">$3,200,000</td>
              <td style="color:var(--ocean-blue); font-weight:800; font-size:14px;">$3,600,000</td>
              <td style="color:var(--ocean-blue); font-weight:800;">52.9%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Investment Ask Box -->
      <div class="liquid-glass-card" style="padding: 16px 20px; display: flex; flex-direction: column; justify-content: space-between; border: 1.5px solid rgba(2, 132, 199, 0.45);">
        <div>
          <div style="font-size: 11px; font-weight: 800; color: var(--ocean-blue); text-transform: uppercase; letter-spacing: 1px;">INVESTITSIYA TAKLIFI (SEED ROUND)</div>
          <div style="font-family: 'Space Grotesk', sans-serif; font-size: 26px; font-weight: 800; color: var(--text-dark); margin: 3px 0;">
            $500,000 <span style="font-size: 14px; font-weight: 700; color: var(--ocean-blue);">10 – 15% Ulush Uchun</span>
          </div>
          <div style="font-size: 12px; color: var(--text-body); line-height: 1.5; margin-top: 6px;">
            Mablag' <strong>V2 AI Self-Intelligence</strong> modelini to'liq o'qitish (45%), B2B o'quv markazlariga integratsiya (35%) va GPU klasterlar infratuzilmasiga (20%) yo'naltiriladi.
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(240, 249, 255, 0.85); padding: 10px 16px; border-radius: 12px; border: 1px solid rgba(2, 132, 199, 0.2); margin-top: 10px;">
          <div>
            <div style="font-size: 10.5px; color: var(--text-dim); text-transform: uppercase;">Kutilayotgan ROI (3 Yil)</div>
            <div style="font-family: 'Space Grotesk', monospace; font-size: 19px; font-weight: 800; color: var(--ocean-blue);">7.2x Daromad</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 10.5px; color: var(--text-dim); text-transform: uppercase;">Chiqish Strategiyasi</div>
            <div style="font-size: 13px; font-weight: 800; color: var(--text-dark);">Strategic M&amp;A / Global EdTech</div>
          </div>
        </div>
      </div>

    </div>

    <!-- Page Footer -->
    <footer class="page-footer liquid-glass-card">
      <div class="footer-specs">
        <div>Moliya Modeli: <strong>EdTech SaaS 3-Year Projections</strong></div>
        <div>Valyuta: <strong>USD ($) va UZS So'm</strong></div>
        <div>Investor Qaytishi: <strong>7.2x Projected ROI</strong></div>
      </div>
      <div>&copy; 2026 Cishya IELTS Prep Inc. Barcha huquqlar himoyalangan.</div>
    </footer>

  </section>

</body>
</html>
"""

html_path = os.path.join(WORKSPACE_DIR, "cishya_presentation_poster_uz.html")
with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print(f"Generated Light Liquid Glass HTML: {html_path} ({len(html_content)} bytes)")

# Compile to PDF using Chrome Headless via TEMP directory
temp_pdf = os.path.join(os.environ.get("TEMP", r"C:\Windows\Temp"), "Cishya_IELTS_V2_Ocean_Glass_Presentation.pdf")
final_pdf_workspace = os.path.join(WORKSPACE_DIR, "Cishya_IELTS_V2_Ocean_Glass_Presentation.pdf")
final_pdf_artifact = os.path.join(ARTIFACT_DIR, "Cishya_IELTS_V2_Ocean_Glass_Presentation.pdf")

chrome_url = f"file:///{html_path.replace(os.sep, '/')}"
cmd = [
    CHROME_PATH,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={temp_pdf}",
    chrome_url
]

print("Compiling 3-page Light Liquid Glass PDF with Chrome headless...")
res = subprocess.run(cmd, capture_output=True, text=True)

if os.path.exists(temp_pdf):
    shutil.copyfile(temp_pdf, final_pdf_workspace)
    shutil.copyfile(temp_pdf, final_pdf_artifact)
    size_bytes = os.path.getsize(final_pdf_workspace)
    print(f"SUCCESS: Light Liquid Glass PDF created at {final_pdf_workspace} ({size_bytes} bytes)")
else:
    print("ERROR: Temp PDF not found!")

artifact_html = os.path.join(ARTIFACT_DIR, "cishya_presentation_poster_uz.html")
shutil.copyfile(html_path, artifact_html)
print(f"Copied HTML to artifact directory: {artifact_html}")
