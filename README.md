# Saloria — Premium Hair & Beauty Studio

A single-page, fully responsive marketing website for a premium hair & beauty salon.
Built as **static HTML + Tailwind (CDN) + GSAP** — no build step, no `npm install`,
deployable by simply uploading the folder.

---

## 📁 Project structure

```
New Salon Site/
├── index.html          ← the whole site (all sections)
├── css/
│   └── styles.css       ← design tokens, components, keyframes, reduced-motion
├── js/
│   └── main.js          ← GSAP scroll animations, accordion, menu, form logic
├── assets/
│   └── images/          ← 28 optimised photos used across the site
├── .claude/             ← local preview helper (NOT needed for deployment)
└── README.md
```

> The `.claude/` folder only contains a tiny local preview server. You do **not**
> need to upload it.

---

## 🎨 Design system

| Token | Value | Use |
|-------|-------|-----|
| Espresso | `#48120e` | Primary text, dark sections, buttons |
| Brick | `#b82020` | Accents, links, ratings, highlights |
| Cream | `#f6efe5` | Page background |
| Cream 200 | `#efe5d6` | Alternating section background |
| **Font** | **Rethink Sans** (Google Fonts) | Headings + body |

Sections: Hero · Product marquee · Solutions · Services · Why Us · Process ·
Testimonials · Gallery · FAQ · Booking · Footer.

---

## 👀 Preview locally

Any static server works. Two easy options:

**Node (already installed on this machine)**
```bash
npx serve .
```

**VS Code** → install the "Live Server" extension → right-click `index.html` → *Open with Live Server*.

Then open the printed `http://localhost:…` URL.

---

## 🚀 Deploy to Hostinger

This is a **static site**, so it runs on *any* Hostinger plan — Shared, Premium,
Business **or** Node.js. There is nothing to compile and no server code required.

### Option A — File Manager (easiest)
1. Log in to **hPanel → Files → File Manager**.
2. Open the `public_html` folder.
3. Upload **`index.html`**, the **`css/`**, **`js/`**, and **`assets/`** folders
   (you can zip them, upload the zip, then "Extract"). Do **not** upload `.claude/`.
4. Visit your domain — done.

### Option B — FTP
Connect with FileZilla using your Hostinger FTP credentials and drag the same
files into `public_html`.

### About the Node.js plan
If your hosting is the **Node.js** plan, you have two choices:
- **Recommended:** just drop the static files in `public_html` and serve them
  directly — no Node app needed.
- Or, if the plan requires a Node entry point, point it at a static server such
  as `npx serve public_html`. There is **no compatibility risk either way** — the
  site is plain HTML/CSS/JS.

> Tailwind and GSAP load from their public CDNs, so the visitor's browser fetches
> them automatically. No extra setup. (If you ever want a 100% self-hosted build,
> see "Going production-grade" below.)

---

## ✏️ Customising

- **Salon name / copy:** edit the text directly in `index.html`.
- **Contact details:** search `index.html` for `hello@saloria.com`,
  `+1 (555) 012 3456`, and `24 Maple Avenue` and replace.
- **Colours / fonts:** change the values in the `tailwind.config` block at the top
  of `index.html` *and* the `:root` variables in `css/styles.css`.
- **Photos:** drop replacements into `assets/images/` and update the `src` in
  `index.html` (keep similar aspect ratios for the cleanest layout).
- **Prices & services:** edit the Services section cards in `index.html`.

### Wiring up the booking form
The form is currently **front-end only** (validation + success message, no email
sent). To make it live, point it at a form service:

- **Formspree:** set `<form action="https://formspree.io/f/your-id" method="POST">`
  and remove the `e.preventDefault()` simulation in `js/main.js`, **or**
- **EmailJS / your booking tool:** call its API inside the submit handler in
  `js/main.js` where the success `setTimeout` currently runs.

---

## 🧩 Going production-grade (optional)

For maximum performance you can later:
- Compile Tailwind to a purged static CSS file (removes the dev-CDN console notice).
- Self-host the GSAP and font files.
- Convert the largest photos to `.webp`/`.avif`.

None of these are required for the site to work or to deploy on Hostinger.

---

## ♿ Built-in quality

- Responsive at 375 / 768 / 1024 / 1440px with no horizontal scroll.
- Keyboard-accessible nav, focus rings, labelled form fields, descriptive `alt` text.
- Respects `prefers-reduced-motion` (animations disabled for those users).
- Graceful fallback: if JavaScript or the CDN fails, all content still shows.
