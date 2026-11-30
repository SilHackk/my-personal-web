# silvijabu.com

Personal site of Silvija Būbnelytė: AI Systems student at VILNIUS TECH, building an explainable AI makeup consultant.

Plain static site: HTML, CSS and JavaScript, no build step. GitHub Pages serves `index.html` from the `main` branch.

## Files

```
index.html        all page content in English (texts, images, sections)
lt/index.html     the same page in Lithuanian (silvijabu.com/lt/)
css/variables.css colours, fonts, spacing (start here)
css/base.css      shared styles, typography, buttons, photo frames
css/header.css    top menu
css/hero.css      first screen
css/sections.css  all page sections
css/form.css      contact form
css/footer.css    footer
css/responsive.css mobile and tablet
js/site.js        dark mode, mobile menu, animations, missing-photo slots
images/           photos (.jpg / .jpeg / .png / .webp)
favicon.svg       browser tab icon
html/             redirects from old page URLs to sections of index.html
client/, server/  separate MERN course project (contact messages CRUD)
```

## Kaip redaguoti

- **Tekstas:** `index.html` (anglų k.) ir `lt/index.html` (lietuvių k.). Pakeitus vieną, pakeisk ir kitą. Sekcijos pažymėtos komentarais `<!-- ===== PAVADINIMAS ===== -->`.
- **Nuotrauka:** įmesk failą į `images/` ir pakeisk `src="images/..."`. Visų nuotraukų vietų sąrašas (failų pavadinimai ir proporcijos) yra `index.html` viršuje. Kol failo nėra, svetainėje ta vieta paslepiama, o kompiuteryje rodomas laukas su failo pavadinimu.
- **Išskleidžiamas tekstas:** viskas, kas yra `<details> ... </details>` viduje, matosi paspaudus „Read more“.
- **Nuotraukos pozicija:** `style="--focus: 50% 20%"` ant `<img>` (X kairė→dešinė, Y viršus→apačia).
- **Nuotraukos proporcija:** `style="--ratio: 4 / 5"` ant `<figure class="photo">`.
- **Spalvos, šriftai, tarpai:** `css/variables.css`. Kitos dizaino dalys yra atskiruose `css/` failuose (žr. sąrašą viršuje).
- Atviri klausimai pažymėti `[[TODO: ...]]` komentaruose `index.html`.

Peržiūra lokaliai: atidaryk `index.html` naršyklėje arba paleisk `python -m http.server 8000` ir eik į http://localhost:8000.

Patarimas: didelės nuotraukos lėtina puslapį. Prieš įkeliant verta jas sumažinti iki ~1600 px ilgesnės kraštinės (pvz., per squoosh.app).

## MERN course project (client/, server/)

A React (Vite) + Express + MongoDB Atlas app for creating, reading, updating and deleting contact messages.

```bash
cd server && npm install && npm run dev      # needs server/.env: MONGO_URI=..., PORT=5000
cd client && npm install && npm run dev
```
