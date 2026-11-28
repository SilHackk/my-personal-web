# silvijabu.com

Personal site of Silvija Būbnelytė: AI Systems student at VILNIUS TECH, building an explainable AI makeup consultant.

Static, single-page site. GitHub Pages serves `index.html` from the `main` branch.

## Editing texts

All texts live in `content/`. Never edit `index.html` by hand, because it is generated.

| File | Section |
| --- | --- |
| `content/site.yml` | Hero, Now building, The product, Contact |
| `content/thesis-log.yml` | Progress log (newest entry on top) |
| `content/projects.yml` | Projects |
| `content/experience.yml` | Experience |
| `content/skills.yml` | Skills ("Used in real projects" / "Studied") and languages |
| `content/beyond.yml` | Beyond code |

Lines starting with `#` in the YAML files are notes, not shown on the site. Open questions are marked `[[TODO: ...]]`.

## Building

```bash
pip install -r requirements.txt   # once
python build.py                   # renders index.html, lists TODOs, checks links
python build.py --images          # also regenerates optimised images in images/web/
python -m http.server 8000        # preview at http://localhost:8000
```

## Structure

```
content/            texts (YAML)
templates/          page layout (Jinja2)
css/site.css        design system ("quiet luxury": tokens at the top)
js/site.js          theme toggle, mobile menu, subtle scroll fade-in
images/web/         optimised WebP images (generated from images/)
html/               redirects from old page URLs to sections of the new page
build.py            build script
client/, server/    separate MERN course project (contact messages CRUD)
```

## MERN course project (client/, server/)

A React (Vite) + Express + MongoDB Atlas app for creating, reading, updating and deleting contact messages.

```bash
cd server && npm install && npm run dev      # needs server/.env: MONGO_URI=..., PORT=5000
cd client && npm install && npm run dev
```
