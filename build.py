"""
build.py: builds silvijabu.com from the text in content/*.yml.

    python build.py            # render index.html + redirect pages, check links
    python build.py --images   # also (re)generate optimised images in images/web/

How it works
------------
1. All texts live in content/*.yml (one place, easy to edit).
2. templates/index.html.j2 is the page layout (Jinja2 template).
3. This script merges the two into index.html at the repo root,
   which GitHub Pages serves as https://silvijabu.com/.
4. Old URLs (html/resume.html, ...) become tiny redirect pages,
   so links shared earlier keep working.
5. At the end it lists every [[TODO]] left in content/ and checks
   that every local link/image in index.html actually exists.

Requires: pip install -r requirements.txt
"""

from __future__ import annotations

import re
import sys
from datetime import date
from pathlib import Path

import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content"
TEMPLATES = ROOT / "templates"
WEB_IMAGES = ROOT / "images" / "web"

# ---------------------------------------------------------------------------
# Images: source photo -> optimised WebP crops.
# crop = (ratio_w, ratio_h, focus_x, focus_y); focus 0..1 picks which part of
# the photo to keep when cropping (0 = left/top, 1 = right/bottom).
# widths = the sizes generated for srcset (responsive images).
# ---------------------------------------------------------------------------
IMAGE_JOBS = {
    "portrait": ("images/3.jpeg", (4, 5, 0.5, 0.15), [480, 800, 1080]),
    "makeup": ("images/6.jpeg", (4, 5, 0.04, 0.5), [480, 720]),
    "content": ("images/RAM05150-Edit.jpg", (4, 5, 0.5, 0.6), [480, 720]),
    "alicante": ("images/5.jpeg", (4, 5, 0.5, 0.5), [480, 720]),
}
OG_IMAGE = ("images/3.jpeg", (1200, 630), 0.17)  # social preview card (JPEG)

# Old pages -> section on the new single page.
REDIRECTS = {
    "html/resume.html": "/#experience",
    "html/contact.html": "/#contact",
    "html/projects.html": "/#projects",
    "html/erasmus.html": "/#beyond",
    "html/hobbies.html": "/#beyond",
}


def load_content() -> dict:
    """Read every content/*.yml file into one dict keyed by file name."""
    data = {}
    for path in sorted(CONTENT.glob("*.yml")):
        key = path.stem.replace("-", "_")  # thesis-log.yml -> thesis_log
        data[key] = yaml.safe_load(path.read_text(encoding="utf-8"))
    return data


def crop_to_ratio(im, rw, rh, fx, fy):
    """Crop the largest rw:rh box, positioned by the focus point (fx, fy)."""
    w, h = im.size
    target = rw / rh
    if w / h > target:  # too wide -> trim left/right
        new_w = round(h * target)
        left = round((w - new_w) * fx)
        return im.crop((left, 0, left + new_w, h))
    new_h = round(w / target)  # too tall -> trim top/bottom
    top = round((h - new_h) * fy)
    return im.crop((0, top, w, top + new_h))


def build_images() -> None:
    from PIL import Image, ImageOps

    WEB_IMAGES.mkdir(parents=True, exist_ok=True)
    for name, (src, (rw, rh, fx, fy), widths) in IMAGE_JOBS.items():
        im = ImageOps.exif_transpose(Image.open(ROOT / src)).convert("RGB")
        im = crop_to_ratio(im, rw, rh, fx, fy)
        for w in widths:
            out = im.resize((w, round(w * rh / rw)), Image.LANCZOS)
            out.save(WEB_IMAGES / f"{name}-{w}.webp", "WEBP", quality=80, method=6)
        print(f"  image  {name}: {len(widths)} sizes")

    src, (w, h), fy = OG_IMAGE
    im = ImageOps.exif_transpose(Image.open(ROOT / src)).convert("RGB")
    im = crop_to_ratio(im, w, h, 0.5, fy).resize((w, h), Image.LANCZOS)
    im.save(WEB_IMAGES / "og.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    print("  image  og.jpg")


def image_info(base: str) -> dict:
    """Build srcset data for an image base path like 'images/web/portrait'."""
    name = Path(base).name
    widths = IMAGE_JOBS[name][2]
    rw, rh = IMAGE_JOBS[name][1][:2]
    largest = widths[-1]
    return {
        "src": f"{base}-{widths[1] if len(widths) > 1 else largest}.webp",
        "srcset": ", ".join(f"{base}-{w}.webp {w}w" for w in widths),
        "width": largest,
        "height": round(largest * rh / rw),
    }


def render_page(data: dict) -> None:
    env = Environment(
        loader=FileSystemLoader(TEMPLATES),
        autoescape=True,
        undefined=StrictUndefined,  # a typo in a field name fails loudly
        trim_blocks=True,
        lstrip_blocks=True,
    )
    env.globals["img"] = image_info
    html = env.get_template("index.html.j2").render(**data, year=date.today().year)
    (ROOT / "index.html").write_text(html, encoding="utf-8")
    print("  page   index.html")


def write_redirects() -> None:
    for old, target in REDIRECTS.items():
        page = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Moved · Silvija Būbnelytė</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="https://silvijabu.com{target}">
  <meta http-equiv="refresh" content="0; url={target}">
</head>
<body>
  <p>This page has moved: <a href="{target}">silvijabu.com{target}</a></p>
</body>
</html>
"""
        path = ROOT / old
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(page, encoding="utf-8")
    print(f"  pages  {len(REDIRECTS)} redirects in html/")


def report_todos() -> None:
    todos = []
    for path in sorted(CONTENT.glob("*.yml")):
        for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if "[[TODO" in line:
                todos.append(f"  {path.name}:{n}  {line.strip().lstrip('# ')}")
    if todos:
        print(f"\nOpen TODOs ({len(todos)}):")
        print("\n".join(todos))


def check_links() -> bool:
    """Every local href/src in index.html must exist; every #anchor must have an id."""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    ids = set(re.findall(r'\sid="([^"]+)"', html))
    refs = re.findall(r'(?:href|src)="([^"]+)"', html)
    refs += [u.split()[0] for s in re.findall(r'srcset="([^"]+)"', html) for u in s.split(",")]
    problems = []
    for ref in refs:
        if ref.startswith(("http://", "https://", "mailto:", "tel:")):
            continue
        if ref.startswith("#"):
            if ref[1:] and ref[1:] not in ids:
                problems.append(f"missing anchor {ref}")
        elif not (ROOT / ref.split("#")[0].lstrip("/")).exists():
            problems.append(f"missing file {ref}")
    if problems:
        print("\nLink check FAILED:")
        print("\n".join(f"  {p}" for p in sorted(set(problems))))
        return False
    print(f"\nLink check OK ({len(set(refs))} local references).")
    return True


def main() -> int:
    # Windows consoles default to cp1252, which can't print Lithuanian letters.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    print("Building silvijabu.com")
    if "--images" in sys.argv or not WEB_IMAGES.exists():
        build_images()
    render_page(load_content())
    write_redirects()
    report_todos()
    return 0 if check_links() else 1


if __name__ == "__main__":
    sys.exit(main())
