# Landing page 2: prop firm (clone of the Pinterest reference)

A copy of the dark-green "No Time Limit Prop Firm" design from the reference video.
Stack: Vite, Three.js, GSAP + ScrollTrigger, Lenis (no framework).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
```

## Structure
- `index.html`: markup for all 20 sections, navbar and footer
- `src/style.css`: design tokens (`--green`, `--bg` …), layout, responsive
- `src/main.js`: Lenis, hero animation, pinned sections (How it works, Payouts, Programs, Competition, Who we are, Story), lazy loading of the 3D scenes
- `src/content.js`: sample data: ticker, price table per tier, FAQ, reviews, blog
- `src/scenes/core.js`: shared renderer (renders only while the canvas is visible)
- `src/scenes/scenes.js`: 5 Three.js scenes: `cube` (Our Capital), `helix` (Start earning), `ribbons` (Who we are), `timeline` (Story), `discs` (Let's Talk)

## What to replace
- The brand "Fxvera" is a placeholder. The original design belongs to a real company, so don't publish it under their name or logo.
- Prices, statistics, reviews and blog posts are **sample data** (`src/content.js`).
- The countdown runs from 03:12:53:59 on page load (`main.js`, `countdown`).
- Social links and `support@…` email.

## Notes
- `prefers-reduced-motion`: no Lenis or pinning, scenes are rendered static, all content is shown.
- Without WebGL the canvases stay empty and the text is still readable.
