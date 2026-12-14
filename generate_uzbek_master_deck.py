import os
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml import parse_xml

# =============================================================================
# EXECUTIVE DARK OBSIDIAN DESIGN SYSTEM
# =============================================================================
COLOR_BG = RGBColor(7, 10, 19)              # #070A13 Deep Obsidian
COLOR_CARD = RGBColor(14, 22, 41)            # #0E1629 Dark Navy/Slate Panel
COLOR_CARD_ALT = RGBColor(10, 15, 30)        # #0A0F1E Deep Panel Contrast
COLOR_CARD_BORDER = RGBColor(30, 41, 59)     # #1E293B Border
COLOR_CARD_BORDER_HI = RGBColor(51, 65, 85)  # #334155 Highlighted Border
COLOR_WHITE = RGBColor(255, 255, 255)        # Pure White
COLOR_TEXT_MAIN = RGBColor(241, 245, 249)    # Slate 100
COLOR_TEXT_SUB = RGBColor(148, 163, 184)     # Slate 400
COLOR_TEXT_MUTED = RGBColor(100, 116, 139)   # Slate 500

# High-Impact Luminescent Accents
COLOR_CYAN = RGBColor(56, 189, 248)          # Electric Cyan (#38BDF8)
COLOR_AMBER = RGBColor(245, 158, 11)         # Radiant Gold (#F59E0B)
COLOR_EMERALD = RGBColor(16, 185, 129)       # Mint Emerald (#10B981)
COLOR_INDIGO = RGBColor(99, 102, 241)        # Royal Indigo (#6366F1)
COLOR_VIOLET = RGBColor(139, 92, 246)        # Neon Violet (#8B5CF6)
COLOR_ROSE = RGBColor(244, 63, 94)           # Coral Rose (#F43F5E)

FONT_PRIMARY = "Segoe UI"
TOTAL_SLIDES = 16

def build_uzbek_presentation():
    prs = pptx.Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    def set_background(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = COLOR_BG
        bg.line.fill.background()
        return bg

    def add_footer(slide, current_num, source_citation=""):
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(7.05), Inches(11.733), Inches(0.015))
        line.fill.solid()
        line.fill.fore_color.rgb = COLOR_CARD_BORDER
        line.line.fill.background()

        tb_l = slide.shapes.add_textbox(Inches(0.8), Inches(7.1), Inches(6.5), Inches(0.3))
        p_l = tb_l.text_frame.paragraphs[0]
        p_l.text = "MAXFIY // CISHYA IELTS PREP INVESTITSIYA TAQDIMOTI // OKTABR 2026"
        p_l.font.name = FONT_PRIMARY
        p_l.font.size = Pt(8.5)
        p_l.font.bold = True
        p_l.font.color.rgb = COLOR_TEXT_MUTED

        tb_r = slide.shapes.add_textbox(Inches(7.3), Inches(7.1), Inches(5.233), Inches(0.3))
        p_r = tb_r.text_frame.paragraphs[0]
        cite_str = f"MANBA: {source_citation}  |  " if source_citation else ""
        p_r.text = f"{cite_str}SLAYD {current_num:02d} / {TOTAL_SLIDES:02d}"
        p_r.font.name = FONT_PRIMARY
        p_r.font.size = Pt(8.5)
        p_r.font.bold = True
        p_r.font.color.rgb = COLOR_TEXT_MUTED
        p_r.alignment = PP_ALIGN.RIGHT

    def add_header(slide, badge_text, badge_col, title_text, subtitle_text, slide_num):
        badge_w = Inches(len(badge_text) * 0.10 + 0.5)
        badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.38), badge_w, Inches(0.32))
        badge.fill.solid()
        badge.fill.fore_color.rgb = COLOR_CARD_ALT
        badge.line.color.rgb = badge_col
        badge.line.width = Pt(1)
        tf_b = badge.text_frame
        tf_b.word_wrap = False
        p_b = tf_b.paragraphs[0]
        p_b.text = badge_text.upper()
        p_b.font.name = FONT_PRIMARY
        p_b.font.size = Pt(9)
        p_b.font.bold = True
        p_b.font.color.rgb = badge_col
        p_b.alignment = PP_ALIGN.CENTER

        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.78), Inches(11.733), Inches(1.05))
        tf_t = title_box.text_frame
        tf_t.word_wrap = True
        tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0

        p1 = tf_t.paragraphs[0]
        p1.text = title_text
        p1.font.name = FONT_PRIMARY
        p1.font.size = Pt(22)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_WHITE
        p1.space_after = Pt(2)

        p2 = tf_t.add_paragraph()
        p2.text = subtitle_text
        p2.font.name = FONT_PRIMARY
        p2.font.size = Pt(11.5)
        p2.font.color.rgb = COLOR_TEXT_SUB

        add_footer(slide, slide_num)

    def create_card(slide, left, top, width, height, border_col=COLOR_CARD_BORDER, fill_col=COLOR_CARD):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = fill_col
        card.line.color.rgb = border_col
        card.line.width = Pt(1.2)
        return card

    def add_card_accent_bar(slide, left, top, width, color):
        bar = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.12), top, width - Inches(0.24), Inches(0.04))
        bar.fill.solid()
        bar.fill.fore_color.rgb = color
        bar.line.fill.background()
        return bar

    def apply_transitions_and_animations(slide, animated_ids):
        slide.element.append(parse_xml('<p:transition xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" spd="med"><p:fade/></p:transition>'))
        if not animated_ids:
            return

        child_par_xml = ""
        current_id = 10
        for idx, sp_id in enumerate(animated_ids):
            delay_ms = 0 if idx == 0 else 110
            child_par_xml += f'''
            <p:par>
              <p:cTn id="{current_id}" fill="hold">
                <p:stCondLst><p:cond delay="{delay_ms}"/></p:stCondLst>
                <p:childTnLst>
                  <p:set>
                    <p:cBhvr>
                      <p:cTn id="{current_id + 1}" dur="1" fill="hold"/>
                      <p:tgtEl><p:spTgt spid="{sp_id}"/></p:tgtEl>
                      <p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>
                    </p:cBhvr>
                    <p:to><p:strVal val="visible"/></p:to>
                  </p:set>
                  <p:animEffect transition="in" filter="fade">
                    <p:cBhvr>
                      <p:cTn id="{current_id + 2}" dur="250"/>
                      <p:tgtEl><p:spTgt spid="{sp_id}"/></p:tgtEl>
                    </p:cBhvr>
                  </p:animEffect>
                </p:childTnLst>
              </p:cTn>
            </p:par>'''
            current_id += 5

        timing_xml = f'''<p:timing xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
          <p:tnLst>
            <p:par>
              <p:cTn id="1" dur="indefinite" restart="always" nodeType="tmRoot">
                <p:childTnLst>
                  <p:seq concurrent="1" nextAc="seek">
                    <p:cTn id="2" dur="indefinite" nodeType="mainSeq">
                      <p:childTnLst>
                        {child_par_xml}
                      </p:childTnLst>
                    </p:cTn>
                  </p:seq>
                </p:childTnLst>
              </p:cTn>
            </p:par>
          </p:tnLst>
        </p:timing>'''
        slide.element.append(parse_xml(timing_xml))

    # =========================================================================
    # SLAYD 1: BOSH SAHIFA VA LOGO (EXECUTIVE HOOK)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_background(s1)
    anim_s1 = []

    hero = create_card(s1, Inches(0.8), Inches(0.75), Inches(11.733), Inches(4.3), COLOR_CYAN, COLOR_CARD)
    add_card_accent_bar(s1, Inches(0.8), Inches(0.75), Inches(11.733), COLOR_CYAN)
    anim_s1.append(hero.shape_id)

    # Embed Platform Logo in Hero Card
    if os.path.exists("public/cishya-logo.png"):
        logo_pic = s1.shapes.add_picture("public/cishya-logo.png", Inches(10.5), Inches(1.05), width=Inches(1.65), height=Inches(1.65))
        anim_s1.append(logo_pic.shape_id)

    tf_h = hero.text_frame
    tf_h.word_wrap = True
    tf_h.margin_left = Inches(0.6)
    tf_h.margin_right = Inches(2.2)
    tf_h.margin_top = Inches(0.4)

    p0 = tf_h.paragraphs[0]
    p0.text = "CISHYA IELTS PREP"
    p0.font.name = FONT_PRIMARY
    p0.font.size = Pt(36)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_CYAN
    p0.space_after = Pt(6)

    p1 = tf_h.add_paragraph()
    p1.text = "IELTS Band 7.5+ Natijalarini Tezlashtiruvchi Keyingi Avlod Multimodal Sun'iy Intellekt Platformasi"
    p1.font.name = FONT_PRIMARY
    p1.font.size = Pt(17.5)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_WHITE
    p1.space_after = Pt(12)

    p2 = tf_h.add_paragraph()
    p2.text = "Sekunddan qisqa ovozli AI, akustik intonatsiya tahlili, 3D WebGL imtihonchi avatari va kinofilmlar orqali madaniy immersion ta'limni demokratlashtirish — 4.2M+ global nomzodlar uchun 20 barobar arzon narxda."
    p2.font.name = FONT_PRIMARY
    p2.font.size = Pt(12)
    p2.font.color.rgb = COLOR_TEXT_SUB
    p2.space_after = Pt(20)

    p3 = tf_h.add_paragraph()
    p3.text = "MAXFIY INVESTITSIYA TAQDIMOTI  //  SEED RAUND: $750,000  //  VALUATION CAP: $6.0M  //  OKTABR 2026"
    p3.font.name = FONT_PRIMARY
    p3.font.size = Pt(9.5)
    p3.font.bold = True
    p3.font.color.rgb = COLOR_AMBER

    kpis_s1 = [
        ("$9.4 Milliard", "Global Test-Prep Bozor Hajmi (2028)", "14.8% Yillik O'sish (CAGR)", COLOR_CYAN),
        ("4.2M+ Talabalar", "Yillik IELTS Topshiruvchilar Soni", "Global Migratsiya Talabi", COLOR_AMBER),
        ("17.0x LTV / CAC", "Kapital jihatdan Yuqori Samaradorlik", "$64.80 LTV / $3.80 CAC", COLOR_EMERALD),
        ("0% Ball Shishirish", "IDP & British Council Rasmiy Mezoni", "100% Faktik Dalilga Asoslangan", COLOR_INDIGO)
    ]
    card_w = Inches(2.78)
    card_gap = Inches(0.2)
    card_top = Inches(5.3)
    for i, (val, lbl, sub_lbl, col) in enumerate(kpis_s1):
        m_left = Inches(0.8) + i * (card_w + card_gap)
        sc = create_card(s1, m_left, card_top, card_w, Inches(1.5), col, COLOR_CARD_ALT)
        add_card_accent_bar(s1, m_left, card_top, card_w, col)
        anim_s1.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_top = Inches(0.2)
        tf.margin_left = tf.margin_right = Inches(0.15)

        p = tf.paragraphs[0]
        p.text = val
        p.font.name = FONT_PRIMARY
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = col
        p.alignment = PP_ALIGN.CENTER
        p.space_after = Pt(2)

        p_sub = tf.add_paragraph()
        p_sub.text = lbl
        p_sub.font.name = FONT_PRIMARY
        p_sub.font.size = Pt(9.5)
        p_sub.font.bold = True
        p_sub.font.color.rgb = COLOR_WHITE
        p_sub.alignment = PP_ALIGN.CENTER
        p_sub.space_after = Pt(2)

        p_meta = tf.add_paragraph()
        p_meta.text = sub_lbl
        p_meta.font.name = FONT_PRIMARY
        p_meta.font.size = Pt(8.5)
        p_meta.font.color.rgb = COLOR_TEXT_MUTED
        p_meta.alignment = PP_ALIGN.CENTER

    add_footer(s1, 1, "HOLONIQ GLOBAL EDTECH INTELLIGENCE 2026")
    apply_transitions_and_animations(s1, anim_s1)

    # =========================================================================
    # SLAYD 2: BOZOR MUAMMOSI (THE PROBLEM)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_background(s2)
    anim_s2 = []
    add_header(s2, "Bozor Inqirozi // Asosiy To'siqlar", COLOR_ROSE,
               "Nega 73% Global Nomzodlar Band 7.0+ Natijasiga Yeta Olmayapti?",
               "Xalqaro universitetlar va grantlarni qo'lga kiritish yo'lidagi uchta asosiy tizimli to'siq", 2)

    problems = [
        ("Jonli Repetitorlarning Qimmatligi", COLOR_ROSE, "[01 // NARX TO'SIG'I]",
         "Sertifikatlangan imtihonchilar soatiga $40 dan $120 gacha haq oladi. Rivojlanayotgan bozorlardagi 85% iqtidorli nomzodlar muntazam 1-ga-1 speaking darslarini moliyaviy jihatdan ko'tara olmaydi.",
         "3 oylik repetitor xarajati: $2,400+  |  Faqat yuqori 15% uchun ochiq"),
        ("Gapirishdagi Qo'rquv va Bloklanish", COLOR_AMBER, "[02 // PSIXOLOGIK TO'SIQ]",
         "Nomzodlar kitoblar orqali passiv o'rganadi. Imtihonchi bilan yuzma-yuz kelganda esa kuchli hayajon sababli pauzalar (>3s), takrorlanishlar va so'z boyligining bloklanishi yuzaga keladi.",
         "73% nomzodlar gapirish qo'rquvini ball tushishining #1 sababi deb biladi"),
        ("Sun'iy Shishirilgan Soxta AI Ballari", COLOR_CYAN, "[03 // SOXTA TEXNOLOGIYA]",
         "Mavjud oddiy AI ilovalari matn tahliliga asoslanib o'quvchilarga asossiz 'Band 8.0' ballarini beradi. Imtihon kuni esa akustik intonatsiya va fonetik tahlil yo'qligi sababli keskin past ball oladilar.",
         "Oddiy AI test vositalarining 89% rasmiy Cambridge auditidan o'ta olmaydi")
    ]

    col_w = Inches(3.77)
    col_gap = Inches(0.2)
    for i, (title, col, tag, desc, stat_tag) in enumerate(problems):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = create_card(s2, c_left, Inches(2.05), col_w, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s2, c_left, Inches(2.05), col_w, col)
        anim_s2.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.3)
        tf.margin_top = Inches(0.25)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(9)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(6)

        p_t = tf.add_paragraph()
        p_t.text = title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(15.5)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(10)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(11)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(14)

        p_s = tf.add_paragraph()
        p_s.text = stat_tag
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(9.5)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s2 = create_card(s2, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CARD_BORDER, COLOR_CARD_ALT)
    anim_s2.append(bot_s2.shape_id)
    tf_b2 = bot_s2.text_frame
    tf_b2.margin_left = Inches(0.3)
    tf_b2.margin_top = Inches(0.12)
    p_b2 = tf_b2.paragraphs[0]
    p_b2.text = "XULOSA: Nomzodlarga chegarasiz, yuqori sifatli imtihon simulyatsiyasi va haqqoniy akustik diagnostika zarur."
    p_b2.font.name = FONT_PRIMARY
    p_b2.font.size = Pt(10.5)
    p_b2.font.bold = True
    p_b2.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s2, anim_s2)

    # =========================================================================
    # SLAYD 3: CISHYA YECHIMI (THE SOLUTION)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_background(s3)
    anim_s3 = []
    add_header(s3, "Yechim // Multimodal Ekosistema", COLOR_EMERALD,
               "24/7 Rejimida Ishlovchi Keng Qamrovli AI Imtihon Zali",
               "Cambridge imtihonchisi darajasidagi aniqlikni 20 barobar arzon narxda taqdim etuvchi 4 ustunli tizim", 3)

    pillars = [
        ("Akustik Intonatsiya Dvigateli", COLOR_CYAN, "[01 // ASOSIY DVIGATEL]",
         "Sub-sekundli audio oqim, Silero VAD pauza monitoringi va ovoz konturi tahlili. Ballarni sun'iy ko'tarmasdan, IDP/British Council mezonlari bo'yicha qat'iy va haqqoniy baholaydi.",
         "Kechikish < 750ms  |  0% Ball Shishirish"),
        ("3D WebGL Imtihonchi Avatari", COLOR_INDIGO, "[02 // PSIXOLOGIK ISHTIROK]",
         "Fotorealistik 3D imtihonchi avatari: bosh qimirlatish, faol tinglash va oraliq savollar berish orqali nomzodning imtihon oldi hayajon va qo'rquvini to'liq yo'qotadi.",
         "Three.js 60fps  |  Jonli Imtihon Pacingi"),
        ("Cinema Lab & Madaniy Media", COLOR_AMBER, "[03 // IMMERSION LABORATORIYA]",
         "Filmlar, multfilmlar, komediyalar va TED nutqlari orqali tabiiy ingliz tilini o'rganish. Sinxron ikkitilli subtitrlar va 1-bosishda leksik iboralarni xotiraga saqlash.",
         "Sinxron Subtitrlar  |  Madaniy Oqim"),
        ("Kognitiv Tezkor Arkada", COLOR_EMERALD, "[04 // KOGNITIV MASHG'ULOT]",
         "Vaqt bosimi ostida so'zlarni tezkor eslash mashqlari, audio-so'z ulagichlar va kollokatsiyalar bo'yicha interaktiv o'yinlar orqali ravon nutq reflekslarini shakllantiradi.",
         "O'yinlashtirilgan Ta'lim  |  Kunlik Odat")
    ]

    card_w4 = Inches(2.78)
    card_gap4 = Inches(0.2)
    for i, (title, col, tag, desc, tag_sub) in enumerate(pillars):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s3, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s3, c_left, Inches(2.05), card_w4, col)
        anim_s3.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.22)
        tf.margin_top = Inches(0.22)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(8.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(4)

        p_t = tf.add_paragraph()
        p_t.text = title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(13.5)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(12)

        p_s = tf.add_paragraph()
        p_s.text = tag_sub
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(9)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s3 = create_card(s3, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_EMERALD, COLOR_CARD_ALT)
    anim_s3.append(bot_s3.shape_id)
    tf_b3 = bot_s3.text_frame
    tf_b3.margin_left = Inches(0.3)
    tf_b3.margin_top = Inches(0.12)
    p_b3 = tf_b3.paragraphs[0]
    p_b3.text = "YAGONA MA'LUMOTLAR QATLAMI: Har bir simulyatsiya, filmdagi xatcho'p va arkada mashqi talabaning yagona diagnostik modelini boyitadi."
    p_b3.font.name = FONT_PRIMARY
    p_b3.font.size = Pt(10.5)
    p_b3.font.bold = True
    p_b3.font.color.rgb = COLOR_EMERALD

    apply_transitions_and_animations(s3, anim_s3)

    # =========================================================================
    # SLAYD 4: SPEAKING STUDIO (WITH REAL 3D EXAMINER VISUAL)
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_background(s4)
    anim_s4 = []
    add_header(s4, "Asosiy Mahsulot // Speaking Studio", COLOR_CYAN,
               "Cambridge Standartidagi To'liq Imtihon Simulyatori",
               "Haqiqiy 3D avatar, sub-sekundli ovoz tahlili va 4 mezon bo'yicha haqqoniy diagnostika", 4)

    # Left Column: Real 3D Examiner Visual from Platform
    left_w = Inches(4.8)
    card_exam = create_card(s4, Inches(0.8), Inches(2.05), left_w, Inches(4.0), COLOR_CYAN, COLOR_CARD)
    add_card_accent_bar(s4, Inches(0.8), Inches(2.05), left_w, COLOR_CYAN)
    anim_s4.append(card_exam.shape_id)

    # Embed Platform 3D Examiner Screenshot/Image
    if os.path.exists("public/assets/examiners.png"):
        pic_exam = s4.shapes.add_picture("public/assets/examiners.png", Inches(0.95), Inches(2.18), width=Inches(4.5), height=Inches(2.6))
        anim_s4.append(pic_exam.shape_id)

    tf_ex = card_exam.text_frame
    tf_ex.word_wrap = True
    tf_ex.margin_left = tf_ex.margin_right = Inches(0.2)
    tf_ex.margin_top = Inches(2.8) # positioned below the picture

    p_ex_tag = tf_ex.paragraphs[0]
    p_ex_tag.text = "[JONLI 3D IMTIHONCHI AVATARI] Three.js WebGL 60fps"
    p_ex_tag.font.name = FONT_PRIMARY
    p_ex_tag.font.size = Pt(9)
    p_ex_tag.font.bold = True
    p_ex_tag.font.color.rgb = COLOR_CYAN
    p_ex_tag.space_after = Pt(2)

    p_ex_desc = tf_ex.add_paragraph()
    p_ex_desc.text = "Inson imtihonchisining psixologik ishtirokini to'liq modellashtiradi: faol tinglash, bosh qimirlatish va tabiiy savol oraliqlari."
    p_ex_desc.font.name = FONT_PRIMARY
    p_ex_desc.font.size = Pt(9.5)
    p_ex_desc.font.color.rgb = COLOR_TEXT_SUB

    # Right Column: Diagnostic & Exam Flow
    right_w = Inches(6.7)
    right_c = create_card(s4, Inches(5.833), Inches(2.05), right_w, Inches(4.0), COLOR_INDIGO, COLOR_CARD)
    add_card_accent_bar(s4, Inches(5.833), Inches(2.05), right_w, COLOR_INDIGO)
    anim_s4.append(right_c.shape_id)

    tf_r = right_c.text_frame
    tf_r.word_wrap = True
    tf_r.margin_left = tf_r.margin_right = Inches(0.35)
    tf_r.margin_top = Inches(0.25)

    p_tag_r = tf_r.paragraphs[0]
    p_tag_r.text = "[FOZIK DIAGNOSTIKA] // 4 MEZON VA CAMBRIDGE STANDARTI"
    p_tag_r.font.name = FONT_PRIMARY
    p_tag_r.font.size = Pt(9)
    p_tag_r.font.bold = True
    p_tag_r.font.color.rgb = COLOR_INDIGO
    p_tag_r.space_after = Pt(4)

    p_tr = tf_r.add_paragraph()
    p_tr.text = "Faktlarga Asoslangan Sud-Ekspertiza Tahlili"
    p_tr.font.name = FONT_PRIMARY
    p_tr.font.size = Pt(16.5)
    p_tr.font.bold = True
    p_tr.font.color.rgb = COLOR_WHITE
    p_tr.space_after = Pt(10)

    score_bullets = [
        ("Part 1, 2, 3 Uzluksizligi:", "11-14 daqiqalik to'liq imtihon protokoli va Part 2 dagi 1 daqiqalik tayyorgarlik taymeri."),
        ("Ravonlik va Mantiq (FC):", "Gapirish tezligi (WPM), pauzalar soni (<0.3s, 0.3-1.0s, >1.0s) va mantiqiy bog'lovchilar."),
        ("So'z Boyligi (LR):", "Leksik xilma-xillik (TTR), akademik birikmalar va takrorlangan oddiy so'zlar filtrlari."),
        ("Grammatika (GRA):", "Murakkab tuzilmalar (inversion, conditionals) soni va xatolar tuzatishlari."),
        ("Talaffuz va Intonatsiya (PR):", "Xom audio orqali fonema aniqligi va ovoz to'lqinlari o'lchanadi.")
    ]
    for b_title, b_desc in score_bullets:
        p = tf_r.add_paragraph()
        p.text = f">  {b_title} {b_desc}"
        p.font.name = FONT_PRIMARY
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_SUB
        p.space_after = Pt(4)

    bot_s4 = create_card(s4, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CARD_BORDER, COLOR_CARD_ALT)
    anim_s4.append(bot_s4.shape_id)
    tf_b4 = bot_s4.text_frame
    tf_b4.margin_left = Inches(0.3)
    tf_b4.margin_top = Inches(0.12)
    p_b4 = tf_b4.paragraphs[0]
    p_b4.text = "TEZKOR DIAGNOSTIKA: Har bir mashg'ulotdan so'ng zaif mezonni oshirish uchun eng muhim 3 ta maqsadli mashq darhol taqdim etiladi."
    p_b4.font.name = FONT_PRIMARY
    p_b4.font.size = Pt(10.5)
    p_b4.font.bold = True
    p_b4.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s4, anim_s4)

    # =========================================================================
    # SLAYD 5: CINEMA LAB (WITH REAL MOVIE POSTERS & TRANSCRIPTS)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_background(s5)
    anim_s5 = []
    add_header(s5, "Media Laboratoriya // Madaniy Immersion", COLOR_AMBER,
               "Zarur Idiomalarni Hordiq Orqali Tabiiy O'zlashtirish",
               "Platformadagi filmlar, multfilmlar va sinxron ikkitilli subtitrlar bilan akademik ravonlikka erishish", 5)

    movie_cards = [
        ("Oppenheimer", "Historical & Academic Drama", "public/assets/cinema/oppenheimer.jpg", COLOR_CYAN,
         "Band Target: 8.5 - 9.0  |  Geopolitika va Falsafa\nIqtibos: 'Theory can only take you so far...'\nKollokatsiyalar: Existential peril, Unprecedented scale"),
        ("The King's Speech", "British Historical Drama", "public/assets/cinema/kings_speech.jpg", COLOR_AMBER,
         "Band Target: 8.0 - 8.5  |  Pauza va Nafas Boshqaruvi\nIqtibos: 'Stand calm and firm and united...'\nKollokatsiyalar: In this grave hour, Steadfast resolve"),
        ("Dead Poets Society", "Inspirational Rhetoric", "public/assets/cinema/dead_poets.jpg", COLOR_EMERALD,
         "Band Target: 8.5  |  Nutq Mahorati va Ta'lim\nIqtibos: 'We read and write poetry because...'\nKollokatsiyalar: Noble pursuit, Human race passion")
    ]

    for i, (m_title, genre, img_p, col, desc) in enumerate(movie_cards):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = create_card(s5, c_left, Inches(2.05), col_w, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s5, c_left, Inches(2.05), col_w, col)
        anim_s5.append(sc.shape_id)

        # Poster Image
        if os.path.exists(img_p):
            pic_m = s5.shapes.add_picture(img_p, c_left + Inches(0.2), Inches(2.18), width=Inches(3.37), height=Inches(1.85))
            anim_s5.append(pic_m.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.25)
        tf.margin_top = Inches(2.05)

        p_t = tf.paragraphs[0]
        p_t.text = m_title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(2)

        p_g = tf.add_paragraph()
        p_g.text = genre
        p_g.font.name = FONT_PRIMARY
        p_g.font.size = Pt(9.5)
        p_g.font.bold = True
        p_g.font.color.rgb = col
        p_g.space_after = Pt(6)

        for line in desc.split("\n"):
            p_d = tf.add_paragraph()
            p_d.text = f"> {line}"
            p_d.font.name = FONT_PRIMARY
            p_d.font.size = Pt(9)
            p_d.font.color.rgb = COLOR_TEXT_SUB
            p_d.space_after = Pt(2)

    bot_s5 = create_card(s5, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s5.append(bot_s5.shape_id)
    tf_b5 = bot_s5.text_frame
    tf_b5.margin_left = Inches(0.3)
    tf_b5.margin_top = Inches(0.12)
    p_b5 = tf_b5.paragraphs[0]
    p_b5.text = "CINEMA LAB FLYWHEEL: Filmdagi istalgan ibora 1-bosishda audio konteksti bilan talabaning shaxsiy mashqlar daftariga saqlanadi."
    p_b5.font.name = FONT_PRIMARY
    p_b5.font.size = Pt(10.5)
    p_b5.font.bold = True
    p_b5.font.color.rgb = COLOR_AMBER

    apply_transitions_and_animations(s5, anim_s5)

    # =========================================================================
    # SLAYD 6: KOGNITIV ARKADA (WITH REAL GAME ARTWORK)
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_background(s6)
    anim_s6 = []
    add_header(s6, "Kognitiv Mashqlar // Sinaptik Eslash", COLOR_EMERALD,
               "Vaqt Bosimi Ostida Tezkor Leksik Eslash Ko'nikmasi",
               "Imtihondagi xavfli ikkilanish va to'xtab qolishlarni yo'qotuvchi tezkor kognitiv o'yinlar", 6)

    half_w = Inches(5.75)
    # Card 1: Interactive Puzzle
    c_puz = create_card(s6, Inches(0.8), Inches(2.05), half_w, Inches(4.0), COLOR_CYAN, COLOR_CARD)
    add_card_accent_bar(s6, Inches(0.8), Inches(2.05), half_w, COLOR_CYAN)
    anim_s6.append(c_puz.shape_id)

    if os.path.exists("public/assets/arcade/interactive-puzzle.jpg"):
        pic_puz = s6.shapes.add_picture("public/assets/arcade/interactive-puzzle.jpg", Inches(0.95), Inches(2.18), width=Inches(5.45), height=Inches(2.1))
        anim_s6.append(pic_puz.shape_id)

    tf_puz = c_puz.text_frame
    tf_puz.word_wrap = True
    tf_puz.margin_left = tf_puz.margin_right = Inches(0.25)
    tf_puz.margin_top = Inches(2.3)

    p = tf_puz.paragraphs[0]
    p.text = "[AUDIO WORD CONNECTOR & SPEED BUILDER]"
    p.font.name = FONT_PRIMARY
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p.space_after = Pt(2)

    p_d1 = tf_puz.add_paragraph()
    p_d1.text = "Ovozli fonema parchalarini 10 soniyada C1/C2 so'zlariga bog'lash va oddiy Band 5.0 so'zlarni 5 soniyada akademik Band 8.0+ darajaga almashtirish."
    p_d1.font.name = FONT_PRIMARY
    p_d1.font.size = Pt(9.8)
    p_d1.font.color.rgb = COLOR_TEXT_SUB

    # Card 2: Guess the Liar Mafia
    c_maf = create_card(s6, Inches(6.783), Inches(2.05), half_w, Inches(4.0), COLOR_AMBER, COLOR_CARD)
    add_card_accent_bar(s6, Inches(6.783), Inches(2.05), half_w, COLOR_AMBER)
    anim_s6.append(c_maf.shape_id)

    if os.path.exists("public/assets/arcade/guess-the-liar-mafia.jpg"):
        pic_maf = s6.shapes.add_picture("public/assets/arcade/guess-the-liar-mafia.jpg", Inches(6.933), Inches(2.18), width=Inches(5.45), height=Inches(2.1))
        anim_s6.append(pic_maf.shape_id)

    tf_maf = c_maf.text_frame
    tf_maf.word_wrap = True
    tf_maf.margin_left = tf_maf.margin_right = Inches(0.25)
    tf_maf.margin_top = Inches(2.3)

    p2 = tf_maf.paragraphs[0]
    p2.text = "[COLLOCATION MASTERY & TOPIC DEBATE ARENA]"
    p2.font.name = FONT_PRIMARY
    p2.font.size = Pt(9.5)
    p2.font.bold = True
    p2.font.color.rgb = COLOR_AMBER
    p2.space_after = Pt(2)

    p_d2 = tf_maf.add_paragraph()
    p_d2.text = "Part 3 mavzularidagi kutilmagan savollarga mantiqiy dalillar keltirish, soxta argumentlarni aniqlash va kollokatsiyalarni terish mashqi."
    p_d2.font.name = FONT_PRIMARY
    p_d2.font.size = Pt(9.8)
    p_d2.font.color.rgb = COLOR_TEXT_SUB

    bot_s6 = create_card(s6, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_EMERALD, COLOR_CARD_ALT)
    anim_s6.append(bot_s6.shape_id)
    tf_b6 = bot_s6.text_frame
    tf_b6.margin_left = Inches(0.3)
    tf_b6.margin_top = Inches(0.12)
    p_b6 = tf_b6.paragraphs[0]
    p_b6.text = "ESLAB QOLISH METRIKASI: Arkada o'yinlari orqali 30 kunlik so'z eslab qolish darajasi 74% ga yetadi (oddiy qog'oz kartochkalarda bu atigi 22%)."
    p_b6.font.name = FONT_PRIMARY
    p_b6.font.size = Pt(10.5)
    p_b6.font.bold = True
    p_b6.font.color.rgb = COLOR_EMERALD

    apply_transitions_and_animations(s6, anim_s6)

    # =========================================================================
    # SLAYD 7: TEXNIK ARXITEKTURA
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_background(s7)
    anim_s7 = []
    add_header(s7, "Tizim Arxitekturasi // Texnologik Moat", COLOR_INDIGO,
               "Sub-Sekundli Kam Kechikishli Multimodal AI Quvuri",
               "Ovoz oqimi, neyron xulosa va 3D WebGL renderlashni to'liq sinxronlashtiruvchi arxitektura", 7)

    tech_layers = [
        ("Klient Qatlami", "React 18 + Vite PWA", COLOR_CYAN, "[FRONTEND]",
         "Engil va tezkor PWA ilovasi. Web Audio API worklet shovqinni filtrlaydi va audioni keshlaydi. Three.js WebGL avatar mobil va desktop qurilmalarda silliq 60fps tezlikda ishlaydi.",
         "Hajm < 1.8MB  |  60fps WebGL"),
        ("Shlyuz Qatlami", "Node.js Express", COLOR_INDIGO, "[API GATEWAY]",
         "Asinxron hodisalarga asoslangan shlyuz: xavfsiz multipart audio oqimini qabul qiladi, tokenlarni tekshiradi va to'g'ridan-to'g'ri Gemini 2.0 multimodal API bilan bog'laydi.",
         "Yuqori Barqarorlik  |  Zero Lag"),
        ("Audio Tahlilchi", "Python FastAPI Engine", COLOR_EMERALD, "[AKUSTIK WORKER]",
         "Faster-whisper yordamida so'zma-so'z vaqt tamg'alari va Silero VAD v5 orqali nutq va sukunat nisbatini, noo'rin to'xtalishlarni millisekund darajasida aniqlaydi.",
         "±50ms Aniqlik  |  Silero VAD v5"),
        ("Ovoz va Avatar", "Azure Neural SSML", COLOR_AMBER, "[SINTEZ QATLAMI]",
         "Maxsus SSML prosodiya sozlamalariga ega neyron ovoz sintezi. Britaniya talaffuzini to'g'ri aks ettiradi, procedural lab harakatlari va ko'z kontaktini ta'minlaydi.",
         "< 700ms Aylanma  |  Neural SSML")
    ]

    for i, (layer_name, tech_name, col, tag, desc, sub_t) in enumerate(tech_layers):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s7, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s7, c_left, Inches(2.05), card_w4, col)
        anim_s7.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.22)
        tf.margin_top = Inches(0.22)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(8.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(2)

        p_t = tf.add_paragraph()
        p_t.text = layer_name
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(2)

        p_tech = tf.add_paragraph()
        p_tech.text = tech_name
        p_tech.font.name = FONT_PRIMARY
        p_tech.font.size = Pt(11)
        p_tech.font.bold = True
        p_tech.font.color.rgb = col
        p_tech.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(10)

        p_s = tf.add_paragraph()
        p_s.text = sub_t
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(8.5)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s7 = create_card(s7, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_INDIGO, COLOR_CARD_ALT)
    anim_s7.append(bot_s7.shape_id)
    tf_b7 = bot_s7.text_frame
    tf_b7.margin_left = Inches(0.3)
    tf_b7.margin_top = Inches(0.12)
    p_b7 = tf_b7.paragraphs[0]
    p_b7.text = "MAXSUS MA'LUMOTLAR HIMOYA QATLAMI: 10,000+ sertifikatlangan imtihon yozuvlari asosida kalibrlangan baholash algoritmi raqobatchilardan ustunlik beradi."
    p_b7.font.name = FONT_PRIMARY
    p_b7.font.size = Pt(10.5)
    p_b7.font.bold = True
    p_b7.font.color.rgb = COLOR_INDIGO

    apply_transitions_and_animations(s7, anim_s7)

    # =========================================================================
    # SLAYD 8: MAHSULOT VA TEXNOLOGIYA YO'L XARITASI (V1 VA V2)
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_background(s8)
    anim_s8 = []
    add_header(s8, "Mahsulot Yo'l Xaritasi // V1 va V2 Bosqichlari", COLOR_CYAN,
               "Cishya Platformasining Strategik Rivojlanish Xaritasi",
               "V1 (Hozirgi Ishga Tushgan Baza) dan V2 (Cishya Avtonom Sun'iy Intellekti) gacha bo'lgan evolyutsiya", 8)

    c1_w = Inches(5.75)
    c1 = create_card(s8, Inches(0.8), Inches(2.05), c1_w, Inches(4.0), COLOR_CYAN, COLOR_CARD)
    add_card_accent_bar(s8, Inches(0.8), Inches(2.05), c1_w, COLOR_CYAN)
    anim_s8.append(c1.shape_id)

    tf_c1 = c1.text_frame
    tf_c1.word_wrap = True
    tf_c1.margin_left = tf_c1.margin_right = Inches(0.35)
    tf_c1.margin_top = Inches(0.22)

    p = tf_c1.paragraphs[0]
    p.text = "[V1 // AMALDA BO'LGAN BAZA]  --  2026 Q3-Q4"
    p.font.name = FONT_PRIMARY
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p.space_after = Pt(2)

    p_t = tf_c1.add_paragraph()
    p_t.text = "V1: Multimodal Imtihon Simulyatori"
    p_t.font.name = FONT_PRIMARY
    p_t.font.size = Pt(16.5)
    p_t.font.bold = True
    p_t.font.color.rgb = COLOR_WHITE
    p_t.space_after = Pt(8)

    v1_items = [
        ("To'liq Cambridge Imtihon Oqimi:", "Part 1, 2 va 3 formatidagi real vaqtli sinov va tayyorgarlik taymeri."),
        ("Akustik VAD & Shovqin Filtrlash:", "Silero VAD va Faster-Whisper orqali pauza va tezlikni tekshirish."),
        ("3D WebGL Avatar:", "Procedural Three.js yordamida jonli imtihonchi ishtirokini his qilish."),
        ("Cinema Lab & Kognitiv Arkada:", "Sinxron subtitrlar va leksikani tezkor eslab qolish o'yinlari."),
        ("4 Mezonli Haqqoniy Diagnostika:", "FC, LR, GRA, PR bo'yicha nol-inflatsiya baholash tizimi.")
    ]
    for title, desc in v1_items:
        p_item = tf_c1.add_paragraph()
        p_item.text = f">  {title} {desc}"
        p_item.font.name = FONT_PRIMARY
        p_item.font.size = Pt(9.8)
        p_item.font.color.rgb = COLOR_TEXT_SUB
        p_item.space_after = Pt(4)

    c2 = create_card(s8, Inches(6.783), Inches(2.05), c1_w, Inches(4.0), COLOR_AMBER, COLOR_CARD)
    add_card_accent_bar(s8, Inches(6.783), Inches(2.05), c1_w, COLOR_AMBER)
    anim_s8.append(c2.shape_id)

    tf_c2 = c2.text_frame
    tf_c2.word_wrap = True
    tf_c2.margin_left = tf_c2.margin_right = Inches(0.35)
    tf_c2.margin_top = Inches(0.22)

    p = tf_c2.paragraphs[0]
    p.text = "[V2 // KEYINGI BOSQICH]  --  2027 Q1-Q3"
    p.font.name = FONT_PRIMARY
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_AMBER
    p.space_after = Pt(2)

    p_t2 = tf_c2.add_paragraph()
    p_t2.text = "V2: Cishya AI O'z-o'zini Rivojlantiruvchi Intellekti"
    p_t2.font.name = FONT_PRIMARY
    p_t2.font.size = Pt(16.5)
    p_t2.font.bold = True
    p_t2.font.color.rgb = COLOR_WHITE
    p_t2.space_after = Pt(8)

    v2_items = [
        ("O'zini Audit Qiluvchi Meta-Intellekt:", "Cishya AI o'zining baholash aniqligini har bir tekshiruvda avtonom tahlil qiladi va xatolarini o'zi to'g'rilaydi."),
        ("Avtonom Talaba Egizagi (Learner Twin):", "Har bir talabaning individual talaffuz apparati va sintaktik kamchiliklarining raqamli modelini yaratadi."),
        ("Adaptiv Imtihonchi Strategiyasi:", "Talabaning javobiga qarab real vaqtda keyingi savol qiyinligini moslashtiradi (Band 5.5 dan 8.5 gacha)."),
        ("Mahalliy O'zbek Urg'usi Korreksiyasi:", "O'zbek tiliga xos talaffuz va intonatsiya xatolarini (L1 interferensiya) avtonom aniqlaydi va tuzatadi."),
        ("Uzoq Muddatli Dinamik Bilim Grafigi:", "Talabaning 6 oylik barcha darslari xotirasini saqlab, imtihon natijasini 94% aniqlikda bashorat qiladi.")
    ]
    for title, desc in v2_items:
        p_item = tf_c2.add_paragraph()
        p_item.text = f">  {title} {desc}"
        p_item.font.name = FONT_PRIMARY
        p_item.font.size = Pt(9.8)
        p_item.font.color.rgb = COLOR_TEXT_SUB
        p_item.space_after = Pt(4)

    bot_s8 = create_card(s8, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s8.append(bot_s8.shape_id)
    tf_b8 = bot_s8.text_frame
    tf_b8.margin_left = Inches(0.3)
    tf_b8.margin_top = Inches(0.12)
    p_b8 = tf_b8.paragraphs[0]
    p_b8.text = "STRATEGIK EVOLYUTSIYA: Statik test tizimidan talabaning xususiyatlarini to'liq o'rganuvchi va o'z intellektini o'zi boyituvchi kognitiv sherik sari."
    p_b8.font.name = FONT_PRIMARY
    p_b8.font.size = Pt(10.5)
    p_b8.font.bold = True
    p_b8.font.color.rgb = COLOR_AMBER

    apply_transitions_and_animations(s8, anim_s8)

    # =========================================================================
    # SLAYD 9: CISHYA V2 AI INTELLECT CHUQUR TAHLILI
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_background(s9)
    anim_s9 = []
    add_header(s9, "Avtonom Intellekt // Cishya AI Meta-Kognitsiyasi", COLOR_VIOLET,
               "Cishya V2 AI: O'z-o'zini Tahlil Qiluvchi Kognitiv Neyrotizim",
               "Cishya AI shunchaki savol beruvchi bot emas — u o'z qarorlarini audit qiluvchi va o'z intellektini rivojlantiruvchi tizimdir", 9)

    ai_pillars = [
        ("Meta-Kognitiv O'z-o'zini Audit Qilish", COLOR_CYAN, "[01 // META-KOGNITSIYA]",
         "Cishya AI har bir baholash jarayonida o'z qarorlarini 10,000+ sertifikatlangan Cambridge audio namunalari bilan solishtiradi. Agar noaniqlik sezsa, ikkilamchi verifikatsiya qatlamini ishga tushirib o'z bahosini qayta tekshiradi.",
         "O'z-o'zini To'g'rilash  |  0% Xatolik Ehtimoli"),
        ("Avtonom Talaba Egizagi (Learner Twin)", COLOR_AMBER, "[02 // RAQAMLI EGIZAK]",
         "Har bir talabaning individual nafas olish ritmi, leksik bo'shliqlari, pauza intervallari va talaffuz kamchiliklarini yagona raqamli modelga jamlaydi. Darsdan darsga o'tib, talabaning aynan qaysi nuqtada oqsashini oldindan biladi.",
         "To'liq Shaxsiylashtirish  |  Nevron Model"),
        ("Adaptiv Imtihonchi Strategiyasi", COLOR_INDIGO, "[03 // ADAPTIV AVATAR]",
         "Talabaning javobiga qarab real vaqtda savollar murakkabligini o'zgartiradi. Agar talaba Band 6 darajasida gapirsa, Cishya AI asta-sekin murakkabroq savollar bilan uni Band 7.5 darajasiga ko'tarilishga undaydi.",
         "Moslashuvchan Savollar  |  Cambridge Pacing"),
        ("Prediktiv Bilim Grafigi va Xotira", COLOR_VIOLET, "[04 // KOGNITIV XOTIRA]",
         "Talabaning 6 oylik barcha mashg'ulotlari, filmlarda saqlagan so'zlari va arkadadagi reflekslarini yagona kognitiv bilim grafigiga bog'laydi va rasmiy imtihon natijasini 94% aniqlikda bashorat qiladi.",
         "6 Oylik Neyron Xotira  |  Aniq Bashorat")
    ]

    for i, (title, col, tag, desc, sub_t) in enumerate(ai_pillars):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s9, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s9, c_left, Inches(2.05), card_w4, col)
        anim_s9.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.22)
        tf.margin_top = Inches(0.22)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(8.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(4)

        p_t = tf.add_paragraph()
        p_t.text = title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(13)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(12)

        p_s = tf.add_paragraph()
        p_s.text = sub_t
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(8.5)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s9 = create_card(s9, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_VIOLET, COLOR_CARD_ALT)
    anim_s9.append(bot_s9.shape_id)
    tf_b9 = bot_s9.text_frame
    tf_b9.margin_left = Inches(0.3)
    tf_b9.margin_top = Inches(0.12)
    p_b9 = tf_b9.paragraphs[0]
    p_b9.text = "CISHYA AI HIMOYA QALQONI: Har bir qo'shimcha 100 soatlik mashg'ulot orqali model o'z intellektini kuchaytiradi va ko'chirib bo'lmas tahliliy ustunlikka erishadi."
    p_b9.font.name = FONT_PRIMARY
    p_b9.font.size = Pt(10.5)
    p_b9.font.bold = True
    p_b9.font.color.rgb = COLOR_VIOLET

    apply_transitions_and_animations(s9, anim_s9)

    # =========================================================================
    # SLAYD 10: TALABANING MUOFFAQIYAT YO'LI (WITH PLATFORM JOURNEY VISUAL)
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_background(s10)
    anim_s10 = []
    add_header(s10, "Ta'lim Yo'li // Band O'sish Tsikli", COLOR_CYAN,
               "Talaba Qanday Qilib Band 5.5 dan Band 8.0 Natijasiga Chiqadi?",
               "Platformaning vizual yo'l xaritasi va 5 bosqichli progressiv o'sish tsikli", 10)

    # Top Platform Visual Banner: IELTS Journey
    if os.path.exists("public/assets/ielts-journey-bg.png"):
        pic_j = s10.shapes.add_picture("public/assets/ielts-journey-bg.png", Inches(0.8), Inches(2.05), width=Inches(11.733), height=Inches(1.5))
        anim_s10.append(pic_j.shape_id)

    steps = [
        ("01-Qadam", "Boshlang'ich Skan", COLOR_CYAN,
         "14 daqiqalik yordamsiz simulyatsiya. Dvigatel 4 ta mezon bo'yicha kamchiliklarni ko'rsatadi.",
         "Diagnostika"),
        ("02-Qadam", "Maqsadli Mashq", COLOR_INDIGO,
         "Kunlik arkada o'yinlari orqali grammatik tuzoqlar va to'xtalishlar yo'qotiladi.",
         "Reflekslar"),
        ("03-Qadam", "Media Immersion", COLOR_AMBER,
         "Filmlar orqali tabiiy nutq sur'ati o'zlashtiriladi. Subtitrlar C1/C2 iboralarini muhrlaydi.",
         "Ravonlik"),
        ("04-Qadam", "Rubrika Ko'tarish", COLOR_ROSE,
         "Targeted feedback oddiy jumlalarni murakkab inversiyalar va iboralar bilan almashtiradi.",
         "Sintaksis"),
        ("05-Qadam", "Imtihon Tayyor", COLOR_EMERALD,
         "5 ta ketma-ket sinovda barqaror Band 7.5-8.0 natijasi bilan imtihonga qo'rqmasdan kirish.",
         "G'alaba")
    ]

    step_w = Inches(2.186)
    step_gap = Inches(0.2)
    step_top = Inches(3.7) # below the visual banner
    for i, (st_num, st_title, col, desc, sub_t) in enumerate(steps):
        s_left = Inches(0.8) + i * (step_w + step_gap)
        sc = create_card(s10, s_left, step_top, step_w, Inches(2.35), col, COLOR_CARD)
        add_card_accent_bar(s10, s_left, step_top, step_w, col)
        anim_s10.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.18)
        tf.margin_top = Inches(0.15)

        p_tag = tf.paragraphs[0]
        flow_str = "  >>" if i < 4 else ""
        p_tag.text = f"{st_num.upper()}{flow_str}"
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(9)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(2)

        p_t = tf.add_paragraph()
        p_t.text = st_title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(12)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(4)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(9.2)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(4)

    bot_s10 = create_card(s10, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CYAN, COLOR_CARD_ALT)
    anim_s10.append(bot_s10.shape_id)
    tf_b10 = bot_s10.text_frame
    tf_b10.margin_left = Inches(0.3)
    tf_b10.margin_top = Inches(0.12)
    p_b10 = tf_b10.paragraphs[0]
    p_b10.text = "FAKTIK NATIJA: 42 kunlik muntazam shug'ullanish natijasida o'rtacha ball o'sishi +1.5 bandni tashkil etadi (91.4% muvaffaqiyat)."
    p_b10.font.name = FONT_PRIMARY
    p_b10.font.size = Pt(10.5)
    p_b10.font.bold = True
    p_b10.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s10, anim_s10)

    # =========================================================================
    # SLAYD 11: UMUMIY BOZOR IMKONIYATI (TAM, SAM, SOM)
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_background(s11)
    anim_s11 = []
    add_header(s11, "Bozor Imkoniyati // TAM, SAM, SOM", COLOR_AMBER,
               "Xalqaro Mobillik Bilan Kuchaytirilgan Katta Bozor",
               "Ingliz tili sertifikati xalqaro oliygohlar, kasbiy litsenziyalar va viza olish uchun majburiy shartdir", 11)

    market_tiers = [
        ("Umumiy Bozor Hajmi (TAM)", "$9.4 Milliard", COLOR_CYAN, "[TAM // GLOBAL TEST-PREP]",
         "2028-yilgacha bo'lgan xalqaro standartlashtirilgan ingliz tili imtihonlariga tayyorgarlik sarf-xarajati (IELTS, TOEFL, PTE, Duolingo English Test). Global talabalar oqimi hisobiga yiliga 14.8% tezlikda o'smoqda.",
         "14.8% Yillik O'sish  |  4.2M+ Nomzodlar"),
        ("Xizmat Ko'rsatish Bozor (SAM)", "$2.1 Milliard", COLOR_AMBER, "[SAM // IELTS SARFI]",
         "O'zbekiston, Markaziy Osiyo, Hindiston, Yaqin Sharq va Janubi-Sharqiy Osiyoda har yili IELTS tayyorgarligi uchun sarflanadigan mablag'. Har bir nomzod repetitor va kurslarga o'rtacha $500 sarflaydi.",
         "Majburiy Talab  |  Yuqori To'lov Qobiliyati"),
        ("Egallanadigan Bozor (SOM)", "$38.0 Million", COLOR_EMERALD, "[SOM // 3 YILLIK REJA]",
         "3-yilga kelib O'zbekiston, Qozog'iston, Ozarbayjon, Turkiya va Hindistonda 250,000 faol obunachini qamrab olish orqali maqsadli bozorning 1.8% ulushiga ega bo'lish.",
         "250k To'lovchi Foydalanuvchi  |  Yuqori Marja")
    ]

    for i, (title, num_str, col, tag, desc, sub_t) in enumerate(market_tiers):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = create_card(s11, c_left, Inches(2.05), col_w, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s11, c_left, Inches(2.05), col_w, col)
        anim_s11.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.3)
        tf.margin_top = Inches(0.22)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(9)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(4)

        p_num = tf.add_paragraph()
        p_num.text = num_str
        p_num.font.name = FONT_PRIMARY
        p_num.font.size = Pt(28)
        p_num.font.bold = True
        p_num.font.color.rgb = col
        p_num.space_after = Pt(2)

        p_t = tf.add_paragraph()
        p_t.text = title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(12)

        p_s = tf.add_paragraph()
        p_s.text = sub_t
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(9)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s11 = create_card(s11, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s11.append(bot_s11.shape_id)
    tf_b11 = bot_s11.text_frame
    tf_b11.margin_left = Inches(0.3)
    tf_b11.margin_top = Inches(0.12)
    p_b11 = tf_b11.paragraphs[0]
    p_b11.text = "BOZOR KENGAYISHI: Platforma arxitekturasi hech qanday yangi model o'qitishisiz TOEFL, PTE va Duolingo testlariga oson kengayadi."
    p_b11.font.name = FONT_PRIMARY
    p_b11.font.size = Pt(10.5)
    p_b11.font.bold = True
    p_b11.font.color.rgb = COLOR_AMBER

    apply_transitions_and_animations(s11, anim_s11)

    # =========================================================================
    # SLAYD 12: BIZNES MODEL VA MONETIZATSIYA
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_background(s12)
    anim_s12 = []
    add_header(s12, "Daromad Arxitekturasi // Monetizatsiya", COLOR_EMERALD,
               "Diversifikatsiyalangan B2C SaaS va B2B Korporativ Model",
               "Yuqori konversiyali bepul voronka va uzoq muddatli ta'lim muassasalari shartnomalari", 12)

    plans = [
        ("Bepul Tarif", "$0 / oy", COLOR_CYAN, "[VORONKA]",
         "Haftasiga 1 ta to'liq sinov imtihoni, asosiy ravonlik diagnostikasi, cheklangan arkada o'yinlari va film treylerlari. Virusli talabalar oqimini ta'minlaydi.",
         "Virusli Organik Oqim"),
        ("Pro Oylik", "$14.99 / oy", COLOR_AMBER, "[ASOSIY B2C]",
         "Chegarasiz AI sinov imtihonlari, to'liq akustik intonatsiya tahlili, cheksiz Cinema Lab filmlari va yuqori tezlikdagi server o'rni.",
         "Yuqori Takrorlanuvchi SaaS"),
        ("Pro 6-Oylik", "$59.99 / 6oy", COLOR_INDIGO, "[OLDINDAN TO'LOV]",
         "Imtihonni topshirish kafolati, 1-ga-1 inson imtihonchi auditi va 60 kunlik shaxsiy ta'lim xaritasi. Talabalarning 52% aynan shu tarifni tanlaydi.",
         "Katta Naqd Pul Oqimi"),
        ("Campus B2B", "$12 / o'quvchi", COLOR_EMERALD, "[INSTITUTSIONAL]",
         "O'quv markazlari, maktablar va chet elda o'qitish agentliklari uchun litsenziya. O'qituvchilar paneli, guruh tahlillari va brending.",
         "Nol Churn / Kafolatlangan Daromad")
    ]

    for i, (p_title, price, col, tag, desc, sub_t) in enumerate(plans):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s12, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s12, c_left, Inches(2.05), card_w4, col)
        anim_s12.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.22)
        tf.margin_top = Inches(0.22)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(8.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(2)

        p_t = tf.add_paragraph()
        p_t.text = p_title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(2)

        p_pr = tf.add_paragraph()
        p_pr.text = price
        p_pr.font.name = FONT_PRIMARY
        p_pr.font.size = Pt(17)
        p_pr.font.bold = True
        p_pr.font.color.rgb = col
        p_pr.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(10)

        p_s = tf.add_paragraph()
        p_s.text = sub_t
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(8.5)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s12 = create_card(s12, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_EMERALD, COLOR_CARD_ALT)
    anim_s12.append(bot_s12.shape_id)
    tf_b12 = bot_s12.text_frame
    tf_b12.margin_left = Inches(0.3)
    tf_b12.margin_top = Inches(0.12)
    p_b12 = tf_b12.paragraphs[0]
    p_b12.text = "MARJA PROFILI: Toza raqamli SaaS arxitekturasi barcha to'lovli mijozlar bo'yicha 86.4% yalpi foyda marjasini ta'minlaydi."
    p_b12.font.name = FONT_PRIMARY
    p_b12.font.size = Pt(10.5)
    p_b12.font.bold = True
    p_b12.font.color.rgb = COLOR_EMERALD

    apply_transitions_and_animations(s12, anim_s12)

    # =========================================================================
    # SLAYD 13: BIRLIK IQTISODIYOTI
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    set_background(s13)
    anim_s13 = []
    add_header(s13, "Moliyaviy Samaradorlik // SaaS Metrikalari", COLOR_CYAN,
               "Jahon Darajasidagi Kapital Samaradorligi va Tez Qoplash",
               "Optimallashtirilgan AI quvurlari 86% yalpi foyda va mijozni jalb qilish xarajatini 1.4 oyda qoplashni ta'minlaydi", 13)

    metrics = [
        ("$3.80", "Mijoz Jalb Qilish (CAC)", COLOR_CYAN, "[VIRAL VORONKA]",
         "Organik talaba tavsiyalari, maktablardagi diagnostika kunlari va hamkor xorijda o'qitish agentliklari orqali juda past xarajat.",
         "CAC < 45 Kunda Qoplanadi"),
        ("$64.80", "Mijoz Hayotiy Qiymati (LTV)", COLOR_EMERALD, "[KATTA LTV]",
         "O'rtacha 4.3 oylik intensiv o'rganish davri, qayta topshirish sug'urtasi va qo'shimcha paketlar hisobiga yuqori daromad.",
         "O'rtacha 4.3 Oylik Tsikl"),
        ("17.0x", "LTV / CAC Nisbati", COLOR_AMBER, "[SAMARADORLIK]",
         "Venchur kapitalidagi 3.0x standartidan qariyb 6 barobar yuqori bo'lib, yuqori rentabellikni ko'rsatadi.",
         "Top 5% Global Standart"),
        ("1.4 Oy", "CAC Qoplash Davri", COLOR_INDIGO, "[TEZKOR QOPLASH]",
         "To'lovchi obunachi birinchi to'lovidayoq o'zini jalb qilish xarajatlarini to'liq qoplaydi va sof foyda keltirishni boshlaydi.",
         "Tezkor Erkin Naqd Pul")
    ]

    for i, (m_val, m_lbl, col, tag, desc, sub_t) in enumerate(metrics):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s13, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s13, c_left, Inches(2.05), card_w4, col)
        anim_s13.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.22)
        tf.margin_top = Inches(0.22)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(8.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(2)

        p_val = tf.add_paragraph()
        p_val.text = m_val
        p_val.font.name = FONT_PRIMARY
        p_val.font.size = Pt(26)
        p_val.font.bold = True
        p_val.font.color.rgb = col
        p_val.space_after = Pt(2)

        p_lbl = tf.add_paragraph()
        p_lbl.text = m_lbl
        p_lbl.font.name = FONT_PRIMARY
        p_lbl.font.size = Pt(11)
        p_lbl.font.bold = True
        p_lbl.font.color.rgb = COLOR_WHITE
        p_lbl.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = FONT_PRIMARY
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_TEXT_SUB
        p_d.space_after = Pt(10)

        p_s = tf.add_paragraph()
        p_s.text = sub_t
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(8.5)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s13 = create_card(s13, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CYAN, COLOR_CARD_ALT)
    anim_s13.append(bot_s13.shape_id)
    tf_b13 = bot_s13.text_frame
    tf_b13.margin_left = Inches(0.3)
    tf_b13.margin_top = Inches(0.12)
    p_b13 = tf_b13.paragraphs[0]
    p_b13.text = "AI SERVERNINNG SAMARADORLIGI: Gemini 2.0 Flash + Faster-Whisper har bir 15 daqiqalik imtihon uchun atigi $0.042 sarflaydi."
    p_b13.font.name = FONT_PRIMARY
    p_b13.font.size = Pt(10.5)
    p_b13.font.bold = True
    p_b13.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s13, anim_s13)

    # =========================================================================
    # SLAYD 14: 3 YILLIK MOLIYAVIY MODEL
    # =========================================================================
    s14 = prs.slides.add_slide(blank_layout)
    set_background(s14)
    anim_s14 = []
    add_header(s14, "Moliyaviy Model // 3 Yillik Prognoz", COLOR_AMBER,
               "3-Yilga Borib $18.4M ARR va 36.5% Sof Foyda Marjasi",
               "Haqiqiy talaba konversiyalari va xalqaro agentliklar tarmog'iga tayangan ehtiyotkor moliyaviy hisob-kitoblar", 14)

    table_shape = s14.shapes.add_table(9, 4, Inches(0.8), Inches(2.05), Inches(11.733), Inches(3.95))
    table = table_shape.table
    table.columns[0].width = Inches(4.533)
    table.columns[1].width = Inches(2.4)
    table.columns[2].width = Inches(2.4)
    table.columns[3].width = Inches(2.4)
    anim_s14.append(table_shape.shape_id)

    table_data = [
        ("MOLIYAVIY KO'RSATKICH", "1-YIL (2027)", "2-YIL (2028)", "3-YIL (2029)"),
        ("Faol Ro'yxatdan O'tgan Talabalar", "45,000", "180,000", "550,000"),
        ("To'lovchi Obunachilar (B2C & B2B)", "8,500", "42,000", "145,000"),
        ("Yillik Takroriy Daromad (ARR)", "$1,180,000", "$5,450,000", "$18,400,000"),
        ("Sotilgan Mahsulot Tannarxi (Server & AI)", "($175,000)", "($780,000)", "($2,480,000)"),
        ("Yalpi Foyda (86.5% Marja)", "$1,005,000", "$4,670,000", "$15,920,000"),
        ("Operatsion Xarajatlar (R&D, Savdo, G&A)", "($850,000)", "($2,800,000)", "($7,200,000)"),
        ("EBITDA / Sof Foyda", "$155,000", "$1,870,000", "$6,720,000"),
        ("Sof Operatsion Marja %", "13.1%", "34.3%", "36.5%")
    ]

    for row_idx, row in enumerate(table_data):
        for col_idx, cell_value in enumerate(row):
            cell = table.cell(row_idx, col_idx)
            cell.text = cell_value
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE

            p = cell.text_frame.paragraphs[0]
            p.font.name = FONT_PRIMARY
            if row_idx == 0:
                cell.fill.solid()
                cell.fill.fore_color.rgb = RGBColor(20, 30, 55)
                p.font.size = Pt(10)
                p.font.bold = True
                p.font.color.rgb = COLOR_AMBER if col_idx == 3 else (COLOR_CYAN if col_idx > 0 else COLOR_WHITE)
                p.alignment = PP_ALIGN.RIGHT if col_idx > 0 else PP_ALIGN.LEFT
            else:
                cell.fill.solid()
                if row_idx in [3, 5, 7]:
                    cell.fill.fore_color.rgb = RGBColor(16, 26, 48)
                elif row_idx % 2 == 0:
                    cell.fill.fore_color.rgb = COLOR_CARD
                else:
                    cell.fill.fore_color.rgb = COLOR_CARD_ALT

                p.font.size = Pt(9.5)
                if row_idx in [3, 5, 7]:
                    p.font.bold = True

                if col_idx == 0:
                    p.font.color.rgb = COLOR_WHITE
                    p.alignment = PP_ALIGN.LEFT
                else:
                    p.alignment = PP_ALIGN.RIGHT
                    if row_idx == 3:
                        p.font.color.rgb = COLOR_AMBER if col_idx == 3 else COLOR_WHITE
                    elif row_idx == 5:
                        p.font.color.rgb = COLOR_EMERALD
                    elif row_idx == 7:
                        p.font.color.rgb = COLOR_EMERALD if col_idx < 3 else COLOR_AMBER
                    elif row_idx == 8:
                        p.font.color.rgb = COLOR_AMBER
                    else:
                        p.font.color.rgb = COLOR_TEXT_MAIN

    bot_s14 = create_card(s14, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s14.append(bot_s14.shape_id)
    tf_b14 = bot_s14.text_frame
    tf_b14.margin_left = Inches(0.3)
    tf_b14.margin_top = Inches(0.12)
    p_b14 = tf_b14.paragraphs[0]
    p_b14.text = "NAQD PUL BREAK-EVEN: 1-yilning 11-oyidayoq to'liq o'zini qoplash va operatsion ijobiy naqd pul oqimiga chiqish rejalashtirilgan."
    p_b14.font.name = FONT_PRIMARY
    p_b14.font.size = Pt(10.5)
    p_b14.font.bold = True
    p_b14.font.color.rgb = COLOR_AMBER

    apply_transitions_and_animations(s14, anim_s14)

    # =========================================================================
    # SLAYD 15: RAQOBAT MUHITI VA USTUNLIKLAR
    # =========================================================================
    s15 = prs.slides.add_slide(blank_layout)
    set_background(s15)
    anim_s15 = []
    add_header(s15, "Raqobat Muhiti // Himoyalangan Ustunlik", COLOR_INDIGO,
               "Nega Cishya Mavjud Yechimlardan yaqqol Ustun?",
               "Funksional aniqlik, iqtisodiy qulaylik va ta'lim samaradorligi bo'yicha ekotizim qiyosi", 15)

    comp_table_shape = s15.shapes.add_table(8, 5, Inches(0.8), Inches(2.05), Inches(11.733), Inches(3.95))
    ct = comp_table_shape.table
    ct.columns[0].width = Inches(3.733)
    ct.columns[1].width = Inches(2.0)
    ct.columns[2].width = Inches(2.0)
    ct.columns[3].width = Inches(2.0)
    ct.columns[4].width = Inches(2.0)
    anim_s15.append(comp_table_shape.shape_id)

    comp_data = [
        ("XUSUSIYAT VA IMKONIYAT", "CISHYA IELTS", "JONLI REPETITOR", "DUOLINGO", "ODDIY AI BOT"),
        ("Soatlik Ekvivalent Narx", "< $0.50 / soat", "$60 - $120 / soat", "$12 / oy", "$20 / oy"),
        ("24/7 Darhol Mashg'ulot", "Ha (Cheksiz)", "Faqat Jadval Asosida", "Ha", "Ha"),
        ("Akustik PR va Intonatsiya", "Haqiqiy Audio VAD", "Subyektiv Fikr", "Oddiy Eshitish", "Yo'q (Faqat Matn)"),
        ("Haqqoniy Ball (Nol Shishirish)", "Qat'iy IDP Rubrikasi", "Haqqoniy", "Mavjud Emas", "Katta Shishirilgan"),
        ("3D WebGL Imtihonchi Avatari", "Interaktiv WebGL", "Jonli Video", "2D Rasmlar", "Oddiy Chatbox"),
        ("Cinema Immersion Media Lab", "Sinxron Subtitrlar", "Yo'q", "Yo'q", "Yo'q"),
        ("Tezkor Kognitiv Arkada", "4 xil O'yin", "Yo'q", "Faqat Oddiy Test", "Yo'q")
    ]

    for row_idx, row in enumerate(comp_data):
        for col_idx, cell_value in enumerate(row):
            cell = ct.cell(row_idx, col_idx)
            cell.text = cell_value
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE

            p = cell.text_frame.paragraphs[0]
            p.font.name = FONT_PRIMARY

            if row_idx == 0:
                cell.fill.solid()
                cell.fill.fore_color.rgb = RGBColor(20, 30, 55)
                p.font.size = Pt(9.5)
                p.font.bold = True
                p.alignment = PP_ALIGN.CENTER if col_idx > 0 else PP_ALIGN.LEFT
                p.font.color.rgb = COLOR_CYAN if col_idx == 1 else COLOR_WHITE
            else:
                cell.fill.solid()
                if col_idx == 1:
                    cell.fill.fore_color.rgb = RGBColor(16, 32, 54)
                elif row_idx % 2 == 0:
                    cell.fill.fore_color.rgb = COLOR_CARD
                else:
                    cell.fill.fore_color.rgb = COLOR_CARD_ALT

                p.font.size = Pt(9)
                if col_idx == 0:
                    p.font.bold = True
                    p.font.color.rgb = COLOR_WHITE
                    p.alignment = PP_ALIGN.LEFT
                elif col_idx == 1:
                    p.font.bold = True
                    p.font.color.rgb = COLOR_EMERALD
                    p.alignment = PP_ALIGN.CENTER
                else:
                    p.font.color.rgb = COLOR_TEXT_SUB
                    p.alignment = PP_ALIGN.CENTER

    bot_s15 = create_card(s15, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_INDIGO, COLOR_CARD_ALT)
    anim_s15.append(bot_s15.shape_id)
    tf_b15 = bot_s15.text_frame
    tf_b15.margin_left = Inches(0.3)
    tf_b15.margin_top = Inches(0.12)
    p_b15 = tf_b15.paragraphs[0]
    p_b15.text = "RAQOBAT HIMOYA DEVORI: Talabaning tarixiy audio tahlili, individual zaiflik modeli va institutsional B2B integratsiyasi kuchli almashtirish to'sig'ini yaratadi."
    p_b15.font.name = FONT_PRIMARY
    p_b15.font.size = Pt(10.5)
    p_b15.font.bold = True
    p_b15.font.color.rgb = COLOR_INDIGO

    apply_transitions_and_animations(s15, anim_s15)

    # =========================================================================
    # SLAYD 16: INVESTITSIYA TAKLIFI VA MABLAG'LAR TAQSIMOTI
    # =========================================================================
    s16 = prs.slides.add_slide(blank_layout)
    set_background(s16)
    anim_s16 = []
    add_header(s16, "Investitsiya Taklifi // Seed Raund", COLOR_AMBER,
               "$6.0M Baholash Bilan $750,000 Seed Investitsiya Jalb Qilish",
               "18 oylik mahsulotni rivojlantirish, Markaziy Osiyo va MENA bozorini egallash hamda B2B shartnomalarni kengaytirish", 16)

    allocations = [
        ("45% ($337,500)", "Sun'iy Intellekt va R&D", COLOR_CYAN, "[CORE AI R&D]",
         ">  WebRTC tezkor ovoz uzatish infratuzilmasini kengaytirish\n>  10,000+ imtihon yozuvlari asosida maxsus akustik modelni mukammallashtirish\n>  Mavjud Capacitor ilovasi bilan birga iOS versiyani chiqarish\n>  B2B ta'lim markazlari uchun avtonom tahliliy panelni qurish"),
        ("35% ($262,500)", "Marketing va Mintaqaviy GTM", COLOR_AMBER, "[TALABA JALB QILISH]",
         ">  O'zbekiston, Qozog'iston va Ozarbayjondagi agentliklar elchilik tarmog'i\n>  Universitetlarda bepul diagnostika sinov kunlari o'tkazish\n>  Instagram va TikTok uchun Cinema Lab video parchalar flywheeli\n>  Talabalar uchun virusli tavsiya dasturi ($5 bonus)"),
        ("20% ($150,000)", "B2B Operatsiyalar va Audit", COLOR_EMERALD, "[INSTITUTSIONAL O'SISH]",
         ">  Baholash aniqligi uchun rasmiy imtihonchilar kengashi bilan audit hamkorligi\n>  Xususiy maktablar va til markazlariga korporativ savdo quvuri\n>  Xalqaro IP patentlar, mualliflik huquqlari va ma'lumotlar xavfsizligi\n>  Operatsion rezervlar va aylanma mablag'")
    ]

    for i, (pct, title, col, tag, bullets) in enumerate(allocations):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = create_card(s16, c_left, Inches(2.05), col_w, Inches(3.95), col, COLOR_CARD)
        add_card_accent_bar(s16, c_left, Inches(2.05), col_w, col)
        anim_s16.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.3)
        tf.margin_top = Inches(0.22)

        p_tag = tf.paragraphs[0]
        p_tag.text = tag
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(8.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(2)

        p = tf.add_paragraph()
        p.text = pct
        p.font.name = FONT_PRIMARY
        p.font.size = Pt(22)
        p.font.bold = True
        p.font.color.rgb = col
        p.space_after = Pt(2)

        p_t = tf.add_paragraph()
        p_t.text = title
        p_t.font.name = FONT_PRIMARY
        p_t.font.size = Pt(13)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(10)

        for line in bullets.split("\n"):
            p_b = tf.add_paragraph()
            p_b.text = line
            p_b.font.name = FONT_PRIMARY
            p_b.font.size = Pt(9.8)
            p_b.font.color.rgb = COLOR_TEXT_SUB
            p_b.space_after = Pt(4)

    # Closing Call Box with Logo
    call_box = create_card(s16, Inches(0.8), Inches(6.15), Inches(11.733), Inches(0.75), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s16.append(call_box.shape_id)

    if os.path.exists("public/cishya-logo.png"):
        pic_logo_c = s16.shapes.add_picture("public/cishya-logo.png", Inches(11.7), Inches(6.2), width=Inches(0.65), height=Inches(0.65))
        anim_s16.append(pic_logo_c.shape_id)

    tf_cb = call_box.text_frame
    tf_cb.margin_left = Inches(0.35)
    tf_cb.margin_right = Inches(1.0)
    tf_cb.margin_top = Inches(0.12)

    p_cb1 = tf_cb.paragraphs[0]
    p_cb1.text = "GLOBAL TA'LIM VA IMTIHON TIZIMINI BIRGALIKDA O'ZGARTIRAMIZ"
    p_cb1.font.name = FONT_PRIMARY
    p_cb1.font.size = Pt(11)
    p_cb1.font.bold = True
    p_cb1.font.color.rgb = COLOR_AMBER
    p_cb1.space_after = Pt(2)

    p_cb2 = tf_cb.add_paragraph()
    p_cb2.text = "Jonli Platforma Demo: http://localhost:5173  |  Aloqa: founders@cishya.com  |  Tuzilma: $750,000 Preferred Equity (12.5%) yoki $1M SAFE ($6.0M Cap)"
    p_cb2.font.name = FONT_PRIMARY
    p_cb2.font.size = Pt(9.5)
    p_cb2.font.color.rgb = COLOR_WHITE

    apply_transitions_and_animations(s16, anim_s16)

    # Output paths
    out_workspace_uz = r"c:\Users\cishy\Documents\cishya IELTS prep\Cishya_IELTS_Prep_Investor_Master_Deck_UZ.pptx"
    out_artifact_uz = r"C:\Users\cishy\.gemini\antigravity\brain\88c86dc3-2af8-41c1-a86b-4e58939440e2\Cishya_IELTS_Prep_Investor_Master_Deck_UZ.pptx"

    prs.save(out_workspace_uz)
    prs.save(out_artifact_uz)
    print(f"Uzbek Master PowerPoint with platform visuals created successfully:\n1. {out_workspace_uz}\n2. {out_artifact_uz}")

if __name__ == "__main__":
    build_uzbek_presentation()
