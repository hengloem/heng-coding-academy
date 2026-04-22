# 🌿 Heng Coding Academy — Landing Page

A clean, SEO-optimized landing page for **Heng Coding Academy** (វិទ្យាស្ថានសរសេរកូដ ហេង), built with semantic HTML5, separated CSS and JavaScript. Designed with a Khmer cultural aesthetic, leaf-inspired visuals, and a deep green color palette.

---

## 📁 Project Structure

```
HENG-CODING-ACADEMY/
├── css/
│   └── style.css              # All styles, organized by section
├── images/
│   ├── og-cover.png           # Open Graph cover image (1200×630px)
│   └── logo.png               # Academy logo (512×512px)
├── js/
│   └── main.js                # Leaf animation, nav highlight, year auto-update
├── android-chrome-192x192.png # PWA icon
├── android-chrome-512x512.png # PWA icon large
├── apple-touch-icon.png       # iOS home screen icon
├── favicon-16x16.png          # Browser tab icon small
├── favicon-32x32.png          # Browser tab icon
├── favicon.ico                # Legacy favicon
├── index.html                 # Main page (SEO + semantic HTML5)
├── README.md                  # This file
└── site.webmanifest           # PWA manifest
```

---

## 🔍 SEO Features

### Meta Tags (index.html `<head>`)

| Tag | Purpose |
|-----|---------|
| `<title>` | Primary keyword-rich page title |
| `<meta name="description">` | 155-char search snippet |
| `<meta name="keywords">` | Khmer + English keyword mix |
| `<meta name="robots">` | `index, follow` for full crawling |
| `<link rel="canonical">` | Prevents duplicate content |
| `<html lang="km">` | Signals Khmer primary language |

### Open Graph (Facebook / LinkedIn)
All `og:` tags are included for rich link previews when shared on social media:
- `og:title`, `og:description`, `og:image` (1200×630px), `og:type`, `og:locale`

### Twitter Card
`twitter:card = summary_large_image` for large image previews on X/Twitter.

### JSON-LD Structured Data
Three schema types embedded in `<script type="application/ld+json">`:

```
EducationalOrganization  →  Name, address, contact, social links, rating
WebSite                  →  URL, publisher, SearchAction (sitelinks)
Course                   →  Web Development course details
```

### Semantic HTML5
All major sections use proper semantic elements for crawler readability:

| Element | Usage |
|---------|-------|
| `<header>` | Navigation wrapper |
| `<main>` | Page content wrapper |
| `<section aria-labelledby>` | Each content section |
| `<article>` | Course cards, testimonial cards |
| `<blockquote>` | Testimonial quotes |
| `<footer role="contentinfo">` | Footer |
| `<address>` | Contact information |
| `<nav aria-label>` | Navigation landmarks |
| `aria-hidden="true"` | Decorative SVGs hidden from screen readers |

---

## 🎨 Design System

### Color Palette

| Variable | Hex | Usage |
|----------|-----|-------|
| `--green-deep` | `#1a3d2b` | Dark background, nav |
| `--green-mid` | `#2e6b45` | Section backgrounds, buttons |
| `--green-bright` | `#3d9e62` | Accents, icons, borders |
| `--green-light` | `#74c98a` | Highlights, leaf elements |
| `--green-pale` | `#d4f0dc` | Testimonial bg, light text |
| `--gold` | `#c9a84c` | CTA buttons, badges |
| `--gold-light` | `#f0d080` | Nav CTA hover, stat numbers |
| `--cream` | `#faf6ee` | Page background |

### Typography

| Font | Source | Usage |
|------|--------|-------|
| `Moul` | Google Fonts | Hero title, footer brand (Khmer) |
| `Battambang` | Google Fonts | Section headings (Khmer-style) |
| `Sora` | Google Fonts | Body text, nav, descriptions |

---

## 📐 Page Sections

| # | Section | ID | Description |
|---|---------|-----|-------------|
| 1 | Nav | — | Fixed top bar with logo, links, Enroll CTA |
| 2 | Hero | — | Full-screen, Khmer title, animated leaves, stats |
| 3 | Courses | `#courses` | 6 course cards |
| 4 | Why Us | `#why` | Feature highlights on dark green |
| 5 | Testimonials | `#testimonials` | 3 student review cards |
| 6 | CTA Banner | `#enroll` | Free trial enrollment |
| 7 | Footer | `#contact` | Links, contact info, copyright |

---

## ✨ JavaScript (`js/main.js`)

| Function | Description |
|----------|-------------|
| `initLeaves()` | Generates 18 animated floating SVG leaves in the hero |
| `setYear()` | Auto-fills `© YYYY` copyright year in the footer |
| `smoothScrollFallback()` | Polyfill for browsers without CSS scroll-behavior support |
| `initNavHighlight()` | Uses `IntersectionObserver` to highlight the active nav link on scroll |

---

## 🚀 Getting Started

### Run Locally

No build step needed — open directly in any browser:

```bash
# Option 1 — Open directly
open index.html

# Option 2 — Local dev server (recommended to avoid CORS on assets)
npx serve .

# Option 3 — Python
python -m http.server 8080
```

### Deploy

| Platform | Method |
|----------|--------|
| **Netlify** | Drag & drop the project folder into Netlify dashboard |
| **GitHub Pages** | Push to `/docs` folder and enable Pages in repo settings |
| **Vercel** | `vercel --prod` in the project folder |
| **VPS / cPanel** | Upload all files via FTP/SFTP to your `public_html` web root |

---

## 🛠️ Customization Guide

### Update SEO Info (`index.html`)
```html
<!-- Title -->
<title>Your Academy Name | Your Tagline</title>

<!-- Description -->
<meta name="description" content="Your 155-character description here." />

<!-- Canonical URL -->
<link rel="canonical" href="https://your-domain.com/" />

<!-- OG Image — replace with your 1200×630 image in /images/ -->
<meta property="og:image" content="https://your-domain.com/images/og-cover.png" />
```

### Update JSON-LD (`index.html`)
```json
{
  "name": "Your Academy Name",
  "url": "https://your-domain.com",
  "telephone": "+855-XX-XXX-XXX",
  "email": "hello@your-domain.com"
}
```

### Change Brand Colors (`css/style.css`)
```css
:root {
  --green-deep:   #1a3d2b;  /* swap for your dark brand color */
  --green-bright: #3d9e62;  /* swap for your primary color */
  --gold:         #c9a84c;  /* swap for your accent color */
}
```

### Add a Course Card (`index.html`)
```html
<article class="course-card">
  <div class="course-header bg-web"> <!-- use any bg-* class -->
    <span class="course-level">Beginner</span>
  </div>
  <div class="course-body">
    <h3 class="course-title">Your Course Title</h3>
    <p class="course-desc">Short description here.</p>
    <div class="course-meta">
      <span>🕐 X Weeks</span>
      <span>📖 X Lessons</span>
    </div>
  </div>
</article>
```

---

## 🖼️ Images Checklist

Before going live, add these to the `images/` folder:

| File | Size | Purpose |
|------|------|---------|
| `og-cover.png` | 1200 × 630 px | Open Graph / Twitter social preview |
| `logo.png` | 512 × 512 px | JSON-LD logo reference |

Favicon files (`favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `android-chrome-*.png`) should be in the **root** folder alongside `index.html`.

---

## 📋 site.webmanifest (PWA)

Make sure your `site.webmanifest` contains:
```json
{
  "name": "Heng Coding Academy",
  "short_name": "HengCoding",
  "icons": [
    { "src": "android-chrome-192x192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "android-chrome-512x512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "theme_color": "#1a3d2b",
  "background_color": "#faf6ee",
  "display": "standalone"
}
```

---

## 📞 Contact Placeholders

Update in `index.html` footer `<address>` block:
```html
📍 Phnom Penh, Cambodia
📧 hello@hengcoding.edu.kh
📞 +855 12 345 678
```

---

## 📄 License

Design and code © 2025 Heng Coding Academy. All rights reserved.

---

> *"Grow your coding skills like a leaf reaching for light — rooted in Khmer values, branching into the global tech world."*  
> — Heng Coding Academy