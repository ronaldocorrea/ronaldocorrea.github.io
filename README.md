# Portfolio map: first prototype (POC)

A playable proof of concept of the plan in `../PLAN.md`. No install and no build step.

## Run it
Double-click `index.html` (it opens in your browser). Or, from this folder:

```
python3 -m http.server 8000   # then open http://localhost:8000
```

## Controls
- Arrows / WASD: walk
- Enter / Space / Z: look at the building in front of you (or just walk into it)
- M: world map (fast travel to any project)
- Left panel: mini map and list of areas. Click an area (or a square of the mini map) to jump there. On a phone it is a strip above the map.
- Esc: close a box
- On a phone: on-screen D-pad, A and MAP buttons
- "Classic view" button: plain recruiter-friendly page with the same content

## Files
- `data.js`: **all content** (profile, regions, projects). Edit this to add your real projects. The project list is placeholder data.
- `game.js`: map layout, pixel art (drawn in code), movement, dialogs, fast travel, classic view.
- `style.css`: 4-color handheld palette and layout.

## Adding a project
Add an entry to `projects` in `data.js` with a `region` and a `landmark: { x, y, type }`.
Types: `house`, `hut`, `shop`, `tower`, `lighthouse`, `ruin`, `sign`, `mailbox`.
`x, y` must be a free grass/path tile (the browser console warns if not). `status: 'in-progress'` shows a waving flag.

## What the POC proves / what is left
Proves: the map idea, data-driven content, the dialog box, fast travel, touch controls, reduced motion, the classic fallback.
Left for the real build (see PLAN.md): real content, Astro for static HTML pages (classic view that works without JavaScript),
the map drawn in Tiled, better sprites, sound, then AWS (S3 + CloudFront) with CI/CD.
