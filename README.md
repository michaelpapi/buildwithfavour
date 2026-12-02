# Favour Chijioke Uko: The Studio

A 3D portfolio built with Astro and Three.js. The home page is a studio room;
each corner is a section with its own shareable link.

| Link | Section |
| --- | --- |
| `/` | The whole studio |
| `/software` | Software engineering (plus `/software/drugbox`, `/software/listi`, `/software/medtrack`, `/software/yapa`, `/software/pharmasafe-8`, `/software/mes-analytics`) |
| `/design` | Fashion and graphic design |
| `/pharmacy` | Pharmacy |
| `/writing` | Writing |
| `/ventures` | Longevity Wellness, Stackd, the agency |
| `/hobbies` | Hobbies |

## Edit the content

Almost everything lives in `src/data/site.ts`: bio, projects, live sites,
designs, pharmacy roles, blog posts, Ventures and hobbies.

- Add a project: add an entry to `projects`. Set `page: true` to give it its own page.
- When a demo goes live, add `live: 'https://…'` and change its status to `['live']`.
- Images go in `public/img/` (and smaller copies in `public/tex/` for the 3D room).

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Deploy on Netlify

Push this folder to a GitHub repo and import it in Netlify, or drag the `dist/`
folder into Netlify's deploy page. `netlify.toml` is already set up.

Before launch, change the domain in `astro.config.mjs` (`site`) and in
`src/data/site.ts` (`SITE_URL`) so link previews on WhatsApp and LinkedIn point
to the right place.

## Where things are

- `src/scripts/studio.ts` — the 3D room: loads the models in `public/models/` (simple stand-ins show until they arrive), camera moves, tap-to-play and drag-to-look
- `public/models/*.glb` — the 3D models, compressed with gltf-transform (meshopt + WebP). Credits are on `/credits` and in `modelCredits` in `src/data/site.ts`
- `src/components/sections/` — each section's content, shared by the real pages and the preview
- `src/layouts/Base.astro` — page shell, share-preview tags, the persistent 3D canvas
- `src/layouts/Room.astro` — section page layout (studio view, intro, section, next room)
- `src/styles/global.css` — all styles
- `public/og/*.jpg` — link-preview images per section

## The preview page

`/preview/` holds the whole site in one page and switches sections with `#/software`-style
links. It exists for viewers that can't follow links between pages, like the Claude
artifact preview. The real site doesn't need it: delete `src/pages/preview.astro`
before you deploy if you don't want it online.
