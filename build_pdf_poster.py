# build_pdf_poster.py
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
img_cinema_opp = get_base64_img("public/assets/cinema/oppenheimer.jpg")
img_cinema_king = get_base64_img("public/assets/cinema/kings_speech.jpg")
img_arcade_puzzle = get_base64_img("public/assets/arcade/interactive-puzzle.jpg")
img_arcade_mafia = get_base64_img("public/assets/arcade/guess-the-liar-mafia.jpg")
img_journey = get_base64_img("public/assets/ielts-journey-bg.png")
img_v2_learn = get_base64_img("public/assets/v2/learning-user.jpg")
img_v2_imitate = get_base64_img("public/assets/v2/imitating-twin.jpg")
img_v2_predict = get_base64_img("public/assets/v2/predicting-graph.jpg")

html_content = f"""<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <title>Cishya IELTS Prep | 3-Sahifali Rasmiy Investor Posteri (PDF)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    @page {{
      size: 16in 9in;
      margin: 0;
    }}

    :root {{
      --ocean-deep: #05101e;
      --ocean-sapphire: #081a32;
      --ocean-teal: #0c6278;
      --ocean-cyan: #2de0d4;
      --ocean-foam: #e0fbf9;
      --glass-bg: rgba(8, 26, 50, 0.68);
      --glass-border: rgba(45, 224, 212, 0.28);
      --glass-border-bright: rgba(45, 224, 212, 0.85);
      --text-white: #f8fafc;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --emerald: #10b981;
      --amber: #f59e0b;
      --indigo: #6366f1;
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
      background-color: var(--ocean-deep);
      color: var(--text-white);
      font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
      overflow-x: hidden;
      margin: 0;
      padding: 0;
    }}

    /* POSTER PAGE CONTAINER (EXACT 16:9 RATIO) */
    .poster-page {{
      width: 16in;
      height: 9in;
      page-break-after: always;
      page-break-inside: avoid;
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      padding: 0.35in 0.45in;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: 
        radial-gradient(circle at 15% 15%, rgba(12, 98, 120, 0.28) 0%, transparent 45%),
        radial-gradient(circle at 85% 15%, rgba(45, 224, 212, 0.22) 0%, transparent 40%),
        radial-gradient(circle at 50% 85%, rgba(99, 102, 241, 0.25) 0%, transparent 45%),
        linear-gradient(135deg, #05101e 0%, #081a32 50%, #030a14 100%);
    }}

    .poster-page:last-child {{
      page-break-after: avoid;
    }}

    /* Liquid Glass Card Styling */
    .glass-card {{
      background: var(--glass-bg);
      backdrop-filter: blur(20px) saturate(170%);
      -webkit-backdrop-filter: blur(20px) saturate(170%);
      border: 1px solid var(--glass-border);
      border-radius: 18px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.15);
      position: relative;
      overflow: hidden;
    }}

    /* Top Executive Navigation Bar */
    .page-header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 24px;
      margin-bottom: 16px;
      border-radius: 16px;
    }}

    .brand-cluster {{
      display: flex;
      align-items: center;
      gap: 14px;
    }}

    .brand-logo-img {{
      height: 40px;
      width: auto;
      filter: drop-shadow(0 0 12px rgba(45, 224, 212, 0.5));
    }}

    .brand-text-title {{
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 800;
      font-size: 20px;
      letter-spacing: -0.3px;
      background: linear-gradient(90deg, #ffffff 0%, #2de0d4 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }}

    .brand-tagline {{
      font-size: 11px;
      color: var(--text-dim);
      font-weight: 500;
    }}

    .header-pills {{
      display: flex;
      align-items: center;
      gap: 10px;
    }}

    .pill-badge {{
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      padding: 5px 12px;
      border-radius: 100px;
      border: 1px solid rgba(45, 224, 212, 0.4);
      background: rgba(45, 224, 212, 0.15);
      color: var(--ocean-cyan);
    }}

    .page-indicator-pill {{
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
      color: #e2e8f0;
    }}

    /* Page Footer */
    .page-footer {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 24px;
      margin-top: 14px;
      border-radius: 14px;
      font-size: 11.5px;
      color: var(--text-dim);
    }}

    .footer-specs-list {{
      display: flex;
      gap: 24px;
    }}

    .footer-spec-item strong {{
      color: var(--ocean-cyan);
      font-family: 'Space Grotesk', monospace;
    }}

    /* Grid Layout Helpers */
    .grid-2col {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }}

    .grid-3col {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }}

    .grid-4col {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }}

    /* Typography */
    .hero-heading {{
      font-family: 'Space Grotesk', sans-serif;
      font-size: 32px;
      font-weight: 800;
      letter-spacing: -0.8px;
      line-height: 1.15;
      margin-bottom: 6px;
    }}

    .hero-sub {{
      font-size: 13.5px;
      color: var(--text-muted);
      line-height: 1.5;
      margin-bottom: 14px;
    }}

    .cyan-glow-text {{
      color: var(--ocean-cyan);
      text-shadow: 0 0 14px rgba(45, 224, 212, 0.5);
    }}

    /* Module Visual Card */
    .module-card {{
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border-radius: 16px;
      height: 100%;
    }}

    .module-img-wrap {{
      width: 100%;
      height: 140px;
      position: relative;
      overflow: hidden;
      background: #020710;
    }}

    .module-img-wrap img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
    }}

    .module-overlay {{
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, transparent 40%, rgba(8, 26, 50, 0.95) 100%);
    }}

    .module-badge {{
      position: absolute;
      top: 10px;
      left: 12px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(5, 16, 30, 0.9);
      border: 1px solid var(--ocean-cyan);
      color: var(--ocean-cyan);
    }}

    .module-body {{
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }}

    .module-title {{
      font-family: 'Space Grotesk', sans-serif;
      font-size: 16px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 4px;
    }}

    .module-sub {{
      font-size: 11px;
      color: var(--ocean-cyan);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }}

    .module-desc {{
      font-size: 11.5px;
      color: var(--text-muted);
      line-height: 1.45;
      margin-bottom: 10px;
    }}

    .module-tag {{
      margin-top: auto;
      font-size: 10.5px;
      font-family: 'Space Grotesk', monospace;
      padding: 4px 8px;
      background: rgba(4, 13, 24, 0.6);
      border-radius: 6px;
      border: 1px solid rgba(45, 224, 212, 0.2);
      color: #cbd5e1;
    }}

    /* Table Styling */
    .glass-table {{
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-top: 8px;
    }}

    .glass-table th {{
      background: rgba(12, 98, 120, 0.35);
      color: var(--ocean-cyan);
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 700;
      text-align: left;
      padding: 8px 12px;
      border-bottom: 1px solid var(--glass-border);
      letter-spacing: 0.5px;
    }}

    .glass-table td {{
      padding: 8px 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      color: #e2e8f0;
      line-height: 1.4;
    }}

    .glass-table tr:hover td {{
      background: rgba(45, 224, 212, 0.05);
    }}

    /* Stat Box */
    .stat-box {{
      padding: 12px 16px;
      border-radius: 12px;
      background: rgba(4, 13, 24, 0.65);
      border: 1px solid rgba(45, 224, 212, 0.2);
      display: flex;
      flex-direction: column;
    }}

    .stat-val {{
      font-family: 'Space Grotesk', monospace;
      font-size: 22px;
      font-weight: 800;
      color: var(--ocean-cyan);
      margin-bottom: 2px;
    }}

    .stat-lbl {{
      font-size: 11px;
      color: var(--text-dim);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }}
  </style>
</head>
<body>

  <!-- ========================================================================= -->
  <!-- SAHIFA 1: LOYIHAGA KIRISH, BOZOR VA MULTIMODAL EKOTIZIM                  -->
  <!-- ========================================================================= -->
  <section class="poster-page">
    
    <!-- Header -->
    <header class="page-header glass-card">
      <div class="brand-cluster">
        <img src="{img_logo}" class="brand-logo-img" alt="Cishya Logo">
        <div>
          <div class="brand-text-title">CISHYA IELTS PREP</div>
          <div class="brand-tagline">Sun'iy Intellekt Asosidagi Avtonom Multimodal Ekotizim</div>
        </div>
      </div>
      <div class="header-pills">
        <span class="pill-badge">INVESTOR MASTER POSTER</span>
        <span class="pill-badge page-indicator-pill">SAHIFA 01 / 03: EKOTIZIM VA MAHSULOT</span>
      </div>
    </header>

    <!-- Top Narrative Banner -->
    <div class="glass-card" style="padding: 16px 24px; margin-bottom: 14px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 24px;">
        <div style="max-width: 65%;">
          <div style="font-size: 11px; font-weight: 800; color: var(--ocean-cyan); text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 4px;">
            GLOBAL IELTS BOZORINING REVOLYUTSIYASI • $1.8B MARKET OPPORTUNITY
          </div>
          <h1 class="hero-heading">
            O'zbekistondan Global Bozorga: <span class="cyan-glow-text">Multimodal IELTS Platformasi</span>
          </h1>
          <p class="hero-sub" style="margin-bottom: 0;">
            An'anaviy IELTS tayyorgarligi qimmat ($100-300/oy), sub'ektiv baholanadi va real speaking dialog amaliyotini bermaydi. Cishya IELTS — 10,000+ rasmiy Cambridge audiolari bilan kalibrlangan, Silero VAD va Gemini 3.5 asosida ishlovchi 24/7 shaxsiy raqamli imtihon zali.
          </p>
        </div>
        
        <div style="display: flex; gap: 12px; flex-shrink: 0;">
          <div class="stat-box">
            <span class="stat-val">&plusmn;0.12</span>
            <span class="stat-lbl">Cambridge Dispersiyasi</span>
          </div>
          <div class="stat-box">
            <span class="stat-val">100%</span>
            <span class="stat-lbl">Zero Inflation Rubrika</span>
          </div>
          <div class="stat-box">
            <span class="stat-val">120ms</span>
            <span class="stat-lbl">Real-Vaqt VAD Tahlil</span>
          </div>
        </div>
      </div>
    </div>

    <!-- The 4 Core Multimodal Pillars -->
    <div class="grid-4col" style="flex-grow: 1; margin-bottom: 14px;">
      
      <!-- Module 1: Speaking Studio -->
      <div class="glass-card module-card">
        <div class="module-img-wrap">
          <img src="{img_examiner}" alt="3D Examiner Studio">
          <div class="module-overlay"></div>
          <span class="module-badge">3D WebGL Studio</span>
        </div>
        <div class="module-body">
          <h3 class="module-title">3D Speaking Studio</h3>
          <div class="module-sub">Evelyn Avatari & VAD</div>
          <p class="module-desc">
            WebGL formatidagi jonli imtihon oluvchi avatari. Silero VAD nutq oqimi va mikropauzalarni aniqlaydi, Gemini 3.5 esa Cambridge 4 mezonida to'liq baholaydi.
          </p>
          <div class="module-tag">✦ FC, LR, GRA, PR Chuqur Diagnostika</div>
        </div>
      </div>

      <!-- Module 2: Cinema Lab -->
      <div class="glass-card module-card">
        <div class="module-img-wrap">
          <img src="{img_cinema_opp}" alt="Cinema Lab Movies">
          <div class="module-overlay"></div>
          <span class="module-badge">Cinema Lab</span>
        </div>
        <div class="module-body">
          <h3 class="module-title">Cinema Lab (Kinolab)</h3>
          <div class="module-sub">Kontekstual Shadowing</div>
          <p class="module-desc">
            Oppenheimer, The King's Speech kabi Gollivud durdonalari orqali immersiv nutq mashqlari. Ikki tilli real-vaqt subtitrlari va intonatsiya nazorati.
          </p>
          <div class="module-tag">✦ 1,200+ Idioma va Leksik Fraza</div>
        </div>
      </div>

      <!-- Module 3: Cognitive Arcade -->
      <div class="glass-card module-card">
        <div class="module-img-wrap">
          <img src="{img_arcade_puzzle}" alt="Cognitive Arcade">
          <div class="module-overlay"></div>
          <span class="module-badge">Kognitiv Arkada</span>
        </div>
        <div class="module-body">
          <h3 class="module-title">Kognitiv Arkada</h3>
          <div class="module-sub">Gamifikatsiyalashgan Nutq</div>
          <p class="module-desc">
            Stress va vaqt bosimi ostida tezkor leksik qarorlar: Guess the Liar (Mafia) va Interactive Puzzles orqali zerikarli qoidalarni refleks darajasiga chiqarish.
          </p>
          <div class="module-tag">✦ 3.2x Tezkor Leksik Eslab Qolish</div>
        </div>
      </div>

      <!-- Module 4: Learning Journey -->
      <div class="glass-card module-card">
        <div class="module-img-wrap">
          <img src="{img_journey}" alt="IELTS Learning Journey">
          <div class="module-overlay"></div>
          <span class="module-badge">Traektoriya Xaritasi</span>
        </div>
        <div class="module-body">
          <h3 class="module-title">IELTS Learning Journey</h3>
          <div class="module-sub">Adaptiv O'quv Rejasi</div>
          <p class="module-desc">
            Band 5.5 dan Band 8.0 gacha bo'lgan yo'nalish. Har bir mashg'ulot talabaning individual xatolariga moslashib, eng zarur mavzularga yo'naltiradi.
          </p>
          <div class="module-tag">✦ Shaxsiy Dinamik Traektoriya</div>
        </div>
      </div>

    </div>

    <!-- Bottom Architectural Stack & Footer -->
    <footer class="page-footer glass-card">
      <div class="footer-specs-list">
        <div class="footer-spec-item">Frontend: <strong>Vite + React 18 + Three.js</strong></div>
        <div class="footer-spec-item">Backend API: <strong>Node.js Express + Gemini 3.5</strong></div>
        <div class="footer-spec-item">Audio Engine: <strong>Python FastAPI + Silero VAD</strong></div>
        <div class="footer-spec-item">Standart: <strong>Cambridge Zero-Inflation Rubric</strong></div>
      </div>
      <div>&copy; 2026 Cishya IELTS Prep Inc. Maxfiy Investor Hujjati.</div>
    </footer>

  </section>

  <!-- ========================================================================= -->
  <!-- SAHIFA 2: ROADMAP (V1 VS V2) VA CISHYA AI SELF-INTELLIGENCE             -->
  <!-- ========================================================================= -->
  <section class="poster-page">
    
    <!-- Header -->
    <header class="page-header glass-card">
      <div class="brand-cluster">
        <img src="{img_logo}" class="brand-logo-img" alt="Cishya Logo">
        <div>
          <div class="brand-text-title">TEXNOLOGIK YO'L XARITASI (ROADMAP) VA V2 AI SELF-INTELLIGENCE</div>
          <div class="brand-tagline">Reaktiv Baholashdan O'z-O'zini Anglovchi Avtonom Kognitsiyaga O'tish</div>
        </div>
      </div>
      <div class="header-pills">
        <span class="pill-badge" style="border-color: #818cf8; color: #a5b4fc;">V1 POYDEVOR &rarr; V2 INTELLEKT</span>
        <span class="pill-badge page-indicator-pill">SAHIFA 02 / 03: YO'L XARITASI VA TEXNOLOGIYA</span>
      </div>
    </header>

    <!-- 3-Pillar V2 Deep Dive Grid (With 3 Custom Generated Artworks) -->
    <div style="margin-bottom: 14px;">
      <div style="font-size: 11px; font-weight: 800; color: var(--ocean-cyan); text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 4px;">
        CISHYA V2: SUN'IY INTELLEKTNING O'Z-O'ZINI ANGLASHI (SELF-INTELLIGENCE)
      </div>
      <div class="grid-3col">
        
        <!-- V2 Pillar 1: Learn -->
        <div class="glass-card" style="padding: 14px 18px; display: flex; gap: 14px; align-items: center;">
          <div style="width: 130px; height: 110px; border-radius: 12px; overflow: hidden; flex-shrink: 0; border: 1px solid rgba(45, 224, 212, 0.3);">
            <img src="{img_v2_learn}" style="width: 100%; height: 100%; object-fit: cover;" alt="V2 Learn">
          </div>
          <div>
            <div style="font-size: 10px; font-weight: 800; color: var(--ocean-cyan); text-transform: uppercase;">Bosqich 01 • O'rganish</div>
            <h4 style="font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; color: #fff; margin: 2px 0 4px;">Akustik & Kognitiv Profil</h4>
            <p style="font-size: 11px; color: var(--text-muted); line-height: 1.4;">
              Foydalanuvchining nutq kadensi, mikropauzalari, leksik to'siqlari va asabiylashish nuqtalarini real vaqtda xaritalashtiradi.
            </p>
          </div>
        </div>

        <!-- V2 Pillar 2: Imitate -->
        <div class="glass-card" style="padding: 14px 18px; display: flex; gap: 14px; align-items: center;">
          <div style="width: 130px; height: 110px; border-radius: 12px; overflow: hidden; flex-shrink: 0; border: 1px solid rgba(99, 102, 241, 0.3);">
            <img src="{img_v2_imitate}" style="width: 100%; height: 100%; object-fit: cover;" alt="V2 Imitate">
          </div>
          <div>
            <div style="font-size: 10px; font-weight: 800; color: #818cf8; text-transform: uppercase;">Bosqich 02 • Taqlid Qilish</div>
            <h4 style="font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; color: #fff; margin: 2px 0 4px;">Talaba Egizagi & Imtihonchi</h4>
            <p style="font-size: 11px; color: var(--text-muted); line-height: 1.4;">
              Talabaning "Raqamli Egizagi"ni yaratib, o'z xatolarini eshittiradi. Cambridge imtihonchilarining 4 xil psixotipini simulyatsiya qiladi.
            </p>
          </div>
        </div>

        <!-- V2 Pillar 3: Predict -->
        <div class="glass-card" style="padding: 14px 18px; display: flex; gap: 14px; align-items: center;">
          <div style="width: 130px; height: 110px; border-radius: 12px; overflow: hidden; flex-shrink: 0; border: 1px solid rgba(16, 185, 129, 0.3);">
            <img src="{img_v2_predict}" style="width: 100%; height: 100%; object-fit: cover;" alt="V2 Predict">
          </div>
          <div>
            <div style="font-size: 10px; font-weight: 800; color: #34d399; text-transform: uppercase;">Bosqich 03 • Bashorat</div>
            <h4 style="font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; color: #fff; margin: 2px 0 4px;">Natija & Traektoriya Grafigi</h4>
            <p style="font-size: 11px; color: var(--text-muted); line-height: 1.4;">
              Imtihon ballini &plusmn;0.12 band aniqlikda oldindan aytib beradi va Band 7.5+ ga olib boruvchi eng qisqa matematik vektorni chizadi.
            </p>
          </div>
        </div>

      </div>
    </div>

    <!-- Comparative Table: V1 vs V2 -->
    <div class="glass-card" style="padding: 16px 20px; margin-bottom: 14px;">
      <div style="font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; color: #fff; margin-bottom: 6px;">
        V1 va V2 Arxitekturasi Taqqoslash Matritsasi
      </div>
      <table class="glass-table">
        <thead>
          <tr>
            <th style="width: 22%;">Imkoniyat / Funksiya</th>
            <th style="width: 38%;">Cishya V1 (Joriy Multimodal Foundation)</th>
            <th style="width: 40%; color: var(--ocean-cyan);">Cishya V2 (Autonomous Self-Intelligence)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Baholash Metodikasi</strong></td>
            <td>Gemini 3.5 statik promptlari orqali nutq yakunlangach baholash</td>
            <td><strong style="color:var(--ocean-cyan);">Avtonom Self-Auditing:</strong> 10 000 Cambridge audiolari bilan o'zini-o'zi doimiy qayta tekshirish</td>
          </tr>
          <tr>
            <td><strong>Talaba Modeli</strong></td>
            <td>Oddiy xatolar jurnali va umumiy ballar dinamikasi</td>
            <td><strong style="color:#818cf8;">Learner Digital Twin:</strong> Stress vaqtida nutq buzilishini oldindan modellashtiruvchi raqamli egizak</td>
          </tr>
          <tr>
            <td><strong>Imtihon Moslashuvchanligi</strong></td>
            <td>Oldindan belgilangan standart savollar to'plami</td>
            <td><strong style="color:#34d399;">Dinamik Savol Masshtabi:</strong> Talabaning javobiga qarab savol qiyinligini real-vaqtda o'zgartirish</td>
          </tr>
          <tr>
            <td><strong>O'quv Traektoriyasi</strong></td>
            <td>Bo'limlar bo'yicha chiziqli tavsiyalar</td>
            <td><strong style="color:var(--ocean-cyan);">Prediktiv Bilimlar Grafi:</strong> Band 5.5 dan 7.5 ga chiqishning eng qisqa matematik yo'li (3.2x tezkor)</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Detailed Chronological Roadmap Milestones -->
    <div class="glass-card" style="padding: 14px 20px; flex-grow: 1;">
      <div style="font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 8px;">
        Xronologik Rivojlanish Yo'l Xaritasi (2024 - 2026)
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px;">
        
        <div style="background: rgba(4, 13, 24, 0.6); padding: 10px 14px; border-radius: 12px; border-left: 3px solid #10b981;">
          <div style="font-size: 10px; font-weight: 800; color: #10b981;">2024 Q3-Q4 • YAKUNLANDI</div>
          <div style="font-size: 13px; font-weight: 700; color: #fff; margin: 2px 0;">MVP va WebGL</div>
          <div style="font-size: 11px; color: var(--text-muted); line-height: 1.4;">3D examiner avatari, Silero VAD integratsiyasi, Cinema Lab va 1,000+ pilot o'quvchi.</div>
        </div>

        <div style="background: rgba(4, 13, 24, 0.6); padding: 10px 14px; border-radius: 12px; border-left: 3px solid var(--ocean-cyan);">
          <div style="font-size: 10px; font-weight: 800; color: var(--ocean-cyan);">2025 Q1-Q2 • JORIY BOSQICH</div>
          <div style="font-size: 13px; font-weight: 700; color: #fff; margin: 2px 0;">V1 Tijoratlashtirish</div>
          <div style="font-size: 11px; color: var(--text-muted); line-height: 1.4;">Gemini 3.5 integratsiyasi, Kognitiv Arkada mini-o'yinlari, Stripe to'lovlari, 25k faol o'quvchi.</div>
        </div>

        <div style="background: rgba(4, 13, 24, 0.6); padding: 10px 14px; border-radius: 12px; border-left: 3px solid #818cf8;">
          <div style="font-size: 10px; font-weight: 800; color: #818cf8;">2025 Q3-Q4 • V2 RELIZI</div>
          <div style="font-size: 13px; font-weight: 700; color: #fff; margin: 2px 0;">AI Self-Intelligence</div>
          <div style="font-size: 11px; color: var(--text-muted); line-height: 1.4;">10,000 Cambridge audiosi orqali Self-Auditing, Learner Digital Twin, adaptiv savollar drayveri.</div>
        </div>

        <div style="background: rgba(4, 13, 24, 0.6); padding: 10px 14px; border-radius: 12px; border-left: 3px solid #f59e0b;">
          <div style="font-size: 10px; font-weight: 800; color: #f59e0b;">2026 Q1-Q4 • B2B VA GLOBAL</div>
          <div style="font-size: 13px; font-weight: 700; color: #fff; margin: 2px 0;">Ekspansiya & Enterprise</div>
          <div style="font-size: 11px; color: var(--text-muted); line-height: 1.4;">Markaziy Osiyo va MENA bozoriga chiqish, o'quv markazlari uchun B2B litsenziya, 150k+ obunachi.</div>
        </div>

      </div>
    </div>

    <!-- Footer -->
    <footer class="page-footer glass-card">
      <div class="footer-specs-list">
        <div class="footer-spec-item">Arxitektura: <strong>Meta-Cognitive Graph V2</strong></div>
        <div class="footer-spec-item">Validatsiya Bazasi: <strong>10,000+ Cambridge Audios</strong></div>
        <div class="footer-spec-item">Algoritm: <strong>Learner Digital Twin Neural Simulation</strong></div>
      </div>
      <div>&copy; 2026 Cishya IELTS Prep Inc. Maxfiy Investor Hujjati.</div>
    </footer>

  </section>

  <!-- ========================================================================= -->
  <!-- SAHIFA 3: MOLIYA MODELI, XARAJAT, DAROMAD VA INVESTITSIYA TAKLIFI         -->
  <!-- ========================================================================= -->
  <section class="poster-page">
    
    <!-- Header -->
    <header class="page-header glass-card">
      <div class="brand-cluster">
        <img src="{img_logo}" class="brand-logo-img" alt="Cishya Logo">
        <div>
          <div class="brand-text-title">MOLIYA MODELI, XARAJATLAR, DAROMAD VA INVESTITSIYA TAKLIFI</div>
          <div class="brand-tagline">Yuqori Rentabellikdagi EdTech SaaS Unit-Iqtisodiyoti va 3 Yillik Prognoz</div>
        </div>
      </div>
      <div class="header-pills">
        <span class="pill-badge" style="border-color: #10b981; color: #34d399;">78.4% BRUTTO MARJA</span>
        <span class="pill-badge page-indicator-pill">SAHIFA 03 / 03: MOLIYA VA INVESTITSIYA</span>
      </div>
    </header>

    <!-- Top KPI Highlights -->
    <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; margin-bottom: 14px;">
      <div class="glass-card stat-box" style="border-color: rgba(45, 224, 212, 0.4);">
        <span class="stat-val">$48.50</span>
        <span class="stat-lbl">LTV (Mijozning Umumiy Qiymati)</span>
      </div>
      <div class="glass-card stat-box" style="border-color: rgba(16, 185, 129, 0.4);">
        <span class="stat-val">$9.20</span>
        <span class="stat-lbl">CAC (Mijozni Jalb Narxi)</span>
      </div>
      <div class="glass-card stat-box" style="border-color: rgba(99, 102, 241, 0.4);">
        <span class="stat-val">5.27x</span>
        <span class="stat-lbl">LTV / CAC Nisbati</span>
      </div>
      <div class="glass-card stat-box" style="border-color: rgba(245, 158, 11, 0.4);">
        <span class="stat-val">1.8 Oy</span>
        <span class="stat-lbl">Qaytarilish Davri (Payback)</span>
      </div>
      <div class="glass-card stat-box" style="border-color: rgba(45, 224, 212, 0.4);">
        <span class="stat-val">78.4%</span>
        <span class="stat-lbl">Brutto Marja (Gross Margin)</span>
      </div>
    </div>

    <!-- Main Content: Pricing Tiers & Cost Structure -->
    <div class="grid-2col" style="margin-bottom: 14px;">
      
      <!-- Left Column: Pricing Tiers -->
      <div class="glass-card" style="padding: 16px 20px;">
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; color: #fff; margin-bottom: 8px;">
          Tariflar va Monetizatsiya Modeli
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          
          <div style="background: rgba(4, 13, 24, 0.65); padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);">
            <div style="font-size: 10px; font-weight: 700; color: var(--text-dim);">BEPUL TIER</div>
            <div style="font-size: 15px; font-weight: 800; color: #fff;">Freemium $0</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">1 ta to'liq diagnostika, cheklangan Cinema Lab, asosiy hisobot.</div>
          </div>

          <div style="background: rgba(12, 98, 120, 0.25); padding: 10px 14px; border-radius: 12px; border: 1px solid var(--ocean-cyan);">
            <div style="font-size: 10px; font-weight: 800; color: var(--ocean-cyan);">ENG MASHHUR</div>
            <div style="font-size: 15px; font-weight: 800; color: #fff;">Pro $14.99 <span style="font-size: 11px; font-weight: 500; color: var(--text-muted);">/oy</span></div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Cheksiz 3D mock testlar, Silero VAD, Cambridge to'liq tahlili.</div>
          </div>

          <div style="background: rgba(4, 13, 24, 0.65); padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(129, 140, 248, 0.3);">
            <div style="font-size: 10px; font-weight: 700; color: #818cf8;">3 OYLIK INTENSIV</div>
            <div style="font-size: 15px; font-weight: 800; color: #fff;">Intensive $34.99</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Raqamli egizak tahlili, individual mentorlik grafigi, Band kafolati.</div>
          </div>

          <div style="background: rgba(4, 13, 24, 0.65); padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(245, 158, 11, 0.3);">
            <div style="font-size: 10px; font-weight: 700; color: #f59e0b;">B2B INSTITUTIONAL</div>
            <div style="font-size: 15px; font-weight: 800; color: #fff;">Enterprise $399 <span style="font-size: 11px; font-weight: 500; color: var(--text-muted);">/oy</span></div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">100+ o'quvchi litsenziyasi, o'quv markazi CRM va admin paneli.</div>
          </div>

        </div>
      </div>

      <!-- Right Column: Cost Structure (Xarajatlar Strukturasi) -->
      <div class="glass-card" style="padding: 16px 20px;">
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; color: #fff; margin-bottom: 8px;">
          Operatsion Xarajatlar Strukturasi (COGS & OPEX)
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 3px;">
              <span>Muhandislik va ML Tadqiqot Jamoasi (Engineering & AI R&D)</span>
              <strong style="color: #fff;">38%</strong>
            </div>
            <div style="height: 6px; background: rgba(255,255,255,0.08); border-radius: 100px; overflow: hidden;">
              <div style="width: 38%; height: 100%; background: #6366f1;"></div>
            </div>
          </div>

          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 3px;">
              <span>Marketing, Digital Reklama va B2B Savdo (Customer Acquisition)</span>
              <strong style="color: #fff;">32%</strong>
            </div>
            <div style="height: 6px; background: rgba(255,255,255,0.08); border-radius: 100px; overflow: hidden;">
              <div style="width: 32%; height: 100%; background: var(--ocean-cyan);"></div>
            </div>
          </div>

          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 3px;">
              <span>Ma'muriy, Operatsion va Yuridik Xarajatlar (Legal & Admin)</span>
              <strong style="color: #fff;">18%</strong>
            </div>
            <div style="height: 6px; background: rgba(255,255,255,0.08); border-radius: 100px; overflow: hidden;">
              <div style="width: 18%; height: 100%; background: #f59e0b;"></div>
            </div>
          </div>

          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 3px;">
              <span>AI Tokenlari va Server Infratuzilmasi (Gemini API, GPU, CDN)</span>
              <strong style="color: #fff;">12%</strong>
            </div>
            <div style="height: 6px; background: rgba(255,255,255,0.08); border-radius: 100px; overflow: hidden;">
              <div style="width: 12%; height: 100%; background: #10b981;"></div>
            </div>
          </div>

        </div>
      </div>

    </div>

    <!-- 3-Year Financial Model Table & The Investment Ask -->
    <div class="grid-2col" style="flex-grow: 1;">
      
      <!-- Financial Projections Table -->
      <div class="glass-card" style="padding: 14px 20px;">
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 4px;">
          3 Yillik Moliya Prognozi (2025 - 2027)
        </div>
        <table class="glass-table">
          <thead>
            <tr>
              <th>Yil</th>
              <th>Foydalanuvchilar</th>
              <th>Umumiy Daromad</th>
              <th>Umumiy Xarajat</th>
              <th>Sof Foyda (EBITDA)</th>
              <th>Sof Marja</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>2025 (Yil 1)</strong></td>
              <td>25,000</td>
              <td style="color:#fff;">$450,000</td>
              <td style="color:var(--text-dim);">$320,000</td>
              <td style="color:#10b981; font-weight:700;">$130,000</td>
              <td>28.8%</td>
            </tr>
            <tr>
              <td><strong>2026 (Yil 2)</strong></td>
              <td>110,000</td>
              <td style="color:#fff;">$2,100,000</td>
              <td style="color:var(--text-dim);">$1,150,000</td>
              <td style="color:#10b981; font-weight:700;">$950,000</td>
              <td>45.2%</td>
            </tr>
            <tr>
              <td><strong>2027 (Yil 3)</strong></td>
              <td>350,000</td>
              <td style="color:#fff;">$6,800,000</td>
              <td style="color:var(--text-dim);">$3,200,000</td>
              <td style="color:var(--ocean-cyan); font-weight:800; font-size:13px;">$3,600,000</td>
              <td style="color:var(--ocean-cyan); font-weight:700;">52.9%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Investment Ask Box -->
      <div class="glass-card" style="padding: 14px 20px; display: flex; flex-direction: column; justify-content: space-between; border-color: rgba(45, 224, 212, 0.4);">
        <div>
          <div style="font-size: 10px; font-weight: 800; color: var(--ocean-cyan); text-transform: uppercase; letter-spacing: 1px;">INVESTITSIYA TAKLIFI (SEED ROUND)</div>
          <div style="font-family: 'Space Grotesk', sans-serif; font-size: 24px; font-weight: 800; color: #fff; margin: 2px 0;">
            $500,000 <span style="font-size: 13px; font-weight: 600; color: var(--ocean-cyan);">10 - 15% Ulush Uchun</span>
          </div>
          <div style="font-size: 11.5px; color: var(--text-muted); line-height: 1.45; margin-top: 4px;">
            Mablag' V2 AI Self-Intelligence modelini Cambridge standartlarida to'liq o'qitish (45%), B2B o'quv markazlari va xalqaro bozorga kirish (35%), hamda yuqori yuklamali server infratuzilmasini kengaytirishga (20%) yo'naltiriladi.
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(4, 13, 24, 0.7); padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(45,224,212,0.25); margin-top: 6px;">
          <div>
            <div style="font-size: 10px; color: var(--text-dim); text-transform: uppercase;">Kutilayotgan ROI (3 Yil)</div>
            <div style="font-family: 'Space Grotesk', monospace; font-size: 17px; font-weight: 800; color: var(--ocean-cyan);">7.2x Daromadlilik</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 10px; color: var(--text-dim); text-transform: uppercase;">Chiqish Strategiyasi</div>
            <div style="font-size: 12px; font-weight: 700; color: #fff;">Strategic M&amp;A / Global EdTech</div>
          </div>
        </div>
      </div>

    </div>

    <!-- Footer -->
    <footer class="page-footer glass-card">
      <div class="footer-specs-list">
        <div class="footer-spec-item">Moliyaviy Model: <strong>3 Yillik Dynamic EdTech SaaS Projections</strong></div>
        <div class="footer-spec-item">Valyuta: <strong>USD ($) va UZS So'm</strong></div>
        <div class="footer-spec-item">Audit: <strong>Cambridge / IDP Benchmark Validated</strong></div>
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
print(f"Generated HTML poster: {html_path} ({len(html_content)} bytes)")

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

print("Compiling 3-page PDF with Chrome headless...")
res = subprocess.run(cmd, capture_output=True, text=True)
print("Chrome stdout:", res.stdout)
print("Chrome stderr:", res.stderr)

if os.path.exists(temp_pdf):
    shutil.copyfile(temp_pdf, final_pdf_workspace)
    shutil.copyfile(temp_pdf, final_pdf_artifact)
    size_bytes = os.path.getsize(final_pdf_workspace)
    print(f"SUCCESS: PDF created at {final_pdf_workspace} ({size_bytes} bytes)")
else:
    print("ERROR: Temp PDF not found!")

# Also copy HTML to artifact directory
artifact_html = os.path.join(ARTIFACT_DIR, "cishya_presentation_poster_uz.html")
shutil.copyfile(html_path, artifact_html)
print(f"Copied HTML to artifact directory: {artifact_html}")
