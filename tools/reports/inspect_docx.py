# -*- coding: utf-8 -*-
from pathlib import Path

from docx import Document

doc = Document(r"e:\Chienbinh\LeTrongTin_225053822_updated.docx")
lines = []
lines.append(f"Paragraphs: {len(doc.paragraphs)}")
for i, p in enumerate(doc.paragraphs):
    lines.append(f"P{i}: [{p.style.name}] {p.text!r}")

lines.append(f"Tables: {len(doc.tables)}")
for ti, t in enumerate(doc.tables):
    lines.append(f"Table {ti}: {len(t.rows)} rows x {len(t.columns)} cols")
    for ri, row in enumerate(t.rows):
        cells = [c.text.replace("\n", " | ") for c in row.cells]
        lines.append(f"  R{ri}: {cells}")

output_path = Path(__file__).resolve().parent / "docx_inspect.txt"
with output_path.open("w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print("done")
