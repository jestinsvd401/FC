#!/usr/bin/env python3
"""Build a professional thesis presentation PPTX with slide transitions."""

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import nsmap, qn
from pptx.util import Emu, Inches, Pt
from pptx.oxml import parse_xml

# Widescreen 16:9
W = Inches(13.333)
H = Inches(7.5)

# Rose and green blend
NAVY = RGBColor(0x1E, 0x3D, 0x32)       # deep forest, used for dark slides
NAVY_MID = RGBColor(0x2A, 0x52, 0x44)   # mid forest for cards on dark slides
NAVY_SOFT = RGBColor(0x3D, 0x6B, 0x58)  # sage line / border
GOLD = RGBColor(0xD4, 0x7A, 0x88)       # rose accent
GOLD_DEEP = RGBColor(0xB0, 0x55, 0x66)  # deeper rose for labels
CREAM = RGBColor(0xF8, 0xF1, 0xF0)
IVORY = RGBColor(0xFB, 0xF6, 0xF4)      # blush ivory background
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
INK = RGBColor(0x24, 0x35, 0x2C)        # green-black body text
SLATE = RGBColor(0x4A, 0x5C, 0x52)
MUTED = RGBColor(0x6E, 0x7F, 0x74)
TEAL = RGBColor(0x2F, 0x6F, 0x56)       # sage green accent
TEAL_SOFT = RGBColor(0xE3, 0xF0, 0xE6)
CARD = RGBColor(0xFF, 0xFF, 0xFF)
LINE = RGBColor(0xE6, 0xD4, 0xD2)
PUSH_BG = RGBColor(0xF6, 0xE4, 0xE7)    # rose
PULL_BG = RGBColor(0xE3, 0xF0, 0xE6)    # green
INTENT_BG = RGBColor(0xF0, 0xE8, 0xEA)  # rose-green blend
RELOC_BG = RGBColor(0xF3, 0xD5, 0xDA)   # deeper rose
FACIL_BG = RGBColor(0xD7, 0xEB, 0xDC)   # deeper green
WORK_BG = RGBColor(0xEB, 0xE6, 0xE4)    # blended neutral
MED_BG = RGBColor(0xF4, 0xE0, 0xE4)     # rose mediator
OUT_BG = RGBColor(0xDC, 0xED, 0xE0)     # green outcome
LIGHT_ON_DARK = RGBColor(0xF6, 0xE8, 0xE6)

FONT = "Calibri"
FONT_SERIF = "Georgia"
FONT_CJK = "Microsoft JhengHei"

NSMAP_P = {"p": "http://schemas.openxmlformats.org/presentationml/2006/main",
           "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
           "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}


def rgb_hex(color: RGBColor) -> str:
    return f"{color[0]:02X}{color[1]:02X}{color[2]:02X}"


def set_run(run, text, font, size, color, bold=False, italic=False):
    run.text = text
    run.font.name = font
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.bold = bold
    run.font.italic = italic
    rPr = run._r.get_or_add_rPr()
    # Force latin + ea + cs typefaces so PowerPoint keeps the intended fonts.
    for tag in ("latin", "ea", "cs"):
        el = rPr.find(qn(f"a:{tag}"))
        if el is None:
            el = etree.SubElement(rPr, qn(f"a:{tag}"))
        el.set("typeface", font if tag != "ea" else FONT_CJK)


def add_text_box(slide, l, t, w, h, text, font=FONT, size=20, color=INK,
                 bold=False, italic=False, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP,
                 wrap=True):
    box = slide.shapes.add_textbox(l, t, w, h)
    tf = box.text_frame
    tf.word_wrap = wrap
    tf.auto_size = None
    tf.margin_left = Emu(0)
    tf.margin_right = Emu(0)
    tf.margin_top = Emu(0)
    tf.margin_bottom = Emu(0)
    try:
        tf._txBody.bodyPr.set("anchor", {MSO_ANCHOR.TOP: "t", MSO_ANCHOR.MIDDLE: "ctr",
                                         MSO_ANCHOR.BOTTOM: "b"}[anchor])
    except Exception:
        pass
    p = tf.paragraphs[0]
    p.alignment = align
    p.space_before = Pt(0)
    p.space_after = Pt(0)
    run = p.add_run()
    set_run(run, text, font, size, color, bold, italic)
    return box


def add_para(tf, text, font=FONT, size=18, color=INK, bold=False, italic=False,
             align=PP_ALIGN.LEFT, space_before=0, space_after=6, level=0):
    if tf.paragraphs[0].text == "" and len(tf.paragraphs) == 1 and not tf.paragraphs[0].runs:
        p = tf.paragraphs[0]
    else:
        p = tf.add_paragraph()
    p.alignment = align
    p.level = level
    p.space_before = Pt(space_before)
    p.space_after = Pt(space_after)
    run = p.add_run()
    set_run(run, text, font, size, color, bold, italic)
    return p


def add_mixed_para(tf, parts, align=PP_ALIGN.LEFT, space_before=0, space_after=6, size=17):
    """parts: list of (text, bold, color or None, italic)."""
    if tf.paragraphs[0].text == "" and len(tf.paragraphs) == 1 and not tf.paragraphs[0].runs:
        p = tf.paragraphs[0]
    else:
        p = tf.add_paragraph()
    p.alignment = align
    p.space_before = Pt(space_before)
    p.space_after = Pt(space_after)
    for text, bold, color, italic in parts:
        run = p.add_run()
        set_run(run, text, FONT, size, color or INK, bold, italic)
    return p


def rect(slide, l, t, w, h, fill, line=None, line_w_pt=0):
    sh = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, l, t, w, h)
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    if line is None:
        sh.line.fill.background()
    else:
        sh.line.color.rgb = line
        sh.line.width = Pt(line_w_pt)
    sh.shadow.inherit = False
    return sh


def rrect(slide, l, t, w, h, fill, line=None, line_w_pt=0, radius=0.08):
    sh = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, l, t, w, h)
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    if line is None:
        sh.line.fill.background()
    else:
        sh.line.color.rgb = line
        sh.line.width = Pt(line_w_pt)
    try:
        sh.adjustments[0] = radius
    except Exception:
        pass
    sh.shadow.inherit = False
    return sh


def shape_text(shape, text, font=FONT, size=16, color=INK, bold=False, italic=False,
               align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE):
    tf = shape.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.margin_left = Inches(0.08)
    tf.margin_right = Inches(0.08)
    tf.margin_top = Inches(0.04)
    tf.margin_bottom = Inches(0.04)
    tf._txBody.bodyPr.set("anchor", {MSO_ANCHOR.TOP: "t", MSO_ANCHOR.MIDDLE: "ctr",
                                     MSO_ANCHOR.BOTTOM: "b"}[anchor])
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    set_run(run, text, font, size, color, bold, italic)
    return tf


def add_shadow(shape, alpha="18000"):
    spPr = shape._element.spPr
    # Remove existing effect list if present
    for child in list(spPr):
        if child.tag == qn("a:effectLst"):
            spPr.remove(child)
    effect = parse_xml(
        f'<a:effectLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
        f'<a:outerShdw blurRad="50800" dist="25400" dir="2700000" algn="tl" rotWithShape="0">'
        f'<a:prstClr val="black"><a:alpha val="{alpha}"/></a:prstClr>'
        f'</a:outerShdw></a:effectLst>'
    )
    spPr.append(effect)


def set_background(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_transition(slide, kind="push"):
    sld = slide._element
    for child in list(sld):
        if child.tag == qn("p:transition"):
            sld.remove(child)
    if kind == "fade":
        xml = (
            '<p:transition xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
            'spd="med" advClick="1"><p:fade/></p:transition>'
        )
    else:
        xml = (
            '<p:transition xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
            'spd="med" advClick="1"><p:push dir="l"/></p:transition>'
        )
    sld.append(parse_xml(xml))


def footer(slide, page, total=17, dark=False):
    color = RGBColor(0xE8, 0xD4, 0xD6) if dark else MUTED
    line_color = RGBColor(0x3A, 0x5C, 0x4C) if dark else LINE
    rect(slide, Inches(0.55), Inches(7.18), Inches(12.23), Inches(0.01), line_color)
    add_text_box(
        slide, Inches(0.55), Inches(7.20), Inches(9.2), Inches(0.28),
        "Hounding the Silicon Horizons  ·  Jestin George Vazhayil  ·  23 December 2026",
        FONT, 12, color, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.MIDDLE,
    )
    add_text_box(
        slide, Inches(10.4), Inches(7.20), Inches(2.38), Inches(0.28),
        f"{page}  /  {total}",
        FONT, 12, color, align=PP_ALIGN.RIGHT, anchor=MSO_ANCHOR.MIDDLE,
    )


def kicker(slide, text, l=Inches(0.6), t=Inches(0.28)):
    add_text_box(slide, l, t, Inches(8), Inches(0.28), text.upper(),
                 FONT, 13, GOLD_DEEP, bold=True)


def title(slide, text, l=Inches(0.6), t=Inches(0.50), w=Inches(12.1), size=34):
    add_text_box(slide, l, t, w, Inches(0.58), text, FONT_SERIF, size, NAVY, bold=True)
    rect(slide, l, t + Inches(0.60), Inches(1.45), Inches(0.05), GOLD)


def content_chrome(slide, page, kicker_text, title_text, title_size=34):
    set_background(slide, IVORY)
    rect(slide, Inches(0), Inches(0), Inches(0.12), H, NAVY)
    rect(slide, Inches(0), Inches(0), W, Inches(0.08), GOLD)
    kicker(slide, kicker_text)
    title(slide, title_text, size=title_size)
    footer(slide, page)


def new_slide(prs):
    layout = prs.slide_layouts[6]  # blank
    return prs.slides.add_slide(layout)


def build():
    prs = Presentation()
    prs.slide_width = W
    prs.slide_height = H
    prs.core_properties.title = (
        "Hounding the Silicon Horizons: A Study on Indian Diaspora STEM Talents in Taiwan"
    )
    prs.core_properties.author = "Jestin George Vazhayil"
    prs.core_properties.subject = "Thesis Presentation — 23 December 2026"
    prs.core_properties.category = "Thesis Presentation"

    # ---------- 1 Cover ----------
    s = new_slide(prs)
    set_background(s, NAVY)
    rect(s, Inches(0), Inches(0), Inches(0.18), H, GOLD)
    rect(s, Inches(0), Inches(7.28), W, Inches(0.22), GOLD)
    add_text_box(s, Inches(0.7), Inches(0.42), Inches(8), Inches(0.3),
                 "MASTER'S THESIS  ·  23 DECEMBER 2026", FONT, 15, GOLD, bold=True)
    add_text_box(s, Inches(0.7), Inches(1.55), Inches(12), Inches(0.9),
                 "Thesis Presentation", FONT_SERIF, 52, WHITE, bold=True)
    rect(s, Inches(0.72), Inches(2.55), Inches(2.1), Inches(0.055), GOLD)
    add_text_box(s, Inches(0.7), Inches(2.85), Inches(11.5), Inches(1.15),
                 "Hounding the Silicon Horizons", FONT_SERIF, 31, GOLD)
    add_text_box(s, Inches(0.7), Inches(3.50), Inches(11.6), Inches(0.4),
                 "A Study on Indian Diaspora STEM Talents in Taiwan",
                 FONT, 20, LIGHT_ON_DARK)
    add_text_box(s, Inches(0.7), Inches(3.92), Inches(11.6), Inches(0.4),
                 "Drivers, Integration and Career Mobility",
                 FONT, 20, LIGHT_ON_DARK)

    # Info cards
    cards = [
        ("Advisor", "Dr. Kai-Ping Huang"),
        ("Thesis Student", "Jestin George Vazhayil"),
        ("Roll No.", "414416029"),
    ]
    x = 0.7
    for label, value in cards:
        card = rrect(s, Inches(x), Inches(5.15), Inches(3.7), Inches(1.35), NAVY_MID, radius=0.08)
        add_shadow(card, "22000")
        add_text_box(s, Inches(x + 0.22), Inches(5.32), Inches(3.3), Inches(0.3),
                     label.upper(), FONT, 13, GOLD, bold=True)
        add_text_box(s, Inches(x + 0.22), Inches(5.68), Inches(3.3), Inches(0.55),
                     value, FONT, 20, WHITE, bold=True)
        x += 4.0
    add_transition(s, "fade")

    # ---------- 2 Title ----------
    s = new_slide(prs)
    content_chrome(s, 2, "Thesis title", "Thesis Title")
    panel = rrect(s, Inches(0.6), Inches(1.45), Inches(12.15), Inches(5.4), WHITE, LINE, 1.0, 0.04)
    add_shadow(panel)
    rect(s, Inches(0.6), Inches(1.45), Inches(0.12), Inches(5.4), GOLD)
    add_text_box(s, Inches(1.05), Inches(1.85), Inches(11.3), Inches(0.3),
                 "ENGLISH TITLE", FONT, 14, GOLD_DEEP, bold=True)
    box = s.shapes.add_textbox(Inches(1.05), Inches(2.25), Inches(11.3), Inches(1.85))
    tf = box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.LEFT
    run = p.add_run()
    set_run(run,
            "Hounding the Silicon Horizons: A Study on Indian Diaspora STEM Talents in Taiwan; Drivers, Integration and Career Mobility",
            FONT_SERIF, 29, NAVY, True)
    rect(s, Inches(1.05), Inches(4.30), Inches(11.2), Inches(0.015), LINE)
    add_text_box(s, Inches(1.05), Inches(4.55), Inches(11.3), Inches(0.3),
                 "CHINESE TITLE", FONT, 14, GOLD_DEEP, bold=True)
    add_text_box(
        s, Inches(1.05), Inches(4.95), Inches(11.3), Inches(1.35),
        "追逐矽谷視野：在台印度僑科技 (STEM)人才之研究—驅動力、融入與職涯流動性",
        FONT_CJK, 25, NAVY_MID,
    )
    add_transition(s)

    # ---------- 3 Keywords ----------
    s = new_slide(prs)
    content_chrome(s, 3, "Research vocabulary", "Key Words")
    keywords = [
        "K-Shaped GDP Growth",
        "Gated Infrastructure Costs",
        "Deficient R&D",
        "STEM Population",
        "Absorptive Capacity",
        "Dynamic Capabilities",
        "PO Fit",
        "PJ Fit",
        "Cross Cultural Adjustment",
        "Long-term Retention Intention",
    ]
    # two rows of chips, wrapping by measured-ish widths
    positions = [
        (0.60, 1.55, 3.55), (4.30, 1.55, 4.15), (8.60, 1.55, 4.10),
        (0.60, 2.55, 3.55), (4.30, 2.55, 4.15), (8.60, 2.55, 4.10),
        (0.60, 3.55, 2.55), (3.30, 3.55, 2.55), (6.00, 3.55, 4.00),
        (0.60, 4.55, 5.40),
    ]
    for (x, y, w), word in zip(positions, keywords):
        chip = rrect(s, Inches(x), Inches(y), Inches(w), Inches(0.78), WHITE, LINE, 1.0, 0.2)
        add_shadow(chip, "12000")
        rect(s, Inches(x), Inches(y + 0.18), Inches(0.08), Inches(0.42), GOLD)
        add_text_box(s, Inches(x + 0.24), Inches(y), Inches(w - 0.36), Inches(0.78),
                     word, FONT, 18, NAVY, bold=True, anchor=MSO_ANCHOR.MIDDLE)
    note = rrect(s, Inches(0.6), Inches(5.6), Inches(12.15), Inches(1.3), TEAL_SOFT, radius=0.06)
    add_text_box(
        s, Inches(0.9), Inches(5.78), Inches(11.6), Inches(0.95),
        "STEM refers to Science, Technology, Engineering and Mathematics. These terms frame the study from macro migration drivers to organizational capability and individual retention.",
        FONT, 18, TEAL, anchor=MSO_ANCHOR.MIDDLE,
    )
    add_transition(s)

    # ---------- 4 Chapter 1 ----------
    s = new_slide(prs)
    set_background(s, NAVY)
    rect(s, Inches(0), Inches(0), Inches(0.18), H, GOLD)
    add_text_box(s, Inches(0.75), Inches(0.45), Inches(10), Inches(0.3),
                 "CHAPTER 01", FONT, 15, GOLD, bold=True)
    add_text_box(s, Inches(0.75), Inches(0.85), Inches(11.5), Inches(0.7),
                 "Introduction", FONT_SERIF, 44, WHITE, bold=True)
    rect(s, Inches(0.78), Inches(1.65), Inches(1.6), Inches(0.05), GOLD)
    items = [
        ("1.1", "Research Background"),
        ("1.2", "Research Gap"),
        ("1.3", "Research Questions"),
        ("1.4", "Research Objectives"),
        ("1.5", "Research Significance"),
        ("1.6", "Structure of the Research"),
    ]
    for i, (num, label) in enumerate(items):
        col = i % 2
        row = i // 2
        x = 0.75 + col * 6.15
        y = 2.15 + row * 1.45
        card = rrect(s, Inches(x), Inches(y), Inches(5.85), Inches(1.25), NAVY_MID, radius=0.08)
        add_text_box(s, Inches(x + 0.28), Inches(y + 0.22), Inches(1.2), Inches(0.8),
                     num, FONT_SERIF, 29, GOLD, bold=True, anchor=MSO_ANCHOR.MIDDLE)
        add_text_box(s, Inches(x + 1.55), Inches(y + 0.22), Inches(4.0), Inches(0.8),
                     label, FONT, 22, WHITE, bold=True, anchor=MSO_ANCHOR.MIDDLE)
    footer(s, 4, dark=True)
    add_transition(s)

    # ---------- 5 Background stats ----------
    s = new_slide(prs)
    content_chrome(s, 5, "Chapter 1  ·  Introduction", "Research Background")
    stats = [
        ("1.4 billion", "People in India, with immense human potential"),
        ("7%+", "GDP growth and large market potential"),
        ("37 million+", "Diaspora: NRIs, PIOs and OCI cardholders"),
        ("200,000+", "Students leave India each year; 85% do not return"),
    ]
    for i, (num, label) in enumerate(stats):
        x = 0.6 + (i % 4) * 3.15
        card = rrect(s, Inches(x), Inches(1.45), Inches(3.02), Inches(2.15), WHITE, LINE, 1.0, 0.08)
        add_shadow(card, "14000")
        rect(s, Inches(x), Inches(1.45), Inches(3.02), Inches(0.08), GOLD)
        add_text_box(s, Inches(x + 0.16), Inches(1.68), Inches(2.7), Inches(0.7),
                     num, FONT_SERIF, 29, NAVY, bold=True)
        add_text_box(s, Inches(x + 0.16), Inches(2.42), Inches(2.7), Inches(0.95),
                     label, FONT, 15, SLATE)
    left = rrect(s, Inches(0.6), Inches(3.8), Inches(6.15), Inches(3.1), WHITE, LINE, 1.0, 0.06)
    add_shadow(left, "12000")
    add_text_box(s, Inches(0.85), Inches(3.98), Inches(5.7), Inches(0.35),
                 "BRAIN DRAIN", FONT, 14, GOLD_DEEP, bold=True)
    box = s.shapes.add_textbox(Inches(0.85), Inches(4.38), Inches(5.7), Inches(2.3))
    tf = box.text_frame
    tf.word_wrap = True
    add_mixed_para(tf, [
        ("India is losing domestic talent, especially in STEM, and is not able to absorb the large talent pool.", False, INK, False),
    ], size=17, space_after=10)
    add_mixed_para(tf, [
        ("America: ", True, NAVY, False),
        ("more than 14% of science and engineering faculty in North American universities are Indian. STEM fields account for 10% to 20%.", False, INK, False),
    ], size=17)
    right = rrect(s, Inches(6.95), Inches(3.8), Inches(5.8), Inches(3.1), NAVY, radius=0.06)
    add_text_box(s, Inches(7.2), Inches(3.98), Inches(5.35), Inches(0.35),
                 "INDIAN STUDENTS IN TAIWAN", FONT, 14, GOLD, bold=True)
    add_text_box(s, Inches(7.2), Inches(4.45), Inches(5.35), Inches(0.55),
                 "1,495", FONT_SERIF, 34, WHITE, bold=True)
    add_text_box(s, Inches(7.2), Inches(5.05), Inches(5.35), Inches(0.45),
                 "Indian students enrolled in Taiwanese universities in 2025.", FONT, 16, LIGHT_ON_DARK)
    add_text_box(s, Inches(7.2), Inches(5.55), Inches(5.35), Inches(0.5),
                 "3,000", FONT_SERIF, 31, GOLD, bold=True)
    add_text_box(s, Inches(7.2), Inches(6.1), Inches(5.35), Inches(0.6),
                 "of 100,000 foreign students in Taiwan in 2026 are Indian (Taipei Economic and Cultural Center in India).",
                 FONT, 15, LIGHT_ON_DARK)
    add_transition(s)

    # ---------- 6 Background narrative ----------
    s = new_slide(prs)
    content_chrome(s, 6, "Chapter 1  ·  Introduction", "Research Background")
    points = [
        ("01", "Semiconductor boom",
         "Indian STEM migration to Taiwan is being boosted by the semiconductor boom happening on the island."),
        ("02", "Why this title",
         "Indian STEM talents’ pursuit of better opportunities in Taiwan’s advanced semiconductor ecosystem gives this research its title: Hounding the Silicon Horizons."),
        ("03", "From macro to micro",
         "This research is a transition from a macro-economic argument to micro-strategic, organizational, and individual-level problems."),
    ]
    for i, (num, head, body) in enumerate(points):
        y = 1.45 + i * 1.8
        card = rrect(s, Inches(0.6), Inches(y), Inches(12.15), Inches(1.65), WHITE, LINE, 1.0, 0.06)
        add_shadow(card, "12000")
        badge = rrect(s, Inches(0.85), Inches(y + 0.42), Inches(0.85), Inches(0.8), NAVY, radius=0.12)
        shape_text(badge, num, FONT_SERIF, 20, GOLD, True)
        add_text_box(s, Inches(1.95), Inches(y + 0.22), Inches(10.4), Inches(0.4),
                     head, FONT, 20, NAVY, bold=True)
        add_text_box(s, Inches(1.95), Inches(y + 0.68), Inches(10.4), Inches(0.78),
                     body, FONT, 17, SLATE)
    add_transition(s)

    # ---------- 7 Gap ----------
    s = new_slide(prs)
    content_chrome(s, 7, "Chapter 1  ·  Introduction", "Research Gap")
    blocks = [
        ("STEM mobility is rising",
         "STEM is a hot topic today, especially because of recent interest in STEM education. More than 600,000 Indians moved to OECD countries in 2023, making India a major talent market for international STEM mobility."),
        ("Evidence on Taiwan is thin",
         "Despite growing diplomatic and institutional relationships between Taiwan and India, and a growing number of Indian students moving to Taiwan, very little data is available. Hardly any study has examined Indian STEM migration into Taiwan, cross-cultural integration, adaptation, and talent retention."),
        ("This study fills that gap",
         "This research probes Indian STEM talent integration into Taiwanese high-tech firms, workplace integration, and the organizational, strategic, and managerial practices associated with it."),
    ]
    for i, (head, body) in enumerate(blocks):
        y = 1.42 + i * 1.82
        card = rrect(s, Inches(0.6), Inches(y), Inches(12.15), Inches(1.7), WHITE, LINE, 1.0, 0.06)
        add_shadow(card, "12000")
        rect(s, Inches(0.6), Inches(y), Inches(0.12), Inches(1.7), GOLD if i < 2 else TEAL)
        add_text_box(s, Inches(1.0), Inches(y + 0.18), Inches(11.4), Inches(0.38),
                     head, FONT, 20, NAVY, bold=True)
        add_text_box(s, Inches(1.0), Inches(y + 0.6), Inches(11.4), Inches(0.95),
                     body, FONT, 17, SLATE)
    add_transition(s)

    # ---------- 8 Focus ----------
    s = new_slide(prs)
    content_chrome(s, 8, "Chapter 1  ·  Introduction", "Research Focus")
    add_text_box(
        s, Inches(0.6), Inches(1.35), Inches(12.15), Inches(0.7),
        "This research brings four linked questions into view, from the decision to leave India to career outcomes after arrival in Taiwan.",
        FONT, 18, SLATE,
    )
    focuses = [
        ("01", "Push and Pull Factors", "The drivers behind the exodus of Indian STEM talent."),
        ("02", "Government Facilitations", "How Taiwan’s policies shape the path from intention to relocation."),
        ("03", "Absorptive Capacity", "How Indian STEM integration enhances R&D teams and, in turn, Dynamic Capabilities of Taiwanese firms."),
        ("04", "Career Ambitions", "How this mobility affects the career ambitions of Indian STEM talents."),
    ]
    for i, (num, head, body) in enumerate(focuses):
        col = i % 2
        row = i // 2
        x = 0.6 + col * 6.35
        y = 2.2 + row * 2.3
        card = rrect(s, Inches(x), Inches(y), Inches(6.1), Inches(2.1), WHITE, LINE, 1.0, 0.07)
        add_shadow(card, "14000")
        add_text_box(s, Inches(x + 0.28), Inches(y + 0.25), Inches(1.2), Inches(0.45),
                     num, FONT_SERIF, 25, GOLD_DEEP, bold=True)
        add_text_box(s, Inches(x + 0.28), Inches(y + 0.78), Inches(5.55), Inches(0.4),
                     head, FONT, 20, NAVY, bold=True)
        add_text_box(s, Inches(x + 0.28), Inches(y + 1.22), Inches(5.55), Inches(0.65),
                     body, FONT, 16, SLATE)
    add_transition(s)

    # ---------- 9 Questions ----------
    s = new_slide(prs)
    content_chrome(s, 9, "Chapter 1  ·  Introduction", "Research Questions — 3 Levels", 31)
    questions = [
        ("01", "Macro level",
         "What are the Push and Pull Factors, and Moderating Factors of Indian STEM migration?",
         "The study concentrates on perceived push factors such as India’s K-Shaped GDP growth and deficient R&D, Taiwanese perceived pull factors that entice Indian STEM talent, and Government Facilitations that moderate the path."),
        ("02", "Organisational level",
         "What are the Organisational Level Concerns?",
         "Impact on the R&D teams’ Absorptive Capacity and the organizational-level impacts of that change."),
        ("03", "Individual level",
         "What are the Individual Level Concerns?",
         "Person–Organization Fit (PO Fit), Person–Job Fit (PJ Fit), Cross-Cultural Adjustment of Indian STEM talents, and their Long-term Retention Intention."),
    ]
    for i, (num, level, q, detail) in enumerate(questions):
        y = 1.38 + i * 1.85
        card = rrect(s, Inches(0.6), Inches(y), Inches(12.15), Inches(1.72), WHITE, LINE, 1.0, 0.06)
        add_shadow(card, "12000")
        badge = rrect(s, Inches(0.82), Inches(y + 0.42), Inches(0.9), Inches(0.85), NAVY, radius=0.12)
        shape_text(badge, num, FONT_SERIF, 20, GOLD, True)
        add_text_box(s, Inches(1.95), Inches(y + 0.14), Inches(10.5), Inches(0.28),
                     level.upper(), FONT, 13, GOLD_DEEP, bold=True)
        add_text_box(s, Inches(1.95), Inches(y + 0.42), Inches(10.5), Inches(0.38),
                     q, FONT, 18, NAVY, bold=True)
        add_text_box(s, Inches(1.95), Inches(y + 0.86), Inches(10.5), Inches(0.7),
                     detail, FONT, 15, SLATE)
    add_transition(s)

    # ---------- 10 Objectives ----------
    s = new_slide(prs)
    content_chrome(s, 10, "Chapter 1  ·  Introduction", "Research Objectives")
    objectives = [
        ("1", "Examine", "To examine the perceived pull and push factors."),
        ("2", "Verify", "To verify the moderating and mediating factors."),
        ("3", "Assess", "To assess the organizational and individual impact of STEM integration."),
        ("4", "Track", "To track the structural paths."),
        ("5", "Inform", "To provide valuable data for the future, especially for policy makers."),
    ]
    for i, (num, verb, text) in enumerate(objectives):
        y = 1.4 + i * 1.08
        card = rrect(s, Inches(0.6), Inches(y), Inches(12.15), Inches(0.98), WHITE, LINE, 1.0, 0.08)
        add_shadow(card, "10000")
        badge = rrect(s, Inches(0.82), Inches(y + 0.18), Inches(0.64), Inches(0.62), NAVY, radius=0.15)
        shape_text(badge, num, FONT_SERIF, 20, GOLD, True)
        add_text_box(s, Inches(1.7), Inches(y + 0.14), Inches(2.2), Inches(0.7),
                     verb, FONT, 20, NAVY, bold=True, anchor=MSO_ANCHOR.MIDDLE)
        add_text_box(s, Inches(4.0), Inches(y + 0.14), Inches(8.4), Inches(0.7),
                     text, FONT, 18, SLATE, anchor=MSO_ANCHOR.MIDDLE)
    add_transition(s)

    # ---------- 11 Significance ----------
    s = new_slide(prs)
    content_chrome(s, 11, "Chapter 1  ·  Introduction", "Research Significance")
    banner = rrect(s, Inches(0.6), Inches(1.4), Inches(12.15), Inches(0.85), NAVY, radius=0.06)
    add_text_box(s, Inches(0.85), Inches(1.4), Inches(11.7), Inches(0.85),
                 "This research will provide strategic value for both Taiwan and India.",
                 FONT, 20, WHITE, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    left = rrect(s, Inches(0.6), Inches(2.45), Inches(6.0), Inches(4.4), WHITE, LINE, 1.0, 0.05)
    add_shadow(left, "14000")
    rect(s, Inches(0.6), Inches(2.45), Inches(6.0), Inches(0.1), TEAL)
    add_text_box(s, Inches(0.9), Inches(2.75), Inches(5.45), Inches(0.35),
                 "FOR TAIWAN", FONT, 15, TEAL, bold=True)
    add_text_box(s, Inches(0.9), Inches(3.15), Inches(5.45), Inches(0.7),
                 "Policy makers and corporate officials", FONT_SERIF, 22, NAVY, bold=True)
    box = s.shapes.add_textbox(Inches(0.9), Inches(3.95), Inches(5.45), Inches(2.6))
    tf = box.text_frame
    tf.word_wrap = True
    add_para(tf, "The results give sufficient data to evaluate Indian STEM talent migration and ways to sustain the growing semiconductor industry.",
             size=17, color=SLATE, space_after=12)
    add_para(tf, "They also support better policies to absorb high-quality Indian STEM talent without risking national security.",
             size=17, color=SLATE)
    right = rrect(s, Inches(6.8), Inches(2.45), Inches(5.95), Inches(4.4), WHITE, LINE, 1.0, 0.05)
    add_shadow(right, "14000")
    rect(s, Inches(6.8), Inches(2.45), Inches(5.95), Inches(0.1), GOLD)
    add_text_box(s, Inches(7.1), Inches(2.75), Inches(5.4), Inches(0.35),
                 "FOR INDIA", FONT, 15, GOLD_DEEP, bold=True)
    add_text_box(s, Inches(7.1), Inches(3.15), Inches(5.4), Inches(0.7),
                 "Policy makers and strategists", FONT_SERIF, 22, NAVY, bold=True)
    box = s.shapes.add_textbox(Inches(7.1), Inches(3.95), Inches(5.4), Inches(2.6))
    tf = box.text_frame
    tf.word_wrap = True
    add_para(tf, "The study quantifies unmapped domestic costs such as infrastructural underdevelopment, R&D deficits, and the compensation ceiling, acting as a structural tax.",
             size=17, color=SLATE, space_after=12)
    add_para(tf, "It also helps Indian policy makers leverage cross-border knowledge transfer.",
             size=17, color=SLATE)
    add_transition(s)

    # ---------- 12 Chapter 2 ----------
    s = new_slide(prs)
    content_chrome(s, 12, "Chapter 2", "Literature Review and Hypothesis Development", 29)
    add_text_box(
        s, Inches(0.6), Inches(1.35), Inches(12.15), Inches(0.7),
        "Chapter 2 provides a glimpse of the political economy of Indian STEM migration to Taiwan, then grounds five hypotheses in established management and organizational theories.",
        FONT, 18, SLATE,
    )
    theories = [
        ("Push and Pull Mooring", "Lee, 1966", "Psychological Contract and migration intention."),
        ("Human Capital & RBV", "Becker, 2002", "Talent as a strategic resource of the firm."),
        ("Absorptive Capacity", "Teece et al., 1997", "How firms recognize, assimilate, and use new knowledge."),
        ("Dynamic Capabilities", "Teece et al., 1997", "How firms renew competences as conditions change."),
        ("PO Fit and PJ Fit", "Person–role match", "Alignment with the organization and the job."),
        ("Retention Intention", "Long-term stay", "Whether integrated talent intends to remain."),
    ]
    for i, (name, cite, desc) in enumerate(theories):
        col = i % 3
        row = i // 3
        x = 0.6 + col * 4.2
        y = 2.2 + row * 2.3
        card = rrect(s, Inches(x), Inches(y), Inches(4.02), Inches(2.12), WHITE, LINE, 1.0, 0.07)
        add_shadow(card, "12000")
        rect(s, Inches(x), Inches(y), Inches(4.02), Inches(0.08), GOLD)
        add_text_box(s, Inches(x + 0.22), Inches(y + 0.28), Inches(3.58), Inches(0.55),
                     name, FONT, 18, NAVY, bold=True)
        add_text_box(s, Inches(x + 0.22), Inches(y + 0.85), Inches(3.58), Inches(0.3),
                     cite, FONT, 14, GOLD_DEEP, italic=True)
        add_text_box(s, Inches(x + 0.22), Inches(y + 1.22), Inches(3.58), Inches(0.7),
                     desc, FONT, 15, SLATE)
    add_transition(s)

    # ---------- 13 Hypotheses ----------
    s = new_slide(prs)
    content_chrome(s, 13, "Chapter 2  ·  Hypotheses", "Five Research Hypotheses")
    hyps = [
        ("H1", "Push",
         "Perceived domestic Push Factors — K-Shaped GDP Growth, Deficient R&D, Gated Infrastructural Costs and Low Rung Focus — positively influence the outward Migration Intentions of STEM talents in India."),
        ("H2", "Pull",
         "The Perceived Taiwanese Structural Density and Semiconductor Ecosystem positively influence Indian STEM talents’ Migration Intentions towards Taiwan."),
        ("H3", "Moderate",
         "Taiwan Government Facilitations — Diplomatic Deals, Gold Card Visa, and New Southbound Policy — positively moderate the relationship between Migration Intention and Actual Relocation to Taiwan."),
        ("H4", "Capacity",
         "Integration of Indian STEM talent positively enhances the R&D Teams’ Absorptive Capacity, which in turn strengthens the perceived Dynamic Capabilities of the Taiwanese firms."),
        ("H5", "Mediate",
         "PO Fit, PJ Fit, and Cross-Cultural Adjustments mediate the relationship between Indian STEM talent Integration and their Long-term Retention Intention."),
    ]
    for i, (code, tag, text) in enumerate(hyps):
        y = 1.35 + i * 1.1
        card = rrect(s, Inches(0.55), Inches(y), Inches(12.25), Inches(1.02), WHITE, LINE, 1.0, 0.08)
        add_shadow(card, "10000")
        badge = rrect(s, Inches(0.72), Inches(y + 0.2), Inches(0.78), Inches(0.62), NAVY, radius=0.12)
        shape_text(badge, code, FONT, 16, GOLD, True)
        tag_box = rrect(s, Inches(1.62), Inches(y + 0.28), Inches(1.35), Inches(0.46), TEAL_SOFT, radius=0.2)
        shape_text(tag_box, tag, FONT, 13, TEAL, True)
        add_text_box(s, Inches(3.12), Inches(y + 0.12), Inches(9.45), Inches(0.78),
                     text, FONT, 15, INK, anchor=MSO_ANCHOR.MIDDLE)
    add_transition(s)

    # ---------- 14 Framework ----------
    s = new_slide(prs)
    content_chrome(s, 14, "Chapter 2  ·  Conceptual model", "Research Framework")
    draw_framework(s)
    add_transition(s)

    # ---------- 15 Two phases ----------
    s = new_slide(prs)
    content_chrome(s, 15, "Chapter 2  ·  Conceptual model", "This Research Framework has 2 Phases", 29)
    p1 = rrect(s, Inches(0.6), Inches(1.5), Inches(12.15), Inches(2.5), WHITE, LINE, 1.0, 0.05)
    add_shadow(p1, "14000")
    rect(s, Inches(0.6), Inches(1.5), Inches(0.14), Inches(2.5), GOLD)
    add_text_box(s, Inches(1.05), Inches(1.7), Inches(11.3), Inches(0.35),
                 "FIRST PHASE  ·  INTENTION AND RELOCATION", FONT, 15, GOLD_DEEP, bold=True)
    add_text_box(
        s, Inches(1.05), Inches(2.15), Inches(11.3), Inches(1.55),
        "Push and pull factors induce a Migration Intention. Actual Relocation to the Taiwanese semiconductor ecosystem happens when Taiwanese Government Facilitations act as moderating factors.",
        FONT, 20, INK,
    )
    p2 = rrect(s, Inches(0.6), Inches(4.2), Inches(12.15), Inches(2.5), WHITE, LINE, 1.0, 0.05)
    add_shadow(p2, "14000")
    rect(s, Inches(0.6), Inches(4.2), Inches(0.14), Inches(2.5), TEAL)
    add_text_box(s, Inches(1.05), Inches(4.4), Inches(11.3), Inches(0.35),
                 "SECOND PHASE  ·  AFTER ARRIVAL", FONT, 15, TEAL, bold=True)
    add_text_box(
        s, Inches(1.05), Inches(4.85), Inches(11.3), Inches(1.55),
        "The researcher verifies what happens to a STEM talent after arrival in Taiwan: workplace integration, and the organizational and personal impact of this geographical relocation.",
        FONT, 20, INK,
    )
    add_transition(s)

    # ---------- 16 Methodology ----------
    s = new_slide(prs)
    content_chrome(s, 16, "Chapter 3", "Research Methodology")
    methods = [
        ("3.1", "Two types", "Quantitative and qualitative research methodology."),
        ("3.2", "Methodology used", "Quantitative research methodology. Economical; time factor."),
        ("3.3", "Regression model", "Statistical tool used to analyse how one or more factors affect an outcome. Mapping it before testing with numbers."),
        ("3.4", "Questionnaire", "Questionnaire development (Aithal & Aithal, 2020; Peytchev et al., 2006)."),
        ("3.5", "Design and data", "Cross-sectional research design. Data collection by survey."),
        ("3.6", "Pilot study", "10 to 20 STEM talents and professors."),
        ("3.7", "Sampling", "Purposive and snowball sampling. 250 valid responses."),
        ("3.8", "Measurement", "Likert scale with 5 response categories. Analysis: PLS-SEM in SmartPLS."),
    ]
    for i, (num, head, body) in enumerate(methods):
        col = i % 2
        row = i // 2
        x = 0.55 + col * 6.4
        y = 1.38 + row * 1.38
        card = rrect(s, Inches(x), Inches(y), Inches(6.2), Inches(1.26), WHITE, LINE, 1.0, 0.08)
        add_shadow(card, "10000")
        badge = rrect(s, Inches(x + 0.16), Inches(y + 0.32), Inches(0.78), Inches(0.62), NAVY, radius=0.12)
        shape_text(badge, num, FONT, 14, GOLD, True)
        add_text_box(s, Inches(x + 1.1), Inches(y + 0.14), Inches(4.9), Inches(0.34),
                     head, FONT, 17, NAVY, bold=True)
        add_text_box(s, Inches(x + 1.1), Inches(y + 0.5), Inches(4.9), Inches(0.64),
                     body, FONT, 14, SLATE)
    add_transition(s)

    # ---------- 17 Thank you ----------
    s = new_slide(prs)
    set_background(s, NAVY)
    rect(s, Inches(0), Inches(0), Inches(0.18), H, GOLD)
    rect(s, Inches(0), Inches(7.28), W, Inches(0.22), GOLD)
    add_text_box(s, Inches(0.7), Inches(1.7), Inches(12), Inches(0.35),
                 "QUESTIONS AND DISCUSSION", FONT, 16, GOLD, bold=True, align=PP_ALIGN.CENTER)
    add_text_box(s, Inches(0.7), Inches(2.2), Inches(12), Inches(1.0),
                 "Thank You", FONT_SERIF, 64, WHITE, bold=True, align=PP_ALIGN.CENTER)
    rect(s, Inches(5.9), Inches(3.35), Inches(1.55), Inches(0.05), GOLD)
    add_text_box(s, Inches(1.5), Inches(3.65), Inches(10.3), Inches(0.7),
                 "Hounding the Silicon Horizons", FONT_SERIF, 25, GOLD, align=PP_ALIGN.CENTER)
    add_text_box(s, Inches(1.5), Inches(4.4), Inches(10.3), Inches(0.4),
                 "Jestin George Vazhayil   ·   Roll No. 414416029", FONT, 18, LIGHT_ON_DARK,
                 align=PP_ALIGN.CENTER)
    add_text_box(s, Inches(1.5), Inches(4.85), Inches(10.3), Inches(0.4),
                 "Advisor: Dr. Kai-Ping Huang   ·   23 December 2026", FONT, 18, LIGHT_ON_DARK,
                 align=PP_ALIGN.CENTER)
    add_transition(s, "fade")

    out = "/agent/repos/FC/thesis-presentation/Thesis_Presentation.pptx"
    prs.save(out)
    print("saved", out, "slides", len(prs.slides))
    return out


def connector(slide, x1, y1, x2, y2, color=NAVY, width=1.5, dashed=False, kind=1):
    line = slide.shapes.add_connector(kind, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    line.line.color.rgb = color
    line.line.width = Pt(width)
    if dashed:
        ln = line.line._get_or_add_ln()
        prst = ln.find(qn("a:prstDash"))
        if prst is None:
            prst = etree.SubElement(ln, qn("a:prstDash"))
        prst.set("val", "dash")
    # arrow head
    ln = line.line._get_or_add_ln()
    tail = ln.find(qn("a:tailEnd"))
    if tail is None:
        tail = etree.SubElement(ln, qn("a:tailEnd"))
    tail.set("type", "triangle")
    tail.set("w", "med")
    tail.set("len", "med")
    return line


def fw_box(slide, x, y, w, h, fill, title, subtitle=None, title_size=13, sub_size=11, title_color=NAVY):
    box = rrect(slide, Inches(x), Inches(y), Inches(w), Inches(h), fill, NAVY_SOFT, 1.0, 0.12)
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.08)
    tf.margin_right = Inches(0.08)
    tf.margin_top = Inches(0.04)
    tf.margin_bottom = Inches(0.04)
    tf._txBody.bodyPr.set("anchor", "ctr")
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    run = p.add_run()
    set_run(run, title, FONT, title_size, title_color, True)
    if subtitle:
        p2 = tf.add_paragraph()
        p2.alignment = PP_ALIGN.CENTER
        p2.space_before = Pt(2)
        run2 = p2.add_run()
        set_run(run2, subtitle, FONT, sub_size, SLATE, False)
    return box


def draw_framework(slide):
    add_text_box(slide, Inches(0.55), Inches(1.26), Inches(4), Inches(0.22),
                 "PHASE 1  ·  MIGRATION", FONT, 12, GOLD_DEEP, bold=True)

    fw_box(slide, 0.50, 1.50, 3.28, 0.88, PUSH_BG,
           "Perceived Domestic Push Factors",
           "K-Shaped Growth, Deficient R&D, Gated Infrastructural Costs, Low-Rung Focus",
           13, 11)
    fw_box(slide, 0.50, 2.50, 3.28, 0.78, PULL_BG,
           "Perceived Taiwanese Pull Factors",
           "Structural Density & Semiconductor Ecosystem",
           13, 11)
    fw_box(slide, 4.85, 1.88, 2.55, 0.92, INTENT_BG,
           "Migration Intentions Toward Taiwan", None, 14, 11)
    fw_box(slide, 8.05, 1.48, 4.70, 0.70, FACIL_BG,
           "Perceived Taiwan Gov. Facilitation",
           "Diplomatic Deals, Gold Card Visa, New Southbound Policy",
           13, 11)
    fw_box(slide, 9.55, 2.48, 3.20, 0.78, RELOC_BG,
           "Actual Relocation to Taiwan", None, 15, 11)

    # H1 / H2 into intentions
    connector(slide, 3.78, 1.94, 4.85, 2.18, NAVY, 1.5)
    connector(slide, 3.78, 2.89, 4.85, 2.50, NAVY, 1.5)
    # Intention -> Relocation
    connector(slide, 7.40, 2.34, 9.55, 2.87, NAVY, 1.5)
    # H3 moderation: dashed arrow from facilitation down onto the relocation path
    connector(slide, 8.70, 2.18, 8.70, 2.58, TEAL, 1.35, dashed=True)

    add_text_box(slide, Inches(4.00), Inches(1.70), Inches(0.75), Inches(0.20),
                 "H1 (+)", FONT, 12, NAVY, bold=True)
    add_text_box(slide, Inches(4.22), Inches(2.98), Inches(0.85), Inches(0.22),
                 "H2 (+)", FONT, 12, NAVY, bold=True)
    add_text_box(slide, Inches(8.82), Inches(2.22), Inches(0.85), Inches(0.20),
                 "H3 (W)", FONT, 12, TEAL, bold=True)

    add_text_box(slide, Inches(0.55), Inches(3.40), Inches(5), Inches(0.22),
                 "PHASE 2  ·  AFTER ARRIVAL", FONT, 12, TEAL, bold=True)
    bar = rrect(slide, Inches(0.50), Inches(3.64), Inches(12.30), Inches(0.44), WORK_BG, NAVY_SOFT, 1.0, 0.18)
    shape_text(bar, "Workplace Integration of Indian STEM Talent", FONT, 15, NAVY, True)

    fw_box(slide, 2.20, 4.38, 3.85, 0.72, MED_BG,
           "R&D Teams’ Absorptive Capacity (M1)", None, 14, 11)
    fw_box(slide, 8.20, 4.38, 4.15, 0.72, OUT_BG,
           "Perceived Dynamic Capabilities of Taiwanese Firms", None, 14, 11)

    # Vertical H4 from workplace bar into M1, then across to dynamic capabilities
    connector(slide, 4.12, 4.08, 4.12, 4.38, NAVY, 1.5)
    connector(slide, 6.05, 4.74, 8.20, 4.74, NAVY, 1.5)
    add_text_box(slide, Inches(4.22), Inches(4.10), Inches(0.75), Inches(0.20),
                 "H4 (+)", FONT, 12, NAVY, bold=True)

    rrect(slide, Inches(1.45), Inches(5.38), Inches(5.70), Inches(1.18), IVORY, TEAL, 1.25, 0.08)
    fw_box(slide, 1.65, 5.52, 1.65, 0.58, MED_BG, "PO Fit", None, 14)
    fw_box(slide, 3.45, 5.52, 1.65, 0.58, MED_BG, "PJ Fit", None, 14)
    fw_box(slide, 5.25, 5.52, 1.70, 0.58, MED_BG, "Cross-Cultural Adjustment", None, 12)
    add_text_box(slide, Inches(1.60), Inches(6.16), Inches(5.40), Inches(0.28),
                 "Parallel mediation  (M2a, M2b, M2c)", FONT, 12, TEAL, bold=True, align=PP_ALIGN.CENTER)

    fw_box(slide, 8.20, 5.52, 4.15, 0.78, OUT_BG,
           "Long-Term Retention Intention", None, 15)

    connector(slide, 4.12, 5.10, 4.12, 5.38, NAVY, 1.5)
    connector(slide, 7.15, 5.91, 8.20, 5.91, NAVY, 1.5)
    add_text_box(slide, Inches(4.22), Inches(5.12), Inches(0.75), Inches(0.20),
                 "H5 (+)", FONT, 12, NAVY, bold=True)

    rrect(slide, Inches(0.50), Inches(6.68), Inches(12.30), Inches(0.40), WHITE, LINE, 1.0, 0.2)
    add_text_box(slide, Inches(0.68), Inches(6.68), Inches(1.05), Inches(0.40),
                 "Legend", FONT, 13, NAVY, bold=True, anchor=MSO_ANCHOR.MIDDLE)
    connector(slide, 1.85, 6.88, 2.50, 6.88, NAVY, 1.5)
    add_text_box(slide, Inches(2.60), Inches(6.68), Inches(1.55), Inches(0.40),
                 "Direct Effect", FONT, 13, SLATE, anchor=MSO_ANCHOR.MIDDLE)
    add_text_box(slide, Inches(4.40), Inches(6.68), Inches(3.10), Inches(0.40),
                 "Outlined box: Parallel Mediation", FONT, 13, SLATE, anchor=MSO_ANCHOR.MIDDLE)
    connector(slide, 7.70, 6.88, 8.35, 6.88, TEAL, 1.35, dashed=True)
    add_text_box(slide, Inches(8.45), Inches(6.68), Inches(1.70), Inches(0.40),
                 "Moderation", FONT, 13, SLATE, anchor=MSO_ANCHOR.MIDDLE)


if __name__ == "__main__":
    build()
