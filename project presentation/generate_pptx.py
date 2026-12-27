import os
import pymupdf
import pptx
from pptx import Presentation
from pptx.util import Inches
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls

def generate_pixel_perfect_animated_pptx():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    pdf_path = os.path.join(script_dir, "Crime-Watch-BD-Presentation.pdf")
    
    # Primary target file, and fallback names if PowerPoint app has locked the original
    target_names = [
        "Crime-Watch-BD-Presentation-Final.pptx",
        "Crime-Watch-BD-Presentation.pptx"
    ]
    
    slides_img_dir = os.path.join(script_dir, "images", "slides_hd")
    os.makedirs(slides_img_dir, exist_ok=True)
    
    if not os.path.exists(pdf_path):
        print(f"Error: {pdf_path} not found!")
        return False
        
    print(f"Opening PDF: {pdf_path}")
    doc = pymupdf.open(pdf_path)
    total_pages = len(doc)
    print(f"Found {total_pages} pages in PDF.")
    
    prs = Presentation()
    prs.slide_width = Inches(13.333333)
    prs.slide_height = Inches(7.5)
    
    transitions = [
        "fade",   # Slide 1: Cover
        "push",   # Slide 2: Mission
        "wipe",   # Slide 3: Problem
        "cover",  # Slide 4: Tech Stack
        "split",  # Slide 5: Home Page
        "push",   # Slide 6: Submit Form
        "fade",   # Slide 7: How it Works
        "wipe",   # Slide 8: Emergency
        "cover",  # Slide 9: Reports
        "push",   # Slide 10: Privacy
        "split",  # Slide 11: Geography
        "wipe",   # Slide 12: Progress
        "cover",  # Slide 13: Roadmap
        "fade"    # Slide 14: Conclusion
    ]
    
    def add_slide_transition(slide, trans_type="fade"):
        try:
            if trans_type == "push":
                xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:push dir="r"/></p:transition>'
            elif trans_type == "wipe":
                xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:wipe dir="l"/></p:transition>'
            elif trans_type == "split":
                xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:split orient="horz"/></p:transition>'
            elif trans_type == "cover":
                xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:cover dir="l"/></p:transition>'
            else:
                xml_str = f'<p:transition {nsdecls("p")} spd="med" advClick="1"><p:fade/></p:transition>'
            element = parse_xml(xml_str)
            slide._element.append(element)
        except Exception as e:
            print(f"Warning: could not inject transition XML: {e}")

    for idx in range(total_pages):
        img_filename = f"slide_{idx+1:02d}.png"
        img_filepath = os.path.join(slides_img_dir, img_filename)
        
        # If not already rendered, render from PDF
        if not os.path.exists(img_filepath):
            page = doc[idx]
            pix = page.get_pixmap(dpi=200)
            pix.save(img_filepath)
            print(f"Rendered Page {idx+1}/{total_pages} -> {img_filename}")
        else:
            print(f"Using cached high-DPI slide: {img_filename}")
        
        blank_layout = prs.slide_layouts[6]
        slide = prs.slides.add_slide(blank_layout)
        
        trans_name = transitions[idx % len(transitions)]
        add_slide_transition(slide, trans_name)
        
        slide.shapes.add_picture(
            img_filepath,
            Inches(0),
            Inches(0),
            width=prs.slide_width,
            height=prs.slide_height
        )

    saved_files = []
    for name in target_names:
        save_path = os.path.join(script_dir, name)
        try:
            prs.save(save_path)
            size_mb = os.path.getsize(save_path) / (1024 * 1024)
            print(f"SUCCESS: Saved {save_path} ({size_mb:.2f} MB)")
            saved_files.append(save_path)
        except PermissionError:
            print(f"Notice: {name} is currently open in PowerPoint (locked by user).")

    return bool(saved_files)

if __name__ == "__main__":
    generate_pixel_perfect_animated_pptx()
