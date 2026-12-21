from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
PUBLIC.mkdir(exist_ok=True)
OUTPUT = PUBLIC / "cv.pdf"

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CVName", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=19, leading=21, textColor=colors.HexColor("#111111"), alignment=0, spaceAfter=2))
styles.add(ParagraphStyle(name="CVRole", parent=styles["Normal"], fontSize=8, leading=10, textColor=colors.HexColor("#555555"), spaceAfter=5))
styles.add(ParagraphStyle(name="CVContact", parent=styles["Normal"], fontSize=7.2, leading=9.5, textColor=colors.HexColor("#333333")))
styles.add(ParagraphStyle(name="CVSection", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=8.7, leading=10, textColor=colors.HexColor("#111111"), spaceBefore=6, spaceAfter=2, keepWithNext=True))
styles.add(ParagraphStyle(name="CVBody", parent=styles["BodyText"], fontSize=7.2, leading=9.2, textColor=colors.HexColor("#292929"), spaceAfter=1.5))
styles.add(ParagraphStyle(name="CVProject", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=7.3, leading=8.5, textColor=colors.HexColor("#111111"), spaceBefore=1.5, spaceAfter=1))
styles.add(ParagraphStyle(name="CVFoot", parent=styles["Normal"], fontSize=6.4, leading=8, textColor=colors.HexColor("#666666")))

story = [
    Paragraph("OLAMIDE JOSEPH OLUWADAMILARE", styles["CVName"]),
    Paragraph("FRONTEND DEVELOPER  |  B.ENG. PETROLEUM ENGINEERING STUDENT", styles["CVRole"]),
    Paragraph("Nigeria  ·  +234 814 914 8942  ·  josephola577@gmail.com<br/>GitHub: github.com/olamidejoseph  ·  LinkedIn: linkedin.com/in/olamide-joseph-smspe-smacs-b74991346", styles["CVContact"]),
    Spacer(1, 2 * mm),
]

def section(title, body):
    story.append(Paragraph(title.upper(), styles["CVSection"]))
    story.append(Paragraph(body, styles["CVBody"]))

section("Professional Summary", "Frontend Developer with practical experience building and deploying responsive web interfaces using HTML, CSS, JavaScript, React and Tailwind CSS. Also developing familiarity with Python and FastAPI while exploring AI-assisted products. Interested in clear interface design, accessible experiences and continuous improvement through building.")
section("Technical Skills", "<b>Languages:</b> HTML5, CSS3, JavaScript (ES6+), Python<br/><b>Frameworks & styling:</b> React.js, Tailwind CSS, FastAPI<br/><b>Development:</b> Responsive UI, component-based development, accessibility fundamentals, debugging<br/><b>Tools:</b> Visual Studio Code, GitHub, Vercel")
story.append(Paragraph("SELECTED PROJECTS", styles["CVSection"]))

projects = [
    ("SOLARIS 3D — Interactive Solar System Explorer", "Three.js-based 3D experience exploring planetary selection, orbital motion, camera controls and planetary information. Source available on GitHub."),
    ("Edit Scout AI — AI-assisted Web App", "A web product exploring focused discovery of work opportunities for video editors. Frontend and product interface implementation."),
    ("OTOBONG — Brand + Digital Experience", "Fashion-focused digital experience exploring brand identity, editorial typography, responsive presentation and motion."),
    ("Mark Box — Product Experience", "Fresh-food sourcing concept focused on service clarity, product presentation and a direct path from need to supply."),
    ("Birthday Wishlist — Personal Web Experience", "Personalised birthday experience with wishlist ideas, contributions and a message wall. In progress."),
    ("WhatsApp Status Web — Web Application", "Browser-based project exploring a streamlined interface for WhatsApp status content."),
]
for title, description in projects:
    story.append(KeepTogether([
        Paragraph(title, styles["CVProject"]),
        Paragraph(description, styles["CVBody"]),
    ]))

story.append(Paragraph("EDUCATION & DEVELOPMENT", styles["CVSection"]))
story.append(Paragraph("<b>University of Uyo, Akwa Ibom State, Nigeria</b> — B.Eng. Petroleum Engineering, currently 400 Level (2023–2028 expected).", styles["CVBody"]))
story.append(Paragraph("<b>Certification:</b> PY50 Frontend Web Development.", styles["CVBody"]))
story.append(Paragraph("<b>Achievement:</b> First-place winner, ACS150 LinkedIn Challenge.", styles["CVBody"]))
story.append(Paragraph("<b>Leadership:</b> ALP Team Lead, Society of Petroleum Engineers, University of Uyo Student Chapter.", styles["CVBody"]))
story.extend([Spacer(1, 2 * mm), Paragraph("Portfolio: olamidejoseph.github.io/the-blackbox-phase-1/  ·  References available on request", styles["CVFoot"])])

document = SimpleDocTemplate(str(OUTPUT), pagesize=A4, rightMargin=15 * mm, leftMargin=15 * mm, topMargin=11 * mm, bottomMargin=10 * mm, title="Olamide Joseph Oluwadamilare — CV", author="Olamide Joseph Oluwadamilare")
document.build(story)
print(f"Generated {OUTPUT}")
