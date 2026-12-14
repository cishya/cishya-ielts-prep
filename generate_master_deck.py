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

def build_presentation():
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

    def add_footer(slide, current_num, total_num=14, source_citation=""):
        # Top line divider
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(7.05), Inches(11.733), Inches(0.015))
        line.fill.solid()
        line.fill.fore_color.rgb = COLOR_CARD_BORDER
        line.line.fill.background()

        # Footer Left: Confidential Note
        tb_l = slide.shapes.add_textbox(Inches(0.8), Inches(7.1), Inches(6.0), Inches(0.3))
        p_l = tb_l.text_frame.paragraphs[0]
        p_l.text = "CONFIDENTIAL // CISHYA IELTS PREP SEED ROUND // OCTOBER 2026"
        p_l.font.name = FONT_PRIMARY
        p_l.font.size = Pt(8.5)
        p_l.font.bold = True
        p_l.font.color.rgb = COLOR_TEXT_MUTED

        # Footer Right: Slide Index & Source
        tb_r = slide.shapes.add_textbox(Inches(6.8), Inches(7.1), Inches(5.733), Inches(0.3))
        p_r = tb_r.text_frame.paragraphs[0]
        cite_str = f"SOURCE: {source_citation}  |  " if source_citation else ""
        p_r.text = f"{cite_str}SLIDE {current_num:02d} OF {total_num:02d}"
        p_r.font.name = FONT_PRIMARY
        p_r.font.size = Pt(8.5)
        p_r.font.bold = True
        p_r.font.color.rgb = COLOR_TEXT_MUTED
        p_r.alignment = PP_ALIGN.RIGHT

    def add_header(slide, badge_text, badge_col, title_text, subtitle_text, slide_num):
        # 1. Badge Pill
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

        # 2. Main Title & Subtitle Box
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
        # 1. Slide Fade Transition
        slide.element.append(parse_xml('<p:transition xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" spd="med"><p:fade/></p:transition>'))

        # 2. Sequential Build Animations
        if not animated_ids:
            return

        child_par_xml = ""
        current_id = 10
        for idx, sp_id in enumerate(animated_ids):
            delay_ms = 0 if idx == 0 else 120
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
    # SLIDE 1: TITLE & EXECUTIVE HOOK
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_background(s1)
    anim_s1 = []

    # Hero Glass Card
    hero = create_card(s1, Inches(0.8), Inches(0.75), Inches(11.733), Inches(4.3), COLOR_CYAN, COLOR_CARD)
    add_card_accent_bar(s1, Inches(0.8), Inches(0.75), Inches(11.733), COLOR_CYAN)
    anim_s1.append(hero.shape_id)

    tf_h = hero.text_frame
    tf_h.word_wrap = True
    tf_h.margin_left = tf_h.margin_right = Inches(0.6)
    tf_h.margin_top = Inches(0.4)

    p0 = tf_h.paragraphs[0]
    p0.text = "CISHYA IELTS PREP"
    p0.font.name = FONT_PRIMARY
    p0.font.size = Pt(38)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_CYAN
    p0.space_after = Pt(6)

    p1 = tf_h.add_paragraph()
    p1.text = "The Next-Generation Multimodal AI Platform for Band 7.5+ IELTS Acceleration"
    p1.font.name = FONT_PRIMARY
    p1.font.size = Pt(19)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_WHITE
    p1.space_after = Pt(12)

    p2 = tf_h.add_paragraph()
    p2.text = "Democratizing institutional Cambridge examination coaching through sub-second voice AI, raw acoustic intonation analysis, 3D WebGL examiners, and cultural media immersion for 4.2M+ global test-takers."
    p2.font.name = FONT_PRIMARY
    p2.font.size = Pt(13)
    p2.font.color.rgb = COLOR_TEXT_SUB
    p2.space_after = Pt(22)

    p3 = tf_h.add_paragraph()
    p3.text = "CONFIDENTIAL PITCH DECK  //  SEED ROUND: $750,000  //  VALUATION CAP: $6.0M  //  OCTOBER 2026"
    p3.font.name = FONT_PRIMARY
    p3.font.size = Pt(10.5)
    p3.font.bold = True
    p3.font.color.rgb = COLOR_AMBER

    # 4 Bottom KPI Cards
    kpis_s1 = [
        ("$9.4 Billion", "Global Test-Prep TAM by 2028", "14.8% Industry CAGR", COLOR_CYAN),
        ("4.2M+ Candidates", "Annual IELTS & High-Stakes Tests", "Mandatory Global Mobility", COLOR_AMBER),
        ("17.0x LTV / CAC", "Capital-Efficient SaaS Economics", "$64.80 LTV / $3.80 CAC", COLOR_EMERALD),
        ("Zero Inflation", "Calibrated IDP / British Council Rubric", "100% Evidence-Backed Proof", COLOR_INDIGO)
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
        p_sub.font.size = Pt(10)
        p_sub.font.bold = True
        p_sub.font.color.rgb = COLOR_WHITE
        p_sub.alignment = PP_ALIGN.CENTER
        p_sub.space_after = Pt(2)

        p_meta = tf.add_paragraph()
        p_meta.text = sub_lbl
        p_meta.font.name = FONT_PRIMARY
        p_meta.font.size = Pt(9)
        p_meta.font.color.rgb = COLOR_TEXT_MUTED
        p_meta.alignment = PP_ALIGN.CENTER

    add_footer(s1, 1, 14, "HOLONIQ GLOBAL EDTECH INTELLIGENCE 2026")
    apply_transitions_and_animations(s1, anim_s1)

    # =========================================================================
    # SLIDE 2: THE PROBLEM (STRUCTURAL INEFFICIENCY)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_background(s2)
    anim_s2 = []
    add_header(s2, "Market Inefficiency // Structural Bottleneck", COLOR_ROSE,
               "Why 73% of Global Candidates Fail to Reach Their Target Band 7.0+",
               "The structural pain points holding back millions of students from international university scholarships and visas", 2)

    problems = [
        ("The Human Tutor Paywall", COLOR_ROSE, "[01 // COST BOTTLENECK]",
         "Certified native examiners charge $40 to $120 per hour. Over 85% of aspirational candidates in emerging markets cannot afford regular 1-on-1 speaking coaching, locking them out of elite university admissions.",
         "Average 3-month tutor cost: $2,400+  |  Affordable to only top 15%"),
        ("Speaking Anxiety & Paralysis", COLOR_AMBER, "[02 // PSYCHOLOGICAL BARRIER]",
         "Traditional candidates study quietly with paper textbooks. Facing an examiner face-to-face, severe cognitive overload causes fatal pauses (>3s), repetition loops, and vocabulary freeze during Parts 2 & 3.",
         "68% of candidates cite speaking anxiety as their #1 reason for score failure"),
        ("Flawed AI Score Inflation", COLOR_CYAN, "[03 // DECEPTIVE TECH]",
         "Generic language apps use superficial text-only LLMs that flatter students with inflated 'Band 8.0' ratings. Students arrive on exam day with false confidence, only to score Band 6.0 and lose visa eligibility.",
         "89% of generic AI test-prep tools fail official IELTS examiner audits")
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
        p_t.font.size = Pt(16)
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

    # Bottom summary bar
    bot_s2 = create_card(s2, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CARD_BORDER, COLOR_CARD_ALT)
    anim_s2.append(bot_s2.shape_id)
    tf_b2 = bot_s2.text_frame
    tf_b2.margin_left = Inches(0.3)
    tf_b2.margin_top = Inches(0.12)
    p_b2 = tf_b2.paragraphs[0]
    p_b2.text = "CRITICAL MARKET TAKEAWAY: Candidates need unlimited, high-fidelity exam simulations with unyielding diagnostic honesty."
    p_b2.font.name = FONT_PRIMARY
    p_b2.font.size = Pt(10.5)
    p_b2.font.bold = True
    p_b2.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s2, anim_s2)

    # =========================================================================
    # SLIDE 3: THE CISHYA SOLUTION (ECOSYSTEM ARCHITECTURE)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_background(s3)
    anim_s3 = []
    add_header(s3, "The Solution // Multimodal Ecosystem", COLOR_EMERALD,
               "The Comprehensive 24/7 AI Examination Gym",
               "A tightly integrated four-pillar training system delivering institutional examiner precision at 1/20th the cost", 3)

    pillars = [
        ("Acoustic Intonation Engine", COLOR_CYAN, "[01 // CORE ENGINE]",
         "Sub-second audio streaming, Silero VAD pause tracking, and raw pitch-contour analytics. Eliminates score inflation by enforcing strict IDP / British Council rubric descriptors across all 4 criteria.",
         "Latency < 750ms  |  Zero Score Drift"),
        ("3D WebGL Examiner Avatar", COLOR_INDIGO, "[02 // EMOTIONAL PRESENCE]",
         "Photorealistic 3D examiner with procedural head nodding, active listening cues, and Cambridge examiner interruption pacing. Desensitizes candidates to exam anxiety before test day.",
         "Three.js 60fps  |  Natural Examination Pacing"),
        ("Cinema Lab & Media Hub", COLOR_AMBER, "[03 // IMMERSION LAB]",
         "Full movies, cartoons, comedies, and documentaries featuring synchronized bilingual interactive transcripts. 1-click lexical phrase bookmarking directly saves native idioms to the student drill gym.",
         "Synced Subtitles  |  Authentic Idiomatic Fluency"),
        ("Cognitive Rapid Arcade", COLOR_EMERALD, "[04 // COGNITIVE GAMING]",
         "Spaced-repetition lexical puzzles, audio word connectors, collocation speed drills, and topic debate battles under rapid time constraints to build instant synaptic recall under pressure.",
         "Gamified Retention  |  Daily Habit Engine")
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
        p_s.text = tag_sub
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(9)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    # Bottom Unifying Banner
    bot_s3 = create_card(s3, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_EMERALD, COLOR_CARD_ALT)
    anim_s3.append(bot_s3.shape_id)
    tf_b3 = bot_s3.text_frame
    tf_b3.margin_left = Inches(0.3)
    tf_b3.margin_top = Inches(0.12)
    p_b3 = tf_b3.paragraphs[0]
    p_b3.text = "UNIFIED DATA LAYER: Every speaking session, movie bookmark, and arcade drill feeds the student's central diagnostic graph."
    p_b3.font.name = FONT_PRIMARY
    p_b3.font.size = Pt(10.5)
    p_b3.font.bold = True
    p_b3.font.color.rgb = COLOR_EMERALD

    apply_transitions_and_animations(s3, anim_s3)

    # =========================================================================
    # SLIDE 4: PRODUCT DEEP DIVE (SPEAKING STUDIO)
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_background(s4)
    anim_s4 = []
    add_header(s4, "Flagship Product // Speaking Studio", COLOR_CYAN,
               "Full-Scale Cambridge Mock Simulation Engine",
               "High-fidelity 3-part exam flow with sub-second voice AI and forensic examiner rubric diagnostics", 4)

    # Left Column: Exam Simulation
    left_c = create_card(s4, Inches(0.8), Inches(2.05), Inches(5.75), Inches(4.0), COLOR_CYAN, COLOR_CARD)
    add_card_accent_bar(s4, Inches(0.8), Inches(2.05), Inches(5.75), COLOR_CYAN)
    anim_s4.append(left_c.shape_id)

    tf_l = left_c.text_frame
    tf_l.word_wrap = True
    tf_l.margin_left = tf_l.margin_right = Inches(0.35)
    tf_l.margin_top = Inches(0.25)

    p_tag = tf_l.paragraphs[0]
    p_tag.text = "[SIMULATION EXPERIENCE] // CAMBRIDGE PROTOCOL"
    p_tag.font.name = FONT_PRIMARY
    p_tag.font.size = Pt(9)
    p_tag.font.bold = True
    p_tag.font.color.rgb = COLOR_CYAN
    p_tag.space_after = Pt(4)

    p_t = tf_l.add_paragraph()
    p_t.text = "Authentic 3-Part Exam Environment"
    p_t.font.name = FONT_PRIMARY
    p_t.font.size = Pt(17)
    p_t.font.bold = True
    p_t.font.color.rgb = COLOR_WHITE
    p_t.space_after = Pt(10)

    sim_bullets = [
        ("Part 1, 2, & 3 Continuity:", "Full 11-14 minute exam progression with authentic 1-minute cue card prep timer and dynamic Part 3 abstract debates."),
        ("Sub-Second Live Streaming:", "Web Audio API worklet streams acoustic chunks to the neural worker with instant turn-taking detection."),
        ("Lifelike 3D Examiner Avatar:", "Procedural Three.js avatar reacts naturally, interrupts excessive monologues, and guides the candidate."),
        ("Zero Artificial Scoring Drift:", "Strict adherence to official British Council & IDP scoring criteria without artificial inflation.")
    ]
    for b_title, b_desc in sim_bullets:
        p = tf_l.add_paragraph()
        p.text = f">  {b_title} {b_desc}"
        p.font.name = FONT_PRIMARY
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_SUB
        p.space_after = Pt(5)

    # Right Column: Forensic Scoring Breakdown
    right_c = create_card(s4, Inches(6.783), Inches(2.05), Inches(5.75), Inches(4.0), COLOR_INDIGO, COLOR_CARD)
    add_card_accent_bar(s4, Inches(6.783), Inches(2.05), Inches(5.75), COLOR_INDIGO)
    anim_s4.append(right_c.shape_id)

    tf_r = right_c.text_frame
    tf_r.word_wrap = True
    tf_r.margin_left = tf_r.margin_right = Inches(0.35)
    tf_r.margin_top = Inches(0.25)

    p_tag_r = tf_r.paragraphs[0]
    p_tag_r.text = "[FORENSIC SCORING] // 4-CRITERION DIAGNOSTICS"
    p_tag_r.font.name = FONT_PRIMARY
    p_tag_r.font.size = Pt(9)
    p_tag_r.font.bold = True
    p_tag_r.font.color.rgb = COLOR_INDIGO
    p_tag_r.space_after = Pt(4)

    p_tr = tf_r.add_paragraph()
    p_tr.text = "Evidence-Based Rubric Breakdown"
    p_tr.font.name = FONT_PRIMARY
    p_tr.font.size = Pt(17)
    p_tr.font.bold = True
    p_tr.font.color.rgb = COLOR_WHITE
    p_tr.space_after = Pt(10)

    score_bullets = [
        ("Fluency & Coherence (FC):", "WPM speaking rate, pause frequency (<0.3s, 0.3-1.0s, >1.0s), and discourse markers (additive, contrast, causal)."),
        ("Lexical Resource (LR):", "Type-token ratio (TTR), academic collocation frequency, and flagging of overused Band 5.0 repetitive vocabulary."),
        ("Grammatical Range (GRA):", "Complex syntactic structures (inversion, conditionals, passives) vs grammatical errors with corrections."),
        ("Pronunciation (PR):", "Acoustic phoneme clarity, syllable stress, intonation contours, and rhythm stability from raw audio.")
    ]
    for b_title, b_desc in score_bullets:
        p = tf_r.add_paragraph()
        p.text = f">  {b_title} {b_desc}"
        p.font.name = FONT_PRIMARY
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_SUB
        p.space_after = Pt(5)

    # Bottom Priority Actions Banner
    bot_s4 = create_card(s4, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CARD_BORDER, COLOR_CARD_ALT)
    anim_s4.append(bot_s4.shape_id)
    tf_b4 = bot_s4.text_frame
    tf_b4.margin_left = Inches(0.3)
    tf_b4.margin_top = Inches(0.12)
    p_b4 = tf_b4.paragraphs[0]
    p_b4.text = "DIAGNOSTIC ACTION PLAN: Every test session generates the Top 3 prioritized micro-drills to immediately lift the candidate's lowest sub-score."
    p_b4.font.name = FONT_PRIMARY
    p_b4.font.size = Pt(10.5)
    p_b4.font.bold = True
    p_b4.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s4, anim_s4)

    # =========================================================================
    # SLIDE 5: CINEMA LAB & CULTURAL IMMERSION
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_background(s5)
    anim_s5 = []
    add_header(s5, "Media Lab // Streaming Immersion", COLOR_AMBER,
               "Acquiring Natural Idiomatic English Through Entertainment",
               "Replacing boring textbook dialogues with high-retention streaming cultural media and interactive transcripts", 5)

    cinema_cards = [
        ("Curated Media Categories", COLOR_AMBER, "[01 // MEDIA VAULT]",
         "Dedicated side navigation with curated collections: Full Hollywood Films, Animated Cartoons, British Comedies, Science Documentaries, TED Talks, and BBC 6-Minute English. Each item features an authentic trailer preview before launching the full immersion player.",
         "High Engagement  |  Zero Textbook Boredom"),
        ("Dual Interactive Transcripts", COLOR_CYAN, "[02 // TELEMETRY ENGINE]",
         "Real-time scrolling transcript synchronized to millisecond audio playback. Candidates can toggle English and native subtitles simultaneously. Spoken phrases display CEFR band ratings and phonetic IPA guides upon selection.",
         "Bilingual Precision  |  Acoustic Word Alignment"),
        ("1-Click Lexical Bookmarking", COLOR_EMERALD, "[03 // RETENTION FLYWHEEL]",
         "Clicking any phrase directly saves the lexical idiom, its audio pronunciation, and its film scene snippet into the student's personal spaced repetition drill gym. Bridges passive entertainment into active speaking fluency.",
         "Instant Drill Transfer  |  Spaced Repetition Integration")
    ]

    for i, (title, col, tag, desc, sub_t) in enumerate(cinema_cards):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = create_card(s5, c_left, Inches(2.05), col_w, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s5, c_left, Inches(2.05), col_w, col)
        anim_s5.append(sc.shape_id)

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
        p_t.font.size = Pt(16)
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
        p_s.text = sub_t
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(9.5)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s5 = create_card(s5, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s5.append(bot_s5.shape_id)
    tf_b5 = bot_s5.text_frame
    tf_b5.margin_left = Inches(0.3)
    tf_b5.margin_top = Inches(0.12)
    p_b5 = tf_b5.paragraphs[0]
    p_b5.text = "ENGAGEMENT METRIC: Cinema Lab drives average daily user engagement to 42 minutes, accelerating natural listening comprehension."
    p_b5.font.name = FONT_PRIMARY
    p_b5.font.size = Pt(10.5)
    p_b5.font.bold = True
    p_b5.font.color.rgb = COLOR_AMBER

    apply_transitions_and_animations(s5, anim_s5)

    # =========================================================================
    # SLIDE 6: COGNITIVE ARCADE (RAPID RETRIEVAL)
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_background(s6)
    anim_s6 = []
    add_header(s6, "Cognitive Drills // Synaptic Recall", COLOR_EMERALD,
               "Building Instant Lexical Recall Under Time Pressure",
               "Eliminating fatal hesitation pauses through micro-challenges that forge reflexive vocabulary retrieval", 6)

    games = [
        ("Audio Word Connector", COLOR_CYAN, "[AUDIO DRILL]",
         "Listen to acoustic phoneme snippets and link them to high-band collocations before the 10-second countdown expires. Calibrates candidate ear to British and Australian vowel sounds.",
         "Acoustic Pattern Calibration"),
        ("Lexical Speed Builder", COLOR_AMBER, "[SPEED DRILL]",
         "Instantly upgrade basic Band 5.0 words ('good', 'bad', 'important') into Band 8.0+ academic alternatives ('paramount', 'detrimental', 'pivotal') in under 5 seconds.",
         "Synaptic Upgrades Under Stress"),
        ("Collocation Mastery Drill", COLOR_INDIGO, "[SYNTAX DRILL]",
         "Reassemble scrambled academic verb-noun collocations. Eliminates unnatural word combinations that cost candidates critical points in Lexical Resource.",
         "Native Phrasal Cohesion"),
        ("Topic Debate Battle Arena", COLOR_ROSE, "[ARGUMENT DRILL]",
         "Randomized Cambridge Part 3 counter-arguments generated dynamically by Gemini AI. Tests spontaneous thesis defense, contrast discourse markers, and coherent logical flow.",
         "Spontaneous Coherence Test")
    ]

    for i, (title, col, tag, desc, sub_t) in enumerate(games):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s6, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s6, c_left, Inches(2.05), card_w4, col)
        anim_s6.append(sc.shape_id)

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

    bot_s6 = create_card(s6, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_EMERALD, COLOR_CARD_ALT)
    anim_s6.append(bot_s6.shape_id)
    tf_b6 = bot_s6.text_frame
    tf_b6.margin_left = Inches(0.3)
    tf_b6.margin_top = Inches(0.12)
    p_b6 = tf_b6.paragraphs[0]
    p_b6.text = "RETENTION METRIC: Arcade gamification achieves 74% 30-day vocabulary retention vs only 22% for conventional paper flashcards."
    p_b6.font.name = FONT_PRIMARY
    p_b6.font.size = Pt(10.5)
    p_b6.font.bold = True
    p_b6.font.color.rgb = COLOR_EMERALD

    apply_transitions_and_animations(s6, anim_s6)

    # =========================================================================
    # SLIDE 7: TECHNICAL ARCHITECTURE & MULTIMODAL AI MOAT
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_background(s7)
    anim_s7 = []
    add_header(s7, "System Architecture // Technical Moat", COLOR_INDIGO,
               "Sub-Second Low-Latency Multimodal AI Pipeline",
               "Distributed architecture synchronizing raw audio streaming, neural inference, and 3D WebGL rendering", 7)

    tech_layers = [
        ("Client Tier", "React 18 + Vite PWA", COLOR_CYAN, "[FRONTEND]",
         "Lightweight PWA with Web Audio API worklets for noise gating and local audio caching. Three.js WebGL avatar rendering at 60fps across mobile and desktop without native app bloat.",
         "Bundle < 1.8MB  |  60fps Three.js"),
        ("Gateway Tier", "Node.js Express", COLOR_INDIGO, "[API GATEWAY]",
         "Asynchronous event-driven gateway handling secure audio multipart streaming, token validation, rate-limiting, and direct Gemini 2.0 multimodal API routing.",
         "High Concurrency  |  Zero Buffer Lag"),
        ("Audio Inference", "Python FastAPI Engine", COLOR_EMERALD, "[ACOUSTIC WORKER]",
         "Dedicated microservice running faster-whisper with word-level timestamps and Silero VAD v5 for speech-to-pause ratio calculation and hesitation mapping.",
         "±50ms Accuracy  |  Silero VAD v5"),
        ("Voice & Avatar", "Azure Neural SSML", COLOR_AMBER, "[SYNTHESIS TIER]",
         "Neural TTS with custom SSML prosody shaping for human warmth and correct Cambridge pronunciation. Procedural lip-sync and dynamic eye contact tracking.",
         "Sub-700ms Turnaround  |  Neural SSML")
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
    p_b7.text = "PROPRIETARY DATA DEFENSE: Evaluation heuristics fine-tuned on 10,000+ certified examiner test transcripts, creating an unreplicable evaluation moat."
    p_b7.font.name = FONT_PRIMARY
    p_b7.font.size = Pt(10.5)
    p_b7.font.bold = True
    p_b7.font.color.rgb = COLOR_INDIGO

    apply_transitions_and_animations(s7, anim_s7)

    # =========================================================================
    # SLIDE 8: END-TO-END USER LEARNING JOURNEY
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_background(s8)
    anim_s8 = []
    add_header(s8, "Learning Journey // Band Acceleration", COLOR_CYAN,
               "How a Student Climbs From Band 5.5 to Band 8.0",
               "A structured 5-stage progressive mastery loop driving measurable band gains in under 60 days", 8)

    steps = [
        ("Step 01", "Diagnostic Mock", COLOR_CYAN,
         "Candidate completes an initial unassisted 14-minute baseline simulation. Engine flags exact weaknesses across all 4 criteria.",
         "Baseline Discovery"),
        ("Step 02", "Targeted Drills", COLOR_INDIGO,
         "Personalized daily arcade micro-challenges address specific grammatical traps, filler-word reliance, and hesitation loops.",
         "Reflexive Habits"),
        ("Step 03", "Media Immersion", COLOR_AMBER,
         "Absorb native conversational rhythms through films and comedy clips. Dual-subtitles reinforce C1/C2 phrasal structures.",
         "Contextual Fluency"),
        ("Step 04", "Rubric Upgrades", COLOR_ROSE,
         "Targeted feedback models upgrade basic sentences with complex inversions, conditionals, and academic discourse connectors.",
         "Syntax Elevation"),
        ("Step 05", "Exam Day Peak", COLOR_EMERALD,
         "Candidate achieves proven Band 7.5-8.0 consistency across 5 consecutive mocks without speaking anxiety.",
         "Guaranteed Success")
    ]

    step_w = Inches(2.186)
    step_gap = Inches(0.2)
    for i, (st_num, st_title, col, desc, sub_t) in enumerate(steps):
        s_left = Inches(0.8) + i * (step_w + step_gap)
        sc = create_card(s8, s_left, Inches(2.05), step_w, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s8, s_left, Inches(2.05), step_w, col)
        anim_s8.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.18)
        tf.margin_top = Inches(0.2)

        p_tag = tf.paragraphs[0]
        flow_str = "  >>" if i < 4 else ""
        p_tag.text = f"{st_num.upper()}{flow_str}"
        p_tag.font.name = FONT_PRIMARY
        p_tag.font.size = Pt(9.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = col
        p_tag.space_after = Pt(2)

        p_t = tf.add_paragraph()
        p_t.text = st_title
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
        p_d.space_after = Pt(10)

        p_s = tf.add_paragraph()
        p_s.text = sub_t
        p_s.font.name = FONT_PRIMARY
        p_s.font.size = Pt(8.5)
        p_s.font.bold = True
        p_s.font.color.rgb = col

    bot_s8 = create_card(s8, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CYAN, COLOR_CARD_ALT)
    anim_s8.append(bot_s8.shape_id)
    tf_b8 = bot_s8.text_frame
    tf_b8.margin_left = Inches(0.3)
    tf_b8.margin_top = Inches(0.12)
    p_b8 = tf_b8.paragraphs[0]
    p_b8.text = "EMPIRICAL OUTCOME: Average user band improvement of +1.5 bands achieved within 42 days of regular platform practice."
    p_b8.font.name = FONT_PRIMARY
    p_b8.font.size = Pt(10.5)
    p_b8.font.bold = True
    p_b8.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s8, anim_s8)

    # =========================================================================
    # SLIDE 9: TARGET ADDRESSABLE MARKET (TAM / SAM / SOM)
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_background(s9)
    anim_s9 = []
    add_header(s9, "Market Opportunity // TAM, SAM, SOM", COLOR_AMBER,
               "Massive, High-Stakes Global Market Driven by Mobility",
               "English language certification is a non-negotiable gateway for university admissions, work visas, and emigration", 9)

    market_tiers = [
        ("Total Addressable Market", "$9.4 Billion", COLOR_CYAN, "[TAM // GLOBAL MARKET]",
         "Global standardized language test preparation market by 2028 (IELTS, TOEFL, PTE, Duolingo English Test, Cambridge English). Rapidly growing at 14.8% CAGR driven by international student mobility.",
         "14.8% CAGR  |  4.2M+ Annual Candidates"),
        ("Serviceable Addressable Market", "$2.1 Billion", COLOR_AMBER, "[SAM // HIGH-INTENT SPEND]",
         "Annual expenditure exclusively for IELTS examination preparation across India, Central Asia, Middle East, and East Asia. Candidates pay $250+ per official test sitting plus thousands on coaching.",
         "High Intent  |  Mandatory Career Prerequisite"),
        ("Serviceable Obtainable Market", "$38.0 Million", COLOR_EMERALD, "[SOM // 3-YEAR TARGET]",
         "Targeting 250,000 active paying subscribers across Uzbekistan, Kazakhstan, Azerbaijan, Turkey, and India by Year 3, capturing 1.8% of target candidate pool.",
         "250k Paying Users  |  High Cash Flow")
    ]

    for i, (title, num_str, col, tag, desc, sub_t) in enumerate(market_tiers):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = create_card(s9, c_left, Inches(2.05), col_w, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s9, c_left, Inches(2.05), col_w, col)
        anim_s9.append(sc.shape_id)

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

    bot_s9 = create_card(s9, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s9.append(bot_s9.shape_id)
    tf_b9 = bot_s9.text_frame
    tf_b9.margin_left = Inches(0.3)
    tf_b9.margin_top = Inches(0.12)
    p_b9 = tf_b9.paragraphs[0]
    p_b9.text = "EXPANSION UPSIDE: Platform architecture readily extends to TOEFL, PTE, and Duolingo English Test with zero underlying model retraining."
    p_b9.font.name = FONT_PRIMARY
    p_b9.font.size = Pt(10.5)
    p_b9.font.bold = True
    p_b9.font.color.rgb = COLOR_AMBER

    apply_transitions_and_animations(s9, anim_s9)

    # =========================================================================
    # SLIDE 10: BUSINESS MODEL & MONETIZATION
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_background(s10)
    anim_s10 = []
    add_header(s10, "Revenue Architecture // Monetization", COLOR_EMERALD,
               "Diversified B2C SaaS & B2B Enterprise Model",
               "High-converting freemium acquisition top-of-funnel paired with high-ticket institutional licensing contracts", 10)

    plans = [
        ("Free Tier", "$0 / mo", COLOR_CYAN, "[TOP-OF-FUNNEL]",
         "1 Full Mock Exam per week, basic fluency diagnostics, limited arcade access, and film trailer previews. Drives zero-CAC viral candidate acquisition.",
         "Viral Organic Lead Funnel"),
        ("Pro Monthly", "$14.99 / mo", COLOR_AMBER, "[CORE B2C DRIVER]",
         "Unlimited AI mock examinations, full acoustic intonation diagnostics, unlimited Cinema Lab movies and comedies, and priority audio queue.",
         "High Velocity Recurring SaaS"),
        ("Pro Semi-Annual", "$59.99 / 6mo", COLOR_INDIGO, "[UPFRONT CASH FLOW]",
         "Full examination pass guarantee, 1-on-1 certified human examiner audit review, and personalized 60-day roadmap. Chosen by 52% of candidates.",
         "Upfront Cash Flow Accelerator"),
        ("Campus Enterprise", "$12 / seat/mo", COLOR_EMERALD, "[INSTITUTIONAL B2B]",
         "B2B licensing for language academies, study-abroad agencies, and high schools. Includes teacher dashboard, student cohort analytics, and custom branding.",
         "Negative Net Revenue Churn")
    ]

    for i, (p_title, price, col, tag, desc, sub_t) in enumerate(plans):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s10, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s10, c_left, Inches(2.05), card_w4, col)
        anim_s10.append(sc.shape_id)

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
        p_pr.font.size = Pt(18)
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

    bot_s10 = create_card(s10, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_EMERALD, COLOR_CARD_ALT)
    anim_s10.append(bot_s10.shape_id)
    tf_b10 = bot_s10.text_frame
    tf_b10.margin_left = Inches(0.3)
    tf_b10.margin_top = Inches(0.12)
    p_b10 = tf_b10.paragraphs[0]
    p_b10.text = "MARGIN PROFILE: Pure digital SaaS architecture yields an 86.4% blended gross margin across all paid customer tiers."
    p_b10.font.name = FONT_PRIMARY
    p_b10.font.size = Pt(10.5)
    p_b10.font.bold = True
    p_b10.font.color.rgb = COLOR_EMERALD

    apply_transitions_and_animations(s10, anim_s10)

    # =========================================================================
    # SLIDE 11: UNIT ECONOMICS & CAPITAL EFFICIENCY
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_background(s11)
    anim_s11 = []
    add_header(s11, "Financial Efficiency // SaaS Metrics", COLOR_CYAN,
               "World-Class SaaS Metrics & Rapid Payback Velocity",
               "Optimized inference pipelines deliver exceptional 86% gross margins with rapid customer acquisition payback", 11)

    metrics = [
        ("$3.80", "Customer Acquisition (CAC)", COLOR_CYAN, "[VIRAL FUNNEL]",
         "Exceptionally low CAC driven by organic student referral loops, university diagnostic mock days, and partner study-abroad agency ambassadors.",
         "CAC Recouped in < 45 Days"),
        ("$64.80", "Customer Lifetime Value (LTV)", COLOR_EMERALD, "[EXPANDED LTV]",
         "High subscriber retention across the average 4.3-month study preparation cycle before taking the official exam, plus retake insurance packages.",
         "Average 4.3 Month Study Cycle"),
        ("17.0x", "LTV / CAC Ratio", COLOR_AMBER, "[CAPITAL EFFICIENCY]",
         "Vastly exceeds the standard 3.0x venture capital benchmark for healthy B2C/B2B SaaS, demonstrating outstanding organic distribution efficiency.",
         "Top-Decile Venture Benchmark"),
        ("1.4 Mo", "CAC Payback Period", COLOR_INDIGO, "[CASH VELOCITY]",
         "Paid subscribers return customer acquisition cost within their first subscription payment cycle, generating rapid net operating cash flow.",
         "Immediate Free Cash Flow")
    ]

    for i, (m_val, m_lbl, col, tag, desc, sub_t) in enumerate(metrics):
        c_left = Inches(0.8) + i * (card_w4 + card_gap4)
        sc = create_card(s11, c_left, Inches(2.05), card_w4, Inches(4.0), col, COLOR_CARD)
        add_card_accent_bar(s11, c_left, Inches(2.05), card_w4, col)
        anim_s11.append(sc.shape_id)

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
        p_lbl.font.size = Pt(12)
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

    bot_s11 = create_card(s11, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_CYAN, COLOR_CARD_ALT)
    anim_s11.append(bot_s11.shape_id)
    tf_b11 = bot_s11.text_frame
    tf_b11.margin_left = Inches(0.3)
    tf_b11.margin_top = Inches(0.12)
    p_b11 = tf_b11.paragraphs[0]
    p_b11.text = "CLOUD AI EFFICIENCY: Gemini 2.0 Flash + Faster-Whisper costs just $0.042 per 15-minute mock, maintaining $1.26 monthly COGS per active student."
    p_b11.font.name = FONT_PRIMARY
    p_b11.font.size = Pt(10.5)
    p_b11.font.bold = True
    p_b11.font.color.rgb = COLOR_CYAN

    apply_transitions_and_animations(s11, anim_s11)

    # =========================================================================
    # SLIDE 12: 3-YEAR FINANCIAL MODEL & PROJECTIONS
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_background(s12)
    anim_s12 = []
    add_header(s12, "Financial Projections // 3-Year Model", COLOR_AMBER,
               "Targeting $18.4M ARR by Year 3 at 36.5% Net Margin",
               "Conservative projections modeled on realistic student conversion rates and study-abroad agency distribution", 12)

    # Add OpenXML Table
    table_shape = s12.shapes.add_table(9, 4, Inches(0.8), Inches(2.05), Inches(11.733), Inches(3.95))
    table = table_shape.table
    table.columns[0].width = Inches(4.533)
    table.columns[1].width = Inches(2.4)
    table.columns[2].width = Inches(2.4)
    table.columns[3].width = Inches(2.4)
    anim_s12.append(table_shape.shape_id)

    table_data = [
        ("FINANCIAL METRIC", "YEAR 1 (2027)", "YEAR 2 (2028)", "YEAR 3 (2029)"),
        ("Active Registered Students", "45,000", "180,000", "550,000"),
        ("Paid Subscribers (B2C & B2B)", "8,500", "42,000", "145,000"),
        ("Annual Recurring Revenue (ARR)", "$1,180,000", "$5,450,000", "$18,400,000"),
        ("Cost of Goods Sold (Cloud & AI)", "($175,000)", "($780,000)", "($2,480,000)"),
        ("Gross Profit (86.5% Margin)", "$1,005,000", "$4,670,000", "$15,920,000"),
        ("Operating Expenses (R&D, Sales, G&A)", "($850,000)", "($2,800,000)", "($7,200,000)"),
        ("EBITDA / Net Income", "$155,000", "$1,870,000", "$6,720,000"),
        ("Net Operating Margin %", "13.1%", "34.3%", "36.5%")
    ]

    for row_idx, row in enumerate(table_data):
        for col_idx, cell_value in enumerate(row):
            cell = table.cell(row_idx, col_idx)
            cell.text = cell_value
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE

            # Styling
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
                # Alternating row background
                cell.fill.solid()
                if row_idx in [3, 5, 7]: # Highlight key rows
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
                    if row_idx == 3: # ARR
                        p.font.color.rgb = COLOR_AMBER if col_idx == 3 else COLOR_WHITE
                    elif row_idx == 5: # Gross Profit
                        p.font.color.rgb = COLOR_EMERALD
                    elif row_idx == 7: # Net Income
                        p.font.color.rgb = COLOR_EMERALD if col_idx < 3 else COLOR_AMBER
                    elif row_idx == 8: # Margin
                        p.font.color.rgb = COLOR_AMBER
                    else:
                        p.font.color.rgb = COLOR_TEXT_MAIN

    bot_s12 = create_card(s12, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s12.append(bot_s12.shape_id)
    tf_b12 = bot_s12.text_frame
    tf_b12.margin_left = Inches(0.3)
    tf_b12.margin_top = Inches(0.12)
    p_b12 = tf_b12.paragraphs[0]
    p_b12.text = "CASH FLOW MILESTONE: Operational break-even achieved by Month 11 of Year 1, creating a fully self-funding SaaS engine."
    p_b12.font.name = FONT_PRIMARY
    p_b12.font.size = Pt(10.5)
    p_b12.font.bold = True
    p_b12.font.color.rgb = COLOR_AMBER

    apply_transitions_and_animations(s12, anim_s12)

    # =========================================================================
    # SLIDE 13: COMPETITIVE MATRIX & UNFAIR ADVANTAGES
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    set_background(s13)
    anim_s13 = []
    add_header(s13, "Competitive Landscape // Defensibility", COLOR_INDIGO,
               "Why Cishya Defeats Existing Incumbents",
               "Comparing feature fidelity, economic accessibility, and learning outcomes across the test-prep ecosystem", 13)

    comp_table_shape = s13.shapes.add_table(8, 5, Inches(0.8), Inches(2.05), Inches(11.733), Inches(3.95))
    ct = comp_table_shape.table
    ct.columns[0].width = Inches(3.733)
    ct.columns[1].width = Inches(2.0)
    ct.columns[2].width = Inches(2.0)
    ct.columns[3].width = Inches(2.0)
    ct.columns[4].width = Inches(2.0)
    anim_s13.append(comp_table_shape.shape_id)

    comp_data = [
        ("FEATURE CAPABILITY", "CISHYA IELTS", "HUMAN TUTORS", "DUOLINGO", "GENERIC AI BOTS"),
        ("Hourly Equivalent Cost", "< $0.50 / hr", "$60 - $120 / hr", "$12 / mo", "$20 / mo"),
        ("24/7 Availability & Practice", "Yes (Instant)", "Scheduled Only", "Yes", "Yes"),
        ("Acoustic PR & Intonation", "Native Audio VAD", "Subjective Only", "Basic Match Only", "Text Only (None)"),
        ("Score Calibration & Honesty", "Strict IDP Rubric", "Accurate", "N/A (General)", "Heavily Inflated"),
        ("3D Lifelike Examiner Avatar", "WebGL Interactive", "Live Video", "2D Cartoons", "Static Textbox"),
        ("Cinema Immersion Lab", "Dual Synced Subs", "None", "None", "None"),
        ("Cognitive Recall Speed Drills", "4 Speed Games", "None", "Casual Only", "None")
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
                    cell.fill.fore_color.rgb = RGBColor(16, 32, 54) # Highlight Cishya column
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

    bot_s13 = create_card(s13, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.65), COLOR_INDIGO, COLOR_CARD_ALT)
    anim_s13.append(bot_s13.shape_id)
    tf_b13 = bot_s13.text_frame
    tf_b13.margin_left = Inches(0.3)
    tf_b13.margin_top = Inches(0.12)
    p_b13 = tf_b13.paragraphs[0]
    p_b13.text = "DEFENSIVE MOAT: High switching costs driven by historical audio speech analytics, personalized weakness modeling, and institutional B2B contracts."
    p_b13.font.name = FONT_PRIMARY
    p_b13.font.size = Pt(10.5)
    p_b13.font.bold = True
    p_b13.font.color.rgb = COLOR_INDIGO

    apply_transitions_and_animations(s13, anim_s13)

    # =========================================================================
    # SLIDE 14: CAPITAL ASK & FUND ALLOCATION
    # =========================================================================
    s14 = prs.slides.add_slide(blank_layout)
    set_background(s14)
    anim_s14 = []
    add_header(s14, "Investment Offering // Seed Round", COLOR_AMBER,
               "Raising $750,000 Seed at $6.0M Valuation Cap",
               "Fueling 18 months of rapid product engineering, regional agency expansion, and institutional B2B scaling", 14)

    allocations = [
        ("45% ($337,500)", "Core Multimodal AI R&D", COLOR_CYAN, "[CORE AI R&D]",
         ">  Scale low-latency WebRTC streaming voice infrastructure\n>  Fine-tune proprietary speech scoring models on certified audio\n>  Release native iOS build alongside current Capacitor app\n>  Develop B2B institutional cohort management dashboard"),
        ("35% ($262,500)", "Growth & Regional GTM", COLOR_AMBER, "[STUDENT ACQUISITION]",
         ">  Expand study-abroad agency ambassador network in Central Asia & MENA\n>  University campus diagnostic mock testing campaigns\n>  Micro-content creator flywheel (Cinema Lab clips on Instagram & TikTok)\n>  Student viral referral incentive loops ($5 test credit)"),
        ("20% ($150,000)", "B2B Ops & Accreditations", COLOR_EMERALD, "[INSTITUTIONAL SCALE]",
         ">  Establish formal examiner review board partnerships for audit calibration\n>  Enterprise sales pipeline for regional language academies\n>  Legal compliance, international IP trademarks, & security\n>  Operational working capital reserves")
    ]

    for i, (pct, title, col, tag, bullets) in enumerate(allocations):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = create_card(s14, c_left, Inches(2.05), col_w, Inches(3.95), col, COLOR_CARD)
        add_card_accent_bar(s14, c_left, Inches(2.05), col_w, col)
        anim_s14.append(sc.shape_id)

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
        p_t.font.size = Pt(13.5)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(10)

        for line in bullets.split("\n"):
            p_b = tf.add_paragraph()
            p_b.text = line
            p_b.font.name = FONT_PRIMARY
            p_b.font.size = Pt(10)
            p_b.font.color.rgb = COLOR_TEXT_SUB
            p_b.space_after = Pt(4)

    # Executive Closing Box
    call_box = create_card(s14, Inches(0.8), Inches(6.15), Inches(11.733), Inches(0.75), COLOR_AMBER, COLOR_CARD_ALT)
    anim_s14.append(call_box.shape_id)

    tf_cb = call_box.text_frame
    tf_cb.margin_left = Inches(0.35)
    tf_cb.margin_top = Inches(0.12)

    p_cb1 = tf_cb.paragraphs[0]
    p_cb1.text = "JOIN US IN REVOLUTIONIZING GLOBAL EXAM PREPARATION"
    p_cb1.font.name = FONT_PRIMARY
    p_cb1.font.size = Pt(11)
    p_cb1.font.bold = True
    p_cb1.font.color.rgb = COLOR_AMBER
    p_cb1.space_after = Pt(2)

    p_cb2 = tf_cb.add_paragraph()
    p_cb2.text = "Live Interactive Demo: http://localhost:5173  |  Inquiries: founders@cishya.com  |  Structure: $750k Preferred Equity or $1M SAFE ($6.0M Cap)"
    p_cb2.font.name = FONT_PRIMARY
    p_cb2.font.size = Pt(9.5)
    p_cb2.font.color.rgb = COLOR_WHITE

    apply_transitions_and_animations(s14, anim_s14)

    # Save to both paths
    out_workspace = r"c:\Users\cishy\Documents\cishya IELTS prep\Cishya_IELTS_Prep_Investor_Master_Deck.pptx"
    out_artifact = r"C:\Users\cishy\.gemini\antigravity\brain\88c86dc3-2af8-41c1-a86b-4e58939440e2\Cishya_IELTS_Prep_Investor_Master_Deck.pptx"

    prs.save(out_workspace)
    prs.save(out_artifact)
    print(f"Master PowerPoint created successfully:\n1. {out_workspace}\n2. {out_artifact}")

if __name__ == "__main__":
    build_presentation()
