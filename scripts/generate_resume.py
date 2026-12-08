from pathlib import Path
import textwrap

PAGE_WIDTH = 595
PAGE_HEIGHT = 842
LEFT = 44
RIGHT = 551
Y = 800

commands = []


def escape(value: str) -> str:
    return value.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def set_color(red: float, green: float, blue: float) -> None:
    commands.append(f"{red:.3f} {green:.3f} {blue:.3f} rg")


def text(value: str, x: float, y: float, size: float = 9.2, bold: bool = False, color=(0.12, 0.14, 0.2)) -> None:
    set_color(*color)
    font = "F2" if bold else "F1"
    commands.append(f"BT /{font} {size} Tf 1 0 0 1 {x:.2f} {y:.2f} Tm ({escape(value)}) Tj ET")


def paragraph(value: str, size: float = 9.2, leading: float = 12.4, width: int = 104, color=(0.25, 0.28, 0.35)) -> None:
    global Y
    set_color(*color)
    font = "F1"
    for line in textwrap.wrap(value, width=width, break_long_words=False, break_on_hyphens=False):
        commands.append(f"BT /{font} {size} Tf 1 0 0 1 {LEFT:.2f} {Y:.2f} Tm ({escape(line)}) Tj ET")
        Y -= leading


def line(y: float, color=(0.84, 0.85, 0.89)) -> None:
    set_color(*color)
    commands.append(f"0.6 w {LEFT} {y:.2f} m {RIGHT} {y:.2f} l S")


def section(title: str) -> None:
    global Y
    Y -= 8
    text(title.upper(), LEFT, Y, size=9.2, bold=True, color=(0.42, 0.27, 0.72))
    Y -= 8
    line(Y)
    Y -= 15


def labeled(label: str, value: str, size: float = 9.0) -> None:
    global Y
    text(f"{label}:", LEFT, Y, size=size, bold=True)
    value_x = LEFT + len(label) * size * 0.52 + 8
    max_chars = max(30, int((RIGHT - value_x) / (size * 0.5)))
    for value_line in textwrap.wrap(value, width=max_chars, break_long_words=False, break_on_hyphens=False):
        text(value_line, value_x, Y, size=size, color=(0.25, 0.28, 0.35))
        Y -= 12.0


text("Burri Eeswara Prasanna Kumari", LEFT, Y, size=21, bold=True, color=(0.08, 0.09, 0.15))
Y -= 24
text("Aspiring Software Developer | AI & IoT Enthusiast", LEFT, Y, size=10.5, color=(0.42, 0.27, 0.72))
Y -= 15
text("Email: prasannaburri7@gmail.com   |   Phone: 8328077882", LEFT, Y, size=9, color=(0.25, 0.28, 0.35))
Y -= 14
line(Y, color=(0.55, 0.45, 0.8))
Y -= 20
paragraph("B.Tech student interested in Python, Artificial Intelligence, Web Development and IoT. I enjoy building practical projects and exploring new technologies to solve real-world problems.", size=9.2, leading=12.4, width=108)

section("Technical Skills")
labeled("Languages", "C, C++, Java, Python")
labeled("Web", "HTML, CSS, React.js")
labeled("Backend & Data", "Flask, SQL, MySQL")
labeled("Hardware & IoT", "Arduino, ESP32, Sensors")
labeled("AI & Vision", "Artificial Intelligence, Machine Learning, OpenCV")

section("Projects")
projects = [
    ("IoT Door Security System", "Sensor-based intrusion detection with a buzzer alert for unauthorized entry."),
    ("AI Personal Fashion Stylist", "Personalized outfit and color recommendations using preferences, occasion and budget."),
    ("IoT Smart Traffic Signal System", "IR sensor-based vehicle density detection for adaptive traffic signal control."),
    ("IoT-Based Smart Plant Monitoring System", "Soil moisture and environmental monitoring with watering alerts."),
]
for title_value, description in projects:
    text(title_value, LEFT, Y, size=9.6, bold=True)
    Y -= 12
    paragraph(description, size=8.8, leading=11.4, width=112)
    Y -= 3

section("Education")
labeled("B.Tech", "2023-2027")
labeled("Pragati Junior College", "2021-2023")
labeled("Srividya High School", "2020-2021")

section("Certifications & Achievements")
labeled("Certifications", "Python & AI - Hippo Cloud; AI Management - NPTEL; Soft Skills - Nandi Foundation", size=8.8)
labeled("Achievements", "Science Day prizes; Kho-Kho wins; Throwball wins", size=8.8)

if Y < 42:
    raise RuntimeError(f"Resume content exceeds one page: y={Y:.1f}")

set_color(0.55, 0.57, 0.64)
commands.append(f"0.5 w {LEFT} 34 m {RIGHT} 34 l S")
commands.append(f"BT /F1 7.5 Tf 1 0 0 1 {LEFT} 22 Tm (LinkedIn: linkedin.com/in/b-eeswara-prasanna-kumari-a61b832a2   |   GitHub and project links to be added) Tj ET")

content = ("\n".join(commands) + "\n").encode("ascii")
objects = [
    b"<< /Type /Catalog /Pages 2 0 R /Info 7 0 R >>",
    b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {PAGE_WIDTH} {PAGE_HEIGHT}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>".encode("ascii"),
    b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    f"<< /Length {len(content)} >>\nstream\n".encode("ascii") + content + b"endstream",
    b"<< /Title (Burri Eeswara Prasanna Kumari - Resume) /Author (Burri Eeswara Prasanna Kumari) >>",
]

pdf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
offsets = [0]
for index, obj in enumerate(objects, start=1):
    offsets.append(len(pdf))
    pdf.extend(f"{index} 0 obj\n".encode("ascii"))
    pdf.extend(obj)
    pdf.extend(b"\nendobj\n")

xref_offset = len(pdf)
pdf.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
pdf.extend(b"0000000000 65535 f \n")
for offset in offsets[1:]:
    pdf.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
pdf.extend(f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode("ascii"))

output = Path(__file__).resolve().parents[1] / "assets" / "Burri-Eeswara-Prasanna-Kumari-Resume.pdf"
output.write_bytes(pdf)
print(f"Created {output}")
