import os
import subprocess
import sys
import time

def generate_pdf():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    html_path = os.path.join(script_dir, "index.html")
    pdf_path = os.path.join(script_dir, "Crime-Watch-BD-Presentation.pdf")
    
    edge_paths = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Users\Shazzad07\AppData\Local\Microsoft\Edge\Application\msedge.exe"
    ]
    
    edge_exe = None
    for p in edge_paths:
        if os.path.exists(p):
            edge_exe = p
            break
            
    if not edge_exe:
        print("Microsoft Edge executable not found in standard paths.")
        return False
        
    print(f"Using browser: {edge_exe}")
    print(f"Input HTML: {html_path}")
    print(f"Output PDF: {pdf_path}")
    
    file_url = "file:///" + html_path.replace("\\", "/")
    
    cmd = [
        edge_exe,
        "--headless",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--enable-local-file-accesses",
        "--allow-file-access-from-files",
        "--run-all-compositor-stages-before-draw",
        f"--print-to-pdf={pdf_path}",
        file_url
    ]
    
    print("Executing command: " + " ".join(cmd))
    res = subprocess.run(cmd, capture_output=True, text=True)
    
    if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0:
        size_kb = os.path.getsize(pdf_path) / 1024
        print(f"SUCCESS: PDF created at {pdf_path} ({size_kb:.1f} KB)")
        return True
    else:
        print("ERROR: PDF was not generated or has 0 bytes.")
        print(res.stderr)
        return False

if __name__ == "__main__":
    success = generate_pdf()
    sys.exit(0 if success else 1)
