#!/usr/bin/env bash
# Re-runs the content audit from the original files. Needs: pandoc, pdftotext (poppler), python3 with openpyxl, node.
# Usage: bash audit/run_audit.sh   (run from the bundle root)
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; W="$(mktemp -d)"; mkdir -p "$W/txt"
for f in "$ROOT"/source-files/*.docx; do b=$(basename "$f" .docx); pandoc "$f" -t markdown --wrap=none -o "$W/txt/$b.md"; done
pdftotext "$ROOT/source-files/01_Self-Paced_Cybersecurity_Internship_Handbook.pdf" "$W/txt/handbook_pdf_raw.txt"
python3 -I - "$ROOT/source-files/04_Self-Paced_Tracker.xlsx" > "$W/xlsx_dump.txt" <<'PY'
import sys,openpyxl
wb=openpyxl.load_workbook(sys.argv[1])
for ws in wb:
    for row in ws.iter_rows():
        for c in row:
            if c.value is not None and not str(c.value).startswith('='): print(c.value)
PY
echo "== 1. Content strings versus source files =="; node "$ROOT/audit/audit_content.js" "$W" "$ROOT/cyber-internship-app"
echo "== 2. Answer keys, quiz order, module links, link list =="; node "$ROOT/audit/audit_logic.js" "$W" "$ROOT/cyber-internship-app"
echo "== 3. PDF versus Word handbook =="; python3 -I "$ROOT/audit/compare_pdf_docx.py" "$W"
rm -rf "$W"
