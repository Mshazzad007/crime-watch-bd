"""
Crime Watch BD — PDF Progress Report Generator
Generates pixel-perfect A4 PDF from Crime-Watch-BD-Project-Brief.html using headless Edge / Chrome.
"""

import os
import subprocess
import sys

def find_browser():
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    return None

def generate_pdf():
    browser = find_browser()
    if not browser:
        print("ERROR: No Edge or Chrome executable found on this system.")
        sys.exit(1)

    script_dir = os.path.dirname(os.path.abspath(__file__))
    html_file = os.path.join(script_dir, "Crime-Watch-BD-Project-Brief.html")
    pdf_file = os.path.join(script_dir, "Crime-Watch-BD-Project-Brief.pdf")

    if not os.path.exists(html_file):
        print(f"ERROR: HTML file not found: {html_file}")
        sys.exit(1)

    print(f"Compiling PDF using: {browser}")
    print(f"Source HTML: {html_file}")
    print(f"Output PDF:  {pdf_file}")

    cmd = [
        browser,
        "--headless",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_file}",
        html_file
    ]

    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode == 0 and os.path.exists(pdf_file):
        size_kb = round(os.path.getsize(pdf_file) / 1024, 2)
        print(f"SUCCESS: Generated PDF successfully! Size: {size_kb} KB")
    else:
        print(f"ERROR: Failed to generate PDF. Return code: {result.returncode}")
        if result.stderr:
            print("stderr:", result.stderr)
        sys.exit(1)

if __name__ == "__main__":
    generate_pdf()
