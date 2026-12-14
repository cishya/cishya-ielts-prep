import os
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml import parse_xml

# Color Palette Constants
COLOR_BG = RGBColor(7, 10, 19)          # Deep Midnight Obsidian
COLOR_CARD = RGBColor(15, 23, 42)        # Glassmorphic Slate Card
COLOR_CARD_BORDER = RGBColor(30, 41, 59) # Slate Border
COLOR_WHITE = RGBColor(255, 255, 255)
COLOR_TEXT_SUB = RGBColor(148, 163, 184) # Slate Muted
COLOR_CYAN = RGBColor(56, 189, 248)      # Electric Cyan
COLOR_INDIGO = RGBColor(99, 102, 241)    # Royal Indigo
COLOR_AMBER = RGBColor(245, 158, 11)     # Radiant Gold
COLOR_EMERALD = RGBColor(16, 185, 129)   # Mint Emerald
COLOR_ROSE = RGBColor(244, 63, 94)       # Crimson Rose
COLOR_DARK_BOX = RGBColor(10, 15, 30)

def create_deck():
    prs = pptx.Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    def set_slide_background(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = COLOR_BG
        bg.line.fill.background()
        return bg

    def add_slide_header(slide, badge_text, badge_color, title_text, subtitle_text, slide_num):
        # Header Badge Pill
        badge_w = Inches(len(badge_text) * 0.12 + 0.6)
        badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.45), badge_w, Inches(0.36))
        badge.fill.solid()
        badge.fill.fore_color.rgb = COLOR_CARD
        badge.line.color.rgb = badge_color
        badge.line.width = Pt(1)
        tf = badge.text_frame
        tf.word_wrap = False
        p = tf.paragraphs[0]
        p.text = badge_text.upper()
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = badge_color
        p.alignment = PP_ALIGN.CENTER

        # Slide Number Indicator
        num_box = slide.shapes.add_textbox(Inches(11.5), Inches(0.45), Inches(1.0), Inches(0.35))
        tf_num = num_box.text_frame
        p_num = tf_num.paragraphs[0]
        p_num.text = f"{slide_num:02d} / 14"
        p_num.font.size = Pt(11)
        p_num.font.bold = True
        p_num.font.color.rgb = COLOR_TEXT_SUB
        p_num.alignment = PP_ALIGN.RIGHT

        # Main Title & Subtitle Box
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.88), Inches(11.733), Inches(0.95))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        tf_title.margin_left = tf_title.margin_top = tf_title.margin_right = tf_title.margin_bottom = 0
        
        p1 = tf_title.paragraphs[0]
        p1.text = title_text
        p1.font.size = Pt(24)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_WHITE
        p1.space_after = Pt(3)

        p2 = tf_title.add_paragraph()
        p2.text = subtitle_text
        p2.font.size = Pt(12.5)
        p2.font.color.rgb = COLOR_TEXT_SUB

    def apply_transition_and_animation(slide, animated_shape_ids):
        # 1. Slide Fade Transition
        trans_xml = '<p:transition xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" spd="med"><p:fade/></p:transition>'
        slide.element.append(parse_xml(trans_xml))

        # 2. Sequential Entrance Animations on Click / After Previous
        if not animated_shape_ids:
            return

        child_par_xml = ""
        current_id = 10
        for idx, sp_id in enumerate(animated_shape_ids):
            delay_ms = 0 if idx == 0 else 150
            child_par_xml += f'''
            <p:par>
              <p:cTn id="{current_id}" fill="hold">
                <p:stCondLst>
                  <p:cond delay="{delay_ms}"/>
                </p:stCondLst>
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
                      <p:cTn id="{current_id + 2}" dur="350"/>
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
    set_slide_background(s1)
    anim_s1 = []

    # Main Brand Card
    c1 = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.8), Inches(11.733), Inches(4.2))
    c1.fill.solid()
    c1.fill.fore_color.rgb = COLOR_CARD
    c1.line.color.rgb = COLOR_CYAN
    c1.line.width = Pt(1.5)
    anim_s1.append(c1.shape_id)

    tf1 = c1.text_frame
    tf1.word_wrap = True
    tf1.margin_left = tf1.margin_right = Inches(0.6)
    tf1.margin_top = Inches(0.5)

    p = tf1.paragraphs[0]
    p.text = "CISHYA IELTS PREP"
    p.font.size = Pt(38)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p.space_after = Pt(8)

    p2 = tf1.add_paragraph()
    p2.text = "The Next-Generation Multimodal AI Platform for Band 7.5+ IELTS Acceleration"
    p2.font.size = Pt(20)
    p2.font.bold = True
    p2.font.color.rgb = COLOR_WHITE
    p2.space_after = Pt(14)

    p3 = tf1.add_paragraph()
    p3.text = "Democratizing institutional-grade Cambridge examination coaching through sub-second voice AI, raw acoustic intonation analysis, 3D WebGL examiners, and cultural media immersion."
    p3.font.size = Pt(13)
    p3.font.color.rgb = COLOR_TEXT_SUB
    p3.space_after = Pt(18)

    p4 = tf1.add_paragraph()
    p4.text = "CONFIDENTIAL PITCH DECK  ·  SEED CAPITAL ROUND: $750,000  ·  OCTOBER 2026"
    p4.font.size = Pt(10.5)
    p4.font.bold = True
    p4.font.color.rgb = COLOR_AMBER

    # 4 Bottom Stat Metric Cards
    metrics_s1 = [
        ("$9.4B", "Global Test-Prep TAM by 2028", COLOR_CYAN),
        ("4.2M+", "Annual IELTS & High-Stakes Candidates", COLOR_AMBER),
        ("17.0x", "Target LTV/CAC Unit Economics Ratio", COLOR_EMERALD),
        ("Zero Inflation", "Calibrated IDP/British Council Rubric", COLOR_INDIGO)
    ]
    card_w = Inches(2.78)
    card_gap = Inches(0.2)
    card_top = Inches(5.25)
    for i, (m_val, m_lbl, m_col) in enumerate(metrics_s1):
        m_left = Inches(0.8) + i * (card_w + card_gap)
        sc = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, m_left, card_top, card_w, Inches(1.6))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_DARK_BOX
        sc.line.color.rgb = m_col
        sc.line.width = Pt(1)
        anim_s1.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_top = Inches(0.3)
        tf.margin_left = tf.margin_right = Inches(0.25)
        p = tf.paragraphs[0]
        p.text = m_val
        p.font.size = Pt(22)
        p.font.bold = True
        p.font.color.rgb = m_col
        p.alignment = PP_ALIGN.CENTER
        p.space_after = Pt(4)

        p_sub = tf.add_paragraph()
        p_sub.text = m_lbl
        p_sub.font.size = Pt(10.5)
        p_sub.font.color.rgb = COLOR_TEXT_SUB
        p_sub.alignment = PP_ALIGN.CENTER

    apply_transition_and_animation(s1, anim_s1)

    # =========================================================================
    # SLIDE 2: THE PROBLEM
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_background(s2)
    anim_s2 = []
    add_slide_header(s2, "Market Pain Points", COLOR_ROSE,
                     "The High-Stakes Bottleneck in Global IELTS Preparation",
                     "Why 73% of aspirational candidates fail to achieve their required 7.5+ Band score", 2)

    problems = [
        ("The Human Tutor Paywall", "💸", COLOR_ROSE,
         "1-on-1 tutoring with certified native British/Australian examiners costs $40 to $120 per hour. Over 85% of aspirational students in Central Asia, CIS, and South Asia cannot afford regular mock drills, creating massive socioeconomic inequality in university admissions."),
        ("Speaking Anxiety & Cognitive Paralysis", "😰", COLOR_AMBER,
         "Traditional students study quietly with textbooks and memorized templates. Under intense real exam conditions and direct eye contact with an examiner, cognitive overload causes fatal hesitation, panic pauses, and sudden vocabulary freeze in Speaking Parts 2 & 3."),
        ("Flawed AI Feedback Inflation", "📉", COLOR_CYAN,
         "Generic language apps use superficial text-based LLMs that flatter students with inflated 'Band 8.0' ratings to maintain retention. Students arrive on test day with false confidence, only to score Band 6.0 and lose university scholarships and visa eligibility.")
    ]

    col_w = Inches(3.77)
    col_gap = Inches(0.2)
    for i, (p_title, p_ico, p_color, p_desc) in enumerate(problems):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), col_w, Inches(4.1))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = p_color
        sc.line.width = Pt(1.2)
        anim_s2.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.4)

        p_ico_p = tf.paragraphs[0]
        p_ico_p.text = p_ico
        p_ico_p.font.size = Pt(28)
        p_ico_p.space_after = Pt(8)

        p_t = tf.add_paragraph()
        p_t.text = p_title
        p_t.font.size = Pt(16)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(12)

        p_d = tf.add_paragraph()
        p_d.text = p_desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = COLOR_TEXT_SUB

    # Bottom Callout Bar
    callout = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(6.38), Inches(11.733), Inches(0.65))
    callout.fill.solid()
    callout.fill.fore_color.rgb = COLOR_DARK_BOX
    callout.line.color.rgb = COLOR_ROSE
    callout.line.width = Pt(1)
    anim_s2.append(callout.shape_id)

    tf_c = callout.text_frame
    tf_c.margin_top = Inches(0.12)
    p_c = tf_c.paragraphs[0]
    p_c.text = "⚠️ THE CONSEQUENCE: High repeat exam costs ($250 per attempt), lost academic years, and 64% student prep dropout rates."
    p_c.font.size = Pt(11)
    p_c.font.bold = True
    p_c.font.color.rgb = COLOR_ROSE
    p_c.alignment = PP_ALIGN.CENTER

    apply_transition_and_animation(s2, anim_s2)

    # =========================================================================
    # SLIDE 3: MARKET OPPORTUNITY (TAM/SAM/SOM)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_background(s3)
    anim_s3 = []
    add_slide_header(s3, "Market Sizing", COLOR_AMBER,
                     "Massive High-Stakes English Test-Prep Market",
                     "English certification is non-discretionary for global education, healthcare, and immigration", 3)

    tam_boxes = [
        ("$9.4 Billion", "TOTAL ADDRESSABLE MARKET (TAM)", COLOR_CYAN,
         "Global English test-prep market by 2028 (14.8% CAGR). Driven by international university enrollment, nursing/medical licensure, and government immigration mandates."),
        ("$2.6 Billion", "SERVICEABLE ADDRESSABLE MARKET (SAM)", COLOR_AMBER,
         "Digital & mobile test-prep spending across primary non-native regions: Central Asia, CIS, South Asia (India, Pakistan), Middle East, and Southeast Asia."),
        ("$48 Million", "SERVICEABLE OBTAINABLE MARKET (SOM)", COLOR_EMERALD,
         "Immediate beachhead capturing 250,000 active test takers across Uzbekistan, Kazakhstan, Azerbaijan, and Turkey (fastest growing per-capita IELTS adoption).")
    ]

    for i, (t_val, t_title, t_col, t_desc) in enumerate(tam_boxes):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), col_w, Inches(3.6))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = t_col
        sc.line.width = Pt(1.2)
        anim_s3.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.35)

        p = tf.paragraphs[0]
        p.text = t_val
        p.font.size = Pt(28)
        p.font.bold = True
        p.font.color.rgb = t_col
        p.space_after = Pt(4)

        p_t = tf.add_paragraph()
        p_t.text = t_title
        p_t.font.size = Pt(11)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(12)

        p_d = tf.add_paragraph()
        p_d.text = t_desc
        p_d.font.size = Pt(11.5)
        p_d.font.color.rgb = COLOR_TEXT_SUB

    # Bottom Tailwind Bar
    tw = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(5.95), Inches(11.733), Inches(1.05))
    tw.fill.solid()
    tw.fill.fore_color.rgb = COLOR_DARK_BOX
    tw.line.color.rgb = COLOR_CARD_BORDER
    anim_s3.append(tw.shape_id)

    tf_tw = tw.text_frame
    tf_tw.margin_top = Inches(0.18)
    tf_tw.margin_left = Inches(0.35)
    p_tw1 = tf_tw.paragraphs[0]
    p_tw1.text = "🚀 MACRO GROWTH DRIVERS & TAILWINDS"
    p_tw1.font.size = Pt(11)
    p_tw1.font.bold = True
    p_tw1.font.color.rgb = COLOR_AMBER
    p_tw1.space_after = Pt(3)

    p_tw2 = tf_tw.add_paragraph()
    p_tw2.text = "1. Government presidential scholarships (El-Yurt Umidi, Bolashak) requiring Band 7.5+  ·  2. Healthcare worker migration to NHS & US  ·  3. Digital test adoption accelerating past legacy physical cram-schools."
    p_tw2.font.size = Pt(11)
    p_tw2.font.color.rgb = COLOR_TEXT_SUB

    apply_transition_and_animation(s3, anim_s3)

    # =========================================================================
    # SLIDE 4: THE SOLUTION — CISHYA PLATFORM
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_background(s4)
    anim_s4 = []
    add_slide_header(s4, "The Solution", COLOR_CYAN,
                     "Cishya IELTS Prep: The 24/7 Multimodal Exam Gym",
                     "A holistic, interconnected training suite covering all 4 exam skills with zero score inflation", 4)

    pillars = [
        ("Authentic Speaking Studio & Mocks", "🎙️", COLOR_CYAN,
         "Full 3-part diagnostic speaking exam simulating real Cambridge examination room pressure with strict zero-inflation scoring across FC, LR, GRA, and Pronunciation."),
        ("3D AI Speaking Partner (Evelyn)", "🤖", COLOR_INDIGO,
         "Real-time interactive WebGL avatar examiner with sub-second Silero VAD turn-around, spontaneous follow-up questions, and natural facial cadence."),
        ("Acoustic Intonation Mirror", "📈", COLOR_EMERALD,
         "Live pitch melody curve graphing candidate vocal cadence against native speakers to cure flat monotone delivery and unnatural clause pausing."),
        ("Cinema & Media Immersion Hub", "🎬", COLOR_AMBER,
         "Full movie scenes, TED Talks, BBC 6-Minute English, and 3D arcade games with interactive synchronized transcripts and live vocal shadowing.")
    ]

    p_w = Inches(5.72)
    p_h = Inches(2.25)
    for i, (p_t, p_ico, p_col, p_desc) in enumerate(pillars):
        row = i // 2
        col = i % 2
        c_left = Inches(0.8) + col * (p_w + Inches(0.29))
        c_top = Inches(2.1) + row * (p_h + Inches(0.25))

        sc = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, c_top, p_w, p_h)
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = p_col
        sc.line.width = Pt(1.2)
        anim_s4.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.25)

        p = tf.paragraphs[0]
        p.text = f"{p_ico}  {p_t}"
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE
        p.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = p_desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = COLOR_TEXT_SUB

    apply_transition_and_animation(s4, anim_s4)

    # =========================================================================
    # SLIDE 5: MULTIMODAL VOICE AI ARCHITECTURE & MOAT
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_background(s5)
    anim_s5 = []
    add_slide_header(s5, "Technological Moat", COLOR_INDIGO,
                     "Proprietary Multimodal Audio Architecture",
                     "Eliminating speech-to-text fidelity loss through raw acoustic waveform ingestion", 5)

    steps = [
        ("1. Web Audio API", "Client Waveform", COLOR_CYAN, "Lossless floating-point audio buffer captured at 48kHz with volume auto-normalization and noise gating."),
        ("2. Silero VAD v5", "Pause Profiler", COLOR_INDIGO, "50ms speech activity categorization: separates natural thinking pauses from severe hesitation blocks."),
        ("3. faster-whisper", "Word Timestamps", COLOR_EMERALD, "Word-level timestamp synchronization (±50ms) to compute exact WPM, false starts, and speech repetitions."),
        ("4. Gemini Multimodal", "Acoustic Scrutiny", COLOR_AMBER, "Direct raw audio ingestion analyzing syllable stress, intonation contours, and phoneme clarity."),
        ("5. Calibration Gate", "Zero Inflation", COLOR_ROSE, "Deterministic rubric engine (ieltsFeedbackEngine.js) strictly enforcing British Council descriptors.")
    ]

    step_w = Inches(2.22)
    step_gap = Inches(0.15)
    for i, (s_title, s_sub, s_col, s_desc) in enumerate(steps):
        s_left = Inches(0.8) + i * (step_w + step_gap)
        sc = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, s_left, Inches(2.1), step_w, Inches(3.7))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = s_col
        sc.line.width = Pt(1.2)
        anim_s5.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.2)
        tf.margin_top = Inches(0.3)

        p = tf.paragraphs[0]
        p.text = s_title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = s_col
        p.space_after = Pt(2)

        p_sub = tf.add_paragraph()
        p_sub.text = s_sub
        p_sub.font.size = Pt(10.5)
        p_sub.font.bold = True
        p_sub.font.color.rgb = COLOR_WHITE
        p_sub.space_after = Pt(10)

        p_d = tf.add_paragraph()
        p_d.text = s_desc
        p_d.font.size = Pt(11)
        p_d.font.color.rgb = COLOR_TEXT_SUB

    # Bottom Architecture Summary
    bot_box = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(6.05), Inches(11.733), Inches(0.95))
    bot_box.fill.solid()
    bot_box.fill.fore_color.rgb = COLOR_DARK_BOX
    bot_box.line.color.rgb = COLOR_INDIGO
    bot_box.line.width = Pt(1)
    anim_s5.append(bot_box.shape_id)

    tf_b = bot_box.text_frame
    tf_b.margin_top = Inches(0.15)
    tf_b.margin_left = Inches(0.3)
    p_b1 = tf_b.paragraphs[0]
    p_b1.text = "🛡️ WHY COMPETITORS CANNOT EASILY COPY THIS:"
    p_b1.font.size = Pt(11)
    p_b1.font.bold = True
    p_b1.font.color.rgb = COLOR_CYAN
    p_b1.space_after = Pt(2)

    p_b2 = tf_b.add_paragraph()
    p_b2.text = "Traditional wrappers transcribe speech to text first, discarding 100% of pronunciation, intonation, and rhythm. Cishya operates directly on the acoustic audio stream, enabling authentic Band 9 pronunciation assessments."
    p_b2.font.size = Pt(11)
    p_b2.font.color.rgb = COLOR_TEXT_SUB

    apply_transition_and_animation(s5, anim_s5)

    # =========================================================================
    # SLIDE 6: SPEAKING STUDIO & DIAGNOSTIC MOCK EXAM
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_background(s6)
    anim_s6 = []
    add_slide_header(s6, "Core Assessment Module", COLOR_CYAN,
                     "Speaking Studio & Institutional Mock Exams",
                     "Official 3-part Cambridge test simulation with rigorous evidence-based scoring", 6)

    criteria = [
        ("Fluency & Coherence (FC)", COLOR_CYAN,
         "• Exact WPM speaking rate (100–155 target)\n• Pause length categorization (Silero VAD)\n• Discourse markers: contrast, causal, opinion\n• Repetition & filler rate penalties"),
        ("Lexical Resource (LR)", COLOR_AMBER,
         "• Type-Token Ratio (TTR) on content words\n• Band 8+ academic collocation detector\n• Basic word overuse flag (very, good, nice)\n• Automatic Band 6-to-8+ upgrade suggestions"),
        ("Grammatical Range (GRA)", COLOR_INDIGO,
         "• Complex clause frequency (conditionals, passive)\n• Automated subject-verb agreement checks\n• Tense consistency (past simple vs perfect)\n• Sentence variety & mean clause length"),
        ("Pronunciation (PR)", COLOR_EMERALD,
         "• Word stress & sentence stress rhythm\n• Intelligibility index & phoneme analysis\n• Connected speech: linking, intrusion, elision\n• Accent neutrality: zero bias against non-native")
    ]

    c_w = Inches(2.78)
    for i, (c_name, c_col, c_bullets) in enumerate(criteria):
        c_left = Inches(0.8) + i * (c_w + Inches(0.2))
        sc = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), c_w, Inches(3.7))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = c_col
        sc.line.width = Pt(1.2)
        anim_s6.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.25)
        tf.margin_top = Inches(0.3)

        p = tf.paragraphs[0]
        p.text = c_name
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = c_col
        p.space_after = Pt(12)

        for line in c_bullets.split("\n"):
            p_b = tf.add_paragraph()
            p_b.text = line
            p_b.font.size = Pt(11)
            p_b.font.color.rgb = COLOR_TEXT_SUB
            p_b.space_after = Pt(4)

    # Diagnostic Certificate Box
    cert = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(6.05), Inches(11.733), Inches(0.95))
    cert.fill.solid()
    cert.fill.fore_color.rgb = COLOR_DARK_BOX
    cert.line.color.rgb = COLOR_CYAN
    cert.line.width = Pt(1)
    anim_s6.append(cert.shape_id)

    tf_cert = cert.text_frame
    tf_cert.margin_top = Inches(0.15)
    tf_cert.margin_left = Inches(0.3)
    p_c1 = tf_cert.paragraphs[0]
    p_c1.text = "📜 VERIFIABLE DIAGNOSTIC CERTIFICATE & EVIDENCE DEFENSE:"
    p_c1.font.size = Pt(11)
    p_c1.font.bold = True
    p_c1.font.color.rgb = COLOR_CYAN
    p_c1.space_after = Pt(2)

    p_c2 = tf_cert.add_paragraph()
    p_c2.text = "Every assessed answer generates an examiner feedback report linking exact speech quotes to official band descriptors, generating a branded PDF Diagnostic Certificate that students share virally."
    p_c2.font.size = Pt(11)
    p_c2.font.color.rgb = COLOR_TEXT_SUB

    apply_transition_and_animation(s6, anim_s6)

    # =========================================================================
    # SLIDE 7: 3D AI SPEAKING PARTNER
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_background(s7)
    anim_s7 = []
    add_slide_header(s7, "Interactive AI Partner", COLOR_INDIGO,
                     "3D WebGL Examiner Avatars: Conquering Speaking Anxiety",
                     "Sub-second voice turn-taking and multi-persona examiner gauntlet", 7)

    personas = [
        ("Evelyn (Oxford RP)", "👩‍🏫", COLOR_CYAN,
         "Standard British Received Pronunciation. Encouraging yet academically rigorous. Ideal for building fundamental Part 2 structure and conversational confidence."),
        ("David Ross (British Examiner)", "👨‍⚖️", COLOR_AMBER,
         "Strict, formal Cambridge veteran. Pushes candidates with deep, rapid Part 3 follow-ups, challenging abstract assumptions and detecting memorized scripts."),
        ("Sarah Bennett (Australian)", "👩‍🔬", COLOR_EMERALD,
         "Contemporary fast-paced Australian accent. Focuses on natural idioms, casual discourse markers, and real-time interruption handling under time pressure.")
    ]

    for i, (p_name, p_ico, p_col, p_desc) in enumerate(personas):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), col_w, Inches(3.6))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = p_col
        sc.line.width = Pt(1.2)
        anim_s7.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.35)

        p = tf.paragraphs[0]
        p.text = p_ico
        p.font.size = Pt(30)
        p.space_after = Pt(8)

        p_t = tf.add_paragraph()
        p_t.text = p_name
        p_t.font.size = Pt(16)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(10)

        p_d = tf.add_paragraph()
        p_d.text = p_desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = COLOR_TEXT_SUB

    # Bottom Tech Spec Box
    ts = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(5.95), Inches(11.733), Inches(1.05))
    ts.fill.solid()
    ts.fill.fore_color.rgb = COLOR_DARK_BOX
    ts.line.color.rgb = COLOR_INDIGO
    anim_s7.append(ts.shape_id)

    tf_ts = ts.text_frame
    tf_ts.margin_top = Inches(0.18)
    tf_ts.margin_left = Inches(0.35)
    p_ts1 = tf_ts.paragraphs[0]
    p_ts1.text = "⚡ REAL-TIME 3D GRAPHICS & VAD ORCHESTRATION"
    p_ts1.font.size = Pt(11)
    p_ts1.font.bold = True
    p_ts1.font.color.rgb = COLOR_INDIGO
    p_ts1.space_after = Pt(2)

    p_ts2 = tf_ts.add_paragraph()
    p_ts2.text = "Built on Three.js WebGL with dynamic lip-sync, subtle eye blinking, and realistic head nodding. The candidate feels the genuine psychological presence of an examiner in the room."
    p_ts2.font.size = Pt(11)
    p_ts2.font.color.rgb = COLOR_TEXT_SUB

    apply_transition_and_animation(s7, anim_s7)

    # =========================================================================
    # SLIDE 8: ACOUSTIC INTONATION MIRROR & SHADOWING LAB
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_background(s8)
    anim_s8 = []
    add_slide_header(s8, "Pronunciation Engine", COLOR_EMERALD,
                     "Acoustic Intonation Mirror & Shadowing Gym",
                     "Curing flat monotone speech and incorrect sentence stress through visual feedback", 8)

    shadow_features = [
        ("Visual Pitch Curve Graphs", "📈", COLOR_CYAN,
         "Candidates see their voice frequency contour plotted directly on top of native speaker pitch curves. Immediately highlights where they fail to raise intonation for lists or drop for statements."),
        ("Phoneme & Connected Speech Gym", "🧩", COLOR_EMERALD,
         "Isolates challenging English phonemes (th, v/w, short vs long vowels). Trains vital connected speech rules: consonant-vowel linking, weak forms (schwa /ə/), and intrusive 'r' sounds."),
        ("60s Fluency Survival Mode", "⚡", COLOR_AMBER,
         "A high-stakes vocal stamina game against a 60-second sudden-death countdown. Trains candidates to maintain continuous speech flow without stalling or falling back to filler words."),
        ("Native Accent Switching", "🎙️", COLOR_INDIGO,
         "Users switch practice audio between British RP, General American, and Australian English, preparing their ear for any accent in IELTS Listening and Speaking.")
    ]

    for i, (f_t, f_ico, f_col, f_desc) in enumerate(shadow_features):
        row = i // 2
        col = i % 2
        c_left = Inches(0.8) + col * (p_w + Inches(0.29))
        c_top = Inches(2.1) + row * (p_h + Inches(0.25))

        sc = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, c_top, p_w, p_h)
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = f_col
        sc.line.width = Pt(1.2)
        anim_s8.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.25)

        p = tf.paragraphs[0]
        p.text = f"{f_ico}  {f_t}"
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE
        p.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = f_desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = COLOR_TEXT_SUB

    apply_transition_and_animation(s8, anim_s8)

    # =========================================================================
    # SLIDE 9: WRITING, READING & LISTENING ENGINES
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_background(s9)
    anim_s9 = []
    add_slide_header(s9, "Full 4-Skill Suite", COLOR_AMBER,
                     "Comprehensive Writing, Reading & Listening Engines",
                     "Moving beyond speaking into a complete, Cambridge-aligned exam prep platform", 9)

    skills = [
        ("Writing Evaluator (Task 1 & 2)", "✍️", COLOR_AMBER,
         "• Task Achievement & Coherence scoring\n• Word count tracker & paragraph analyzer\n• Lexical Transformer: Rewrites Band 6.0 sentences into Band 8.5+ academic prose\n• Grammar Coach: Identifies recurring syntax errors"),
        ("Cambridge Reading Simulator", "📖", COLOR_CYAN,
         "• Full-length authentic passages\n• True/False/Not Given, Heading Matching, Gap Fill\n• Interactive split-screen text & answer sheet\n• Real exam 60-minute countdown timer with pacing alerts"),
        ("Listening Section 1–4 Lab", "🎧", COLOR_EMERALD,
         "• Section 1 (Social), Section 2 (Monologue), Section 3 (Academic Discussion), Section 4 (Lecture)\n• Realistic background noise & multi-speaker accents\n• Instant answer key analysis & audio transcript review")
    ]

    for i, (sk_t, sk_ico, sk_col, sk_bullets) in enumerate(skills):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), col_w, Inches(4.8))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = sk_col
        sc.line.width = Pt(1.2)
        anim_s9.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.4)

        p = tf.paragraphs[0]
        p.text = sk_ico
        p.font.size = Pt(30)
        p.space_after = Pt(8)

        p_t = tf.add_paragraph()
        p_t.text = sk_t
        p_t.font.size = Pt(15)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(14)

        for line in sk_bullets.split("\n"):
            p_b = tf.add_paragraph()
            p_b.text = line
            p_b.font.size = Pt(12)
            p_b.font.color.rgb = COLOR_TEXT_SUB
            p_b.space_after = Pt(6)

    apply_transition_and_animation(s9, anim_s9)

    # =========================================================================
    # SLIDE 10: MEDIA IMMERSION HUB
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_background(s10)
    anim_s10 = []
    add_slide_header(s10, "Retention & Immersion", COLOR_CYAN,
                     "The Media Immersion Hub: Cinema, Podcasts & Games",
                     "Replacing boring rote memorization with captivating native entertainment", 10)

    hub_items = [
        ("Movies & Cinema Lab", "🎬", COLOR_AMBER,
         "• 4 Dedicated Side Categories: Movies, Cartoons, Comedies, Documentaries\n• Curated full feature films & scenes: Oppenheimer, The King's Speech, Sherlock, Pip, Big Buck Bunny, Mr. Bean\n• Dual subtitles (EN + UZ) & line-by-line vocal shadowing with live mic accuracy matching"),
        ("Podcasts & Audio Studio", "🎙️", COLOR_EMERALD,
         "• 4 Podcast Channels: TED Talks (Ken Robinson, Julian Treasure), BBC 6-Minute English, Band 9 Masterclasses, Audio Stories\n• Live synchronized transcript highlighting sentence-by-sentence in real time\n• Audio speed pitch controls (0.8x to 1.5x) and academic collocation bank"),
        ("3D & 2D Gamified Arcade", "🎮", COLOR_CYAN,
         "• 3D Cyber Runner: Lexical speed race through 3D neon obstacles\n• 2D Flappy Band 9: Retro arcade obstacle avoidance for pronunciation\n• Mafia Liar Room: Multiplayer/AI social deduction game requiring active spoken argumentation")
    ]

    for i, (h_t, h_ico, h_col, h_bullets) in enumerate(hub_items):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = s10.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), col_w, Inches(4.8))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = h_col
        sc.line.width = Pt(1.2)
        anim_s10.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.4)

        p = tf.paragraphs[0]
        p.text = h_ico
        p.font.size = Pt(30)
        p.space_after = Pt(8)

        p_t = tf.add_paragraph()
        p_t.text = h_t
        p_t.font.size = Pt(15)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(14)

        for line in h_bullets.split("\n"):
            p_b = tf.add_paragraph()
            p_b.text = line
            p_b.font.size = Pt(11.5)
            p_b.font.color.rgb = COLOR_TEXT_SUB
            p_b.space_after = Pt(5)

    apply_transition_and_animation(s10, anim_s10)

    # =========================================================================
    # SLIDE 11: BUSINESS MODEL & MONETIZATION
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_slide_background(s11)
    anim_s11 = []
    add_slide_header(s11, "Monetization Model", COLOR_EMERALD,
                     "Freemium B2C Engine & High-Margin B2B School SaaS",
                     "Proven subscription tiers backed by high student willingness to pay for exam success", 11)

    plans = [
        ("Starter Tier", "$0", "Forever Free", COLOR_CARD_BORDER,
         "• Top-of-funnel acquisition hook\n• 5 AI-assessed answers / month\n• 1 Full diagnostic mock exam\n• Curated starter topic bank\n• Branded shareable Band Certificate"),
        ("Plus — Daily Practice", "$4.99", "per month ($49/yr)", COLOR_CYAN,
         "• Daily habit-building routine\n• 60 AI-assessed answers / month\n• 2 Full mock exams / month\n• 30 Min 3D speaking partner\n• Full Cinema & Podcasts lab access\n• Detailed criterion weakness trends"),
        ("Pro — Exam Sprint", "$9.99", "per month ($89/yr)", COLOR_AMBER,
         "• 30–90 Day intensive candidates\n• Unlimited AI answers & evaluations\n• 6 Full mock exams / month\n• 120 Min 3D speaking partner\n• Priority Gemini multimodal AI\n• Official examiner PDF score export"),
        ("B2B School License", "$15", "student / term", COLOR_EMERALD,
         "• Language academies & schools\n• Teacher grading dashboard\n• Automated cohort analytics\n• White-label diagnostic mocks\n• 15 Hours/week teacher time saved")
    ]

    p_card_w = Inches(2.78)
    for i, (pl_name, pl_price, pl_sub, pl_col, pl_bullets) in enumerate(plans):
        c_left = Inches(0.8) + i * (p_card_w + Inches(0.2))
        sc = s11.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), p_card_w, Inches(4.8))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = pl_col
        sc.line.width = Pt(1.5 if i in [1, 2] else 1.0)
        anim_s11.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.25)
        tf.margin_top = Inches(0.35)

        p = tf.paragraphs[0]
        p.text = pl_name.upper()
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = pl_col
        p.space_after = Pt(2)

        p_pr = tf.add_paragraph()
        p_pr.text = pl_price
        p_pr.font.size = Pt(28)
        p_pr.font.bold = True
        p_pr.font.color.rgb = COLOR_WHITE
        p_pr.space_after = Pt(2)

        p_sub = tf.add_paragraph()
        p_sub.text = pl_sub
        p_sub.font.size = Pt(10.5)
        p_sub.font.color.rgb = COLOR_TEXT_SUB
        p_sub.space_after = Pt(14)

        for line in pl_bullets.split("\n"):
            p_b = tf.add_paragraph()
            p_b.text = line
            p_b.font.size = Pt(11)
            p_b.font.color.rgb = COLOR_TEXT_SUB
            p_b.space_after = Pt(4)

    apply_transition_and_animation(s11, anim_s11)

    # =========================================================================
    # SLIDE 12: UNIT ECONOMICS & 3-YEAR FINANCIAL FORECAST
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_slide_background(s12)
    anim_s12 = []
    add_slide_header(s12, "Financial Projections", COLOR_AMBER,
                     "Unit Economics & 3-Year ARR Forecast",
                     "Capital-efficient SaaS model with 82% gross margins and virally supported acquisition", 12)

    # 4 Left Unit Economics Metric Cards
    ue_metrics = [
        ("$3.80", "Blended Customer Acquisition Cost (CAC)", COLOR_CYAN),
        ("$64.80", "Customer Lifetime Value (LTV / 9 Months)", COLOR_EMERALD),
        ("17.0x", "LTV / CAC Capital Efficiency Ratio", COLOR_AMBER),
        ("82%", "Gross Margin at Scale (Cloud + AI inference)", COLOR_INDIGO)
    ]
    ue_w = Inches(3.6)
    for i, (u_val, u_lbl, u_col) in enumerate(ue_metrics):
        u_top = Inches(2.1) + i * Inches(1.15)
        sc = s12.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), u_top, ue_w, Inches(1.0))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = u_col
        sc.line.width = Pt(1)
        anim_s12.append(sc.shape_id)

        tf = sc.text_frame
        tf.margin_left = Inches(0.3)
        tf.margin_top = Inches(0.18)
        p = tf.paragraphs[0]
        p.text = u_val
        p.font.size = Pt(20)
        p.font.bold = True
        p.font.color.rgb = u_col
        p.space_after = Pt(2)

        p_sub = tf.add_paragraph()
        p_sub.text = u_lbl
        p_sub.font.size = Pt(10)
        p_sub.font.color.rgb = COLOR_TEXT_SUB

    # Right Forecast Table Container
    fc_box = s12.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.7), Inches(2.1), Inches(7.833), Inches(4.45))
    fc_box.fill.solid()
    fc_box.fill.fore_color.rgb = COLOR_CARD
    fc_box.line.color.rgb = COLOR_AMBER
    fc_box.line.width = Pt(1.2)
    anim_s12.append(fc_box.shape_id)

    tf_fc = fc_box.text_frame
    tf_fc.word_wrap = True
    tf_fc.margin_left = tf_fc.margin_right = Inches(0.4)
    tf_fc.margin_top = Inches(0.3)

    p_fct = tf_fc.paragraphs[0]
    p_fct.text = "📈 3-YEAR FINANCIAL FORECAST & GROWTH TRAJECTORY"
    p_fct.font.size = Pt(14)
    p_fct.font.bold = True
    p_fct.font.color.rgb = COLOR_AMBER
    p_fct.space_after = Pt(14)

    forecast_rows = [
        ("Financial Metric", "Year 1 (2027)", "Year 2 (2028)", "Year 3 (2029)"),
        ("Active Free Users", "120,000", "550,000", "1,800,000"),
        ("Paid Subscribers (B2C)", "14,000", "58,000", "195,000"),
        ("Partner Schools (B2B)", "25 Language Centers", "110 Language Centers", "380 Language Centers"),
        ("B2C ARR ($)", "$1.02 Million", "$4.35 Million", "$14.62 Million"),
        ("B2B Institutional ARR ($)", "$100,000", "$470,000", "$1.58 Million"),
        ("TOTAL ARR ($)", "$1.12 Million", "$4.82 Million", "$16.20 Million"),
        ("EBITDA ($)", "-$180k (Reinvest)", "+$620k (Profitable)", "+$4.10 Million")
    ]

    for idx, (m, y1, y2, y3) in enumerate(forecast_rows):
        p_r = tf_fc.add_paragraph()
        is_header = idx == 0
        is_highlight = idx == 6
        p_r.text = f"{m:<28} {y1:<16} {y2:<16} {y3:<16}"
        p_r.font.size = Pt(11 if not is_header else 11.5)
        p_r.font.bold = is_header or is_highlight
        p_r.font.color.rgb = COLOR_CYAN if is_highlight else (COLOR_WHITE if is_header else COLOR_TEXT_SUB)
        p_r.space_after = Pt(4)

    apply_transition_and_animation(s12, anim_s12)

    # =========================================================================
    # SLIDE 13: COMPETITIVE ADVANTAGE MATRIX
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    set_slide_background(s13)
    anim_s13 = []
    add_slide_header(s13, "Competitive Moat", COLOR_CYAN,
                     "Decisive Competitive Advantage Matrix",
                     "Comparing Cishya against legacy tutoring, generic language apps, and pronunciation tools", 13)

    comp_table = s13.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.1), Inches(11.733), Inches(4.8))
    comp_table.fill.solid()
    comp_table.fill.fore_color.rgb = COLOR_CARD
    comp_table.line.color.rgb = COLOR_CARD_BORDER
    anim_s13.append(comp_table.shape_id)

    tf_ct = comp_table.text_frame
    tf_ct.word_wrap = True
    tf_ct.margin_left = tf_ct.margin_right = Inches(0.35)
    tf_ct.margin_top = Inches(0.3)

    p = tf_ct.paragraphs[0]
    p.text = f"{'Dimension':<25} {'CISHYA IELTS':<22} {'Duolingo':<18} {'ELSA Speak':<18} {'Cambly / Preply':<18}"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p.space_after = Pt(12)

    matrix_rows = [
        ("IELTS Band Calibration", "Official 9.0 Descriptor", "Casual CEFR (No IELTS)", "No Exam Band Score", "Depends on Tutor"),
        ("Voice AI Partner", "3D WebGL Avatar + VAD", "None (Tap Words)", "Phoneme Repeat Only", "Human Only ($$$)"),
        ("Audio Analysis", "Raw Waveform Ingestion", "Basic Text ASR", "Acoustic Phonemes", "None (Human Ear)"),
        ("Score Inflation Gate", "Deterministic Gate", "N/A", "Partial", "Subjective / Inconsistent"),
        ("Full 4-Skill Suite", "Speaking/Write/Read/Listen", "Gamified Vocab Only", "Pronunciation Only", "Speaking Only"),
        ("Cinema & Media Hub", "Movies, Cartoons, Podcasts", "None", "None", "None"),
        ("Pricing / Month", "$4.99 – $9.99 / mo", "$9.99 / mo", "$11.99 / mo", "$80 – $200+ / mo")
    ]

    for dim, cishya, duo, elsa, cambly in matrix_rows:
        p_row = tf_ct.add_paragraph()
        p_row.text = f"{dim:<25} {cishya:<22} {duo:<18} {elsa:<18} {cambly:<18}"
        p_row.font.size = Pt(11)
        p_row.font.color.rgb = COLOR_TEXT_SUB
        p_row.space_after = Pt(8)

    apply_transition_and_animation(s13, anim_s13)

    # =========================================================================
    # SLIDE 14: THE INVESTMENT ASK & CAPITAL ALLOCATION
    # =========================================================================
    s14 = prs.slides.add_slide(blank_layout)
    set_slide_background(s14)
    anim_s14 = []
    add_slide_header(s14, "Investment Ask", COLOR_AMBER,
                     "The Investment Ask: $750,000 Seed Round",
                     "Capital deployment to accelerate AI voice pipeline, regional GTM, and school licensing", 14)

    allocations = [
        ("45% ($337,500)", "AI & Product Engineering", COLOR_CYAN,
         "• Scale low-latency WebRTC streaming voice infrastructure\n• Fine-tune proprietary speech scoring models on certified examiner recordings\n• Complete native iOS App Store release alongside Android Capacitor build"),
        ("35% ($262,500)", "Growth & Regional GTM", COLOR_AMBER,
         "• Expand study-abroad agency ambassador network across Uzbekistan, Kazakhstan, and Azerbaijan\n• University campus diagnostic mock campaigns\n• Micro-content creator flywheel (Cinema Lab clips on Reels/TikTok)"),
        ("20% ($150,000)", "B2B Ops & Accreditations", COLOR_EMERALD,
         "• Formal examiner review board partnerships and verification audits\n• Enterprise sales pipeline for regional language academies and high schools\n• Legal compliance, IP trademarks, and institutional security")
    ]

    for i, (a_pct, a_title, a_col, a_desc) in enumerate(allocations):
        c_left = Inches(0.8) + i * (col_w + col_gap)
        sc = s14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, Inches(2.1), col_w, Inches(3.6))
        sc.fill.solid()
        sc.fill.fore_color.rgb = COLOR_CARD
        sc.line.color.rgb = a_col
        sc.line.width = Pt(1.2)
        anim_s14.append(sc.shape_id)

        tf = sc.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = Inches(0.35)
        tf.margin_top = Inches(0.35)

        p = tf.paragraphs[0]
        p.text = a_pct
        p.font.size = Pt(24)
        p.font.bold = True
        p.font.color.rgb = a_col
        p.space_after = Pt(4)

        p_t = tf.add_paragraph()
        p_t.text = a_title
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_WHITE
        p_t.space_after = Pt(10)

        for line in a_desc.split("\n"):
            p_b = tf.add_paragraph()
            p_b.text = line
            p_b.font.size = Pt(11)
            p_b.font.color.rgb = COLOR_TEXT_SUB
            p_b.space_after = Pt(4)

    # Contact & Next Steps Box
    call_box = s14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(5.95), Inches(11.733), Inches(1.05))
    call_box.fill.solid()
    call_box.fill.fore_color.rgb = COLOR_DARK_BOX
    call_box.line.color.rgb = COLOR_AMBER
    call_box.line.width = Pt(1)
    anim_s14.append(call_box.shape_id)

    tf_cb = call_box.text_frame
    tf_cb.margin_top = Inches(0.18)
    tf_cb.margin_left = Inches(0.35)
    p_cb1 = tf_cb.paragraphs[0]
    p_cb1.text = "🤝 JOIN US IN REVOLUTIONIZING GLOBAL EXAM PREPARATION"
    p_cb1.font.size = Pt(11)
    p_cb1.font.bold = True
    p_cb1.font.color.rgb = COLOR_AMBER
    p_cb1.space_after = Pt(2)

    p_cb2 = tf_cb.add_paragraph()
    p_cb2.text = "Live Interactive Platform: http://localhost:5173  ·  Inquiries: founders@cishya.com  ·  Cishya IELTS Prep Inc."
    p_cb2.font.size = Pt(11)
    p_cb2.font.color.rgb = COLOR_WHITE

    apply_transition_and_animation(s14, anim_s14)

    # Output files
    out_workspace = r"c:\Users\cishy\Documents\cishya IELTS prep\Cishya_IELTS_Prep_Investor_Presentation.pptx"
    out_artifact = r"C:\Users\cishy\.gemini\antigravity\brain\88c86dc3-2af8-41c1-a86b-4e58939440e2\Cishya_IELTS_Prep_Investor_Presentation.pptx"

    prs.save(out_workspace)
    prs.save(out_artifact)
    print(f"Successfully generated PowerPoint presentation at:\n1. {out_workspace}\n2. {out_artifact}")

if __name__ == "__main__":
    create_deck()
