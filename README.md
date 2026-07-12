# Greenway Cannabis Boutique — website

A boutique, editorial **product-discovery** site for Greenway Cannabis Boutique, a licensed
non-medical cannabis retailer in Kelowna, BC. This is **not** an e-commerce site — there is no
cart, checkout, or online ordering. Its single job is to help adults (19+) browse and search the
menu from home, confirm what's in stock, and then **come into the store to buy**.

## What's here

| File | Purpose |
|------|---------|
| `index.html` | All page markup (age gate, nav, hero, new-location, menu, budtender picks, visit, footer). |
| `styles.css` | Hand-written CSS. Okanagan palette + Bricolage Grotesque / Instrument Sans / Spline Sans Mono. |
| `app.js` | Vanilla JS: age gate, live search + filters + mood browsing, card rendering. No dependencies. |
| `products.json` | The menu data (~20 BC-legal products). **This is the file staff edit most.** |
| `vercel.json` | Static hosting config for Vercel. |

### Why a static build (not Next.js)?

The brief allows a single polished static build if it's more pragmatic — and here it is. There's no
build step, no framework runtime, and the smallest possible payload (best for Lighthouse). Fonts are
the only third-party request. `products.json` stays a clean, separate file so it can later be swapped
for a live feed from the store POS (**Barnet**) — point `loadProducts()` in `app.js` at the POS
endpoint instead of the local file and the rest of the UI is unchanged.

## Run it locally

The page fetches `products.json`, so it needs to be served over HTTP (opening the file directly with
`file://` will block the fetch). Any static server works:

```bash
cd greenway-cannabis

# Python (already on macOS/Linux)
python3 -m http.server 5173
# → open http://localhost:5173

# …or Node
npx serve .
```

## Deploy to Vercel

No framework preset needed — it's a static site.

```bash
npm i -g vercel      # once
cd greenway-cannabis
vercel               # preview deploy
vercel --prod        # production
```

Or connect the repo at [vercel.com/new](https://vercel.com/new) and accept the defaults
(Framework preset: **Other**, no build command, output = project root).

## Where to edit the things staff change most

| I want to change… | Edit | Look for |
|-------------------|------|----------|
| **Products** (add / remove / price / THC / stock) | `products.json` | the `products` array — copy any object as a template. Set `"inStore": true/false` for the availability badge; `"featured": true` floats it to the top. |
| **New-location address & opening date** | `index.html` | `[NEW LOCATION ADDRESS]` and `[OPENING DATE]` — they appear in the top **announcement bar** and the **New location** section. |
| **Hours** | `index.html` | the `.visit__details` block and the hero/nav (search `9 AM – 11 PM`). |
| **Address / phone** | `index.html` | search `1677 Commerce Ave` and `236-420-2210` (phone is a `tel:` link + the Google Maps URLs). |
| **Budtender picks** | `index.html` | the `.picks__grid` list — name, quote, and item per card. |
| **Mood terpene notes** | `app.js` | the `MOOD_NOTES` object. |

### Product data shape

```jsonc
{
  "id": "bc-quadra",            // unique slug
  "brand": "Broken Coast",
  "name": "Quadra",
  "category": "Flower",         // Flower | Pre-Rolls | Vapes | Edibles | Beverages | Concentrates | Topicals & CBD | Accessories
  "format": "Dried Flower",
  "size": "3.5 g",
  "type": "Indica",            // Indica | Sativa | Hybrid | CBD | —
  "thc": 24.0, "thcUnit": "%", // "%" for flower/vape/concentrate, "mg" for edibles/beverages
  "cbd": 0.1,  "cbdUnit": "%",
  "price": 42.00,
  "moods": ["Unwind", "Sleep"],// navigational discovery tags only — NOT medical claims
  "inStore": true,             // drives the "In store now" badge
  "featured": true             // sorts to the top under "Featured"
}
```

## Accessibility & performance notes

- Semantic HTML, visible focus rings, keyboard-operable filters, skip link, and an age-gate focus trap.
- `prefers-reduced-motion` disables the hero reveal and all transitions.
- Live region announces result counts; empty state offers a reset instead of a dead end.
- No localStorage/sessionStorage. The age gate uses a **session cookie** (`gw_age`) that clears when
  the browser session ends — so returning visitors re-confirm on a fresh session, per BC expectations.

## Compliance

All interface copy avoids health/medical claims. Mood labels and terpene notes are for browsing only.
The footer carries the 19+ notice, "consume responsibly," "keep out of reach of children and pets,"
and the licensed-BC-retailer statement.
