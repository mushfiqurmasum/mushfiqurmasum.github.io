# Mushfiqur Masum — portfolio

A dark, minimal, single-page portfolio for **Mushfiqur Masum** — a physician by profession. A photographer by passion.

Built with **Vite + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion**, deployed as a static site.

```bash
npm install
npm run dev      # local development
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

---

## Project structure

```
index.html                  SEO meta tags, Open Graph, JSON-LD (Person)
public/
  profile.jpg               Full portrait used in the social preview
  profile-hero.jpg          3:4 hero crop (subject centred in the hero frame)
  profile-about.jpg         Square portrait for the circular mask in About
  og-image.jpg              Social preview (1200×630)
  logo.png                  Brand mark (off-white M with a teal check) used in the navigation bar
  favicon.png               The same mark on a dark tile — browser tab icon
  images/gallery/*.webp     Optimised gallery frames
src/
  data/                     ← everything you normally need to edit
    site.ts                 Name, tagline, roles, email, social links, section order
    about.ts                Bio, quick facts, animated counters
    experience.ts           Experience + education timelines
    skills.ts               Skill groups and chips
    photography.ts          Gallery, award, publications, exhibitions
    research.ts             Featured project + future projects
    galleryBlur.ts          GENERATED blur-up placeholders (do not edit)
  sections/                 One component per section (Hero, About, …, Contact)
    registry.ts             Maps section ids → components
  components/               Shared UI (Navbar, Gallery, Lightbox, Section, …)
  hooks/                    useActiveSection (scroll-spy)
  lib/                      Class-name helper, shared motion curves
scripts/
  build-gallery.py          Optimises source frames → WebP + blur placeholders
  og-image.html / render-og.py   Renders the Open Graph card
```

## Updating content

| To change…                                                      | Edit                      |
| --------------------------------------------------------------- | ------------------------- |
| Name, tagline, roles, email, social URLs                        | `src/data/site.ts`        |
| Bio, quick facts, counter values                                | `src/data/about.ts`       |
| Timeline entries                                                | `src/data/experience.ts`  |
| Skill chips                                                     | `src/data/skills.ts`      |
| Gallery photos, Flickr albums, award, publications, exhibitions | `src/data/photography.ts` |
| Research project, abstract, role, PDF                           | `src/data/research.ts`    |

### Adding or changing a Flickr album

The Photography section shows live Flickr albums. To add one, open the album on Flickr → **Share** → **Embed**, and copy the values into `FLICKR_ALBUMS` in `src/data/photography.ts`: the link's `href`, the `title`, the `<img src>` thumbnail, and its `width` / `height`. The embed script is loaded once by `src/components/FlickrAlbums.tsx`; players are scaled down to fit narrow screens, never up.

### Adding a photo to the "Selected frames" carousel

The carousel (`src/components/Gallery.tsx`, data in the `SEED` list of `src/data/photography.ts`) sits under the Flickr albums in the same section. Each frame keeps its own aspect ratio at a shared height, so nothing is cropped; clicking a frame opens the lightbox (`Lightbox.tsx`). Remove the “Selected frames” block in `src/sections/Photography.tsx` if you want the albums only.

1. Drop the full-resolution file into `assets-src/gallery/` (e.g. `17.png`).
2. Run `python3 scripts/build-gallery.py` — it writes `public/images/gallery/17.webp` and refreshes `src/data/galleryBlur.ts`.
3. Add an entry to `SEED` in `src/data/photography.ts` with the real `width` / `height` of the file, a title, category, location, year and alt text.

### Adding an exhibition or publication

Append an object to `EXHIBITIONS` (inside the right year group, or add a new year group) or to `PUBLICATIONS`. The exhibition total shown on the page is derived from the list, so it stays correct automatically.

### Adding a research project

Append an object to `PROJECTS` in `src/data/research.ts`. It appears in the “More projects” grid under the featured card. Fill in `role`, `link` or `pdf` when they are available.

### Adding a section (e.g. Services or Case Notes)

The layout is data-driven, so no restructuring is needed:

1. Create `src/sections/Services.tsx` (use `Section` from `src/components/Section.tsx` for the standard shell).
2. Register it in `src/sections/registry.ts`.
3. Uncomment the matching entry in `SECTIONS` in `src/data/site.ts` and set `enabled: true`.

The navigation, scroll-spy, mobile drawer and page order pick it up automatically.

## Notes

- **Sitemap.** `npm run build` writes `public/robots.txt` and, when the public URL is known, `public/sitemap.xml`. Set it once the domain is final: `SITE_URL=https://yourdomain.com npm run build` (on Vercel, `VERCEL_PROJECT_PRODUCTION_URL` is picked up automatically). Without it, no sitemap is published rather than one with a guessed URL.
- **Portraits.** Three files, all set in `src/data/site.ts`: `profile.jpg` (social preview), `profile-hero.jpg` (3:4 hero crop) and `profile-about.jpg` (square, circular mask in About). Originals are kept in `assets-src/profile/`.
- **Carousel frames.** The 23 frames in the “Selected frames” carousel are Mushfiqur’s own photographs; originals are kept in `assets-src/frames/` and `assets-src/gallery/`. Titles, categories and alt text were written from the file names — adjust any of them in `SEED` in `src/data/photography.ts`.
- **Social links and email** in `src/data/site.ts` are placeholders — swap in the real profile URLs.
- **Contact form.** Submissions are sent with EmailJS (`@emailjs/browser`); the service ID, template ID and public key live in `emailjs` in `src/data/site.ts`. The form passes these template variables: `from_name`, `name`, `email`, `reply_to`, `message`, `subject`, `to_name`, `to_email` — make sure the template's **To Email** is your address (or `{{to_email}}`) and that it uses `{{from_name}}`, `{{message}}` and `{{reply_to}}`. If the request fails, the form falls back to opening the visitor's mail app with the message pre-filled.
- **Accessibility.** Semantic landmarks, skip link, keyboard-operable lightbox with focus trap and focus restoration, alt text on every image, visible focus rings, and full `prefers-reduced-motion` support.
- **Performance.** Self-hosted variable fonts, WebP images with blur-up placeholders, reserved aspect ratios (no layout shift), lazy loading below the fold, and a preloaded hero portrait.
