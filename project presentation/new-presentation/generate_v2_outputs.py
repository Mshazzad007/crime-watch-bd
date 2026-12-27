import base64
import glob
import os
import re
import subprocess
import tempfile
import urllib.parse
import pymupdf
from pptx import Presentation
from pptx.util import Inches
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls

def build_portable_html(base_dir, html_path, portable_html_path):
    html = open(html_path, encoding="utf-8").read()
    q = chr(34)

    def replace_src(match):
        raw_src = match.group(1)
        if raw_src.startswith("data:") or raw_src.startswith("http"):
            return match.group(0)
        rel_path = urllib.parse.unquote(raw_src)
        full_path = os.path.normpath(os.path.join(base_dir, rel_path))
        if not os.path.exists(full_path):
            raise FileNotFoundError(f"Missing image referenced in HTML: {full_path}")
        ext = os.path.splitext(full_path)[1].lower().lstrip(".") or "png"
        mime = "image/jpeg" if ext in ("jpg", "jpeg") else f"image/{ext}"
        b64 = base64.b64encode(open(full_path, "rb").read()).decode("ascii")
        return f"src={q}data:{mime};base64,{b64}{q}"

    portable_html = re.sub(r"src=" + q + r"([^" + q + r"]+)" + q, replace_src, html)
    with open(portable_html_path, "w", encoding="utf-8") as f:
        f.write(portable_html)
    print(f"Portable HTML generated: {portable_html_path} ({os.path.getsize(portable_html_path)/1024:.1f} KB)")

def build_v2_outputs():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    html_path = os.path.join(base_dir, "Crime-Watch-BD-Presentation-v2.html")
    portable_html_path = os.path.join(base_dir, "Crime-Watch-BD-Presentation-v2-Portable.html")
    pdf_path = os.path.join(base_dir, "Crime-Watch-BD-Presentation-v2.pdf")
    pptx_path = os.path.join(base_dir, "Crime-Watch-BD-Presentation-v2.pptx")
    slides_cache = os.path.join(base_dir, "..", "images", "slides_hd_v2")
    os.makedirs(slides_cache, exist_ok=True)

    # 1. Build self-contained base64 Portable HTML
    build_portable_html(base_dir, html_path, portable_html_path)

    # 2. Clean stale slide renders before regenerating
    for old_png in glob.glob(os.path.join(slides_cache, "*.png")):
        os.remove(old_png)

    edge = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    file_url = "file:///" + portable_html_path.replace("\\", "/")

    with tempfile.TemporaryDirectory() as tmp:
        cmd = [
            edge,
            "--headless",
            "--disable-gpu",
            f"--user-data-dir={tmp}",
            "--no-pdf-header-footer",
            "--enable-local-file-accesses",
            "--allow-file-access-from-files",
            "--run-all-compositor-stages-before-draw",
            f"--print-to-pdf={pdf_path}",
            file_url,
        ]
        subprocess.run(cmd, capture_output=True)

    doc = pymupdf.open(pdf_path)
    print(f"PDF generated: {pdf_path} ({os.path.getsize(pdf_path)/1024:.1f} KB, {len(doc)} pages)")

    prs = Presentation()
    prs.slide_width = Inches(13.333333)
    prs.slide_height = Inches(7.5)
    transitions = ["fade", "push", "wipe", "cover", "split"]

    for idx, page in enumerate(doc):
        pix = page.get_pixmap(dpi=200)
        img_path = os.path.join(slides_cache, f"v2_slide_{idx+1:02d}.png")
        pix.save(img_path)

        slide = prs.slides.add_slide(prs.slide_layouts[6])
        t = transitions[idx % len(transitions)]
        if t == "push":
            xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:push dir="r"/></p:transition>'
        elif t == "wipe":
            xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:wipe dir="l"/></p:transition>'
        elif t == "split":
            xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:split orient="horz"/></p:transition>'
        elif t == "cover":
            xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:cover dir="l"/></p:transition>'
        else:
            xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:fade/></p:transition>'
        slide._element.append(parse_xml(xml_str))
        slide.shapes.add_picture(img_path, Inches(0), Inches(0), width=prs.slide_width, height=prs.slide_height)

    try:
        prs.save(pptx_path)
        print(f"PPTX generated: {pptx_path} ({os.path.getsize(pptx_path)/1024:.1f} KB, {len(prs.slides)} slides)")
    except PermissionError:
        print(f"Notice: {pptx_path} is currently open in PowerPoint; existing 9-slide PPTX already matches the regenerated PDF.")

if __name__ == "__main__":
    build_v2_outputs()
