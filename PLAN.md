# Portfolio Website Plan: "Overworld" Pixel-Adventure Portfolio

Status: draft v1 (2026-12-13)
Owner: ronaldo
Goal: a static portfolio site, hosted on AWS, that can be linked in job applications. It looks like a handheld-era (Game Boy style) top-down adventure game: an overworld map where each region is a topic and each landmark is a project.

---

## 1. Goals and non-goals

**Goals**
- Memorable first impression: the visitor walks a small pixel-art world to discover your work.
- Recruiter-friendly: anyone can find your name, role, skills, projects, CV and contact in under 10 seconds, without playing.
- Easy to update: adding a project means editing one data file, not code.
- Cheap and fast: static files on S3 + CloudFront, a few dollars per month at most.

**Non-goals (for v1)**
- No backend, no database, no login.
- No combat, enemies, or puzzles. It is an explorable map, not a full game.
- No blog (can come later as a "Library" building).

**Legal note:** the style is *inspired by* classic handheld adventure games (4-color palette, 8x8 / 16x16 tiles, top-down view). All art, characters, names, music and sounds must be original or from free assets with a clear license (e.g. CC0). Do not use Nintendo sprites, the Zelda name, Link, Triforce, or ripped music. This keeps the site safe to show to employers.

---

## 2. Concept and map design

### 2.1 The world
One overworld map made of screens (like the old games: the camera moves one screen at a time, or scrolls smoothly). Suggested size: 4 x 3 screens, each screen 160 x 144 pixels (the original handheld resolution), scaled up 3x to 6x with crisp pixels.

### 2.2 Regions = topics
Each region is a topic or area of your career. Example layout (replace with your real topics):

| Region (in-game name) | Topic | Landmarks inside |
|---|---|---|
| Home Village | About me, CV, contact | Your house (About), Mailbox (Contact), Notice board (CV download) |
| Cloud Peaks | Cloud / AWS / DevOps | One tower per project |
| Code Forest | Backend / software projects | Huts or shrines per project |
| Data Lake | Data / ML / analytics | Docks or boats per project |
| Workshop Town | Side projects, open source | Shops per project |
| Ancient Ruins | Past work / older projects | Ruins = "worked on", banner = "working on now" |

### 2.3 Landmarks = projects
- Walking into a landmark (or pressing A / Enter / tapping it) opens a **dialog box** at the bottom of the screen, in the classic text-box style: title, one-line summary, tech used, and buttons "Read more", "Code", "Live demo".
- "Read more" opens a normal project page (real HTML, see section 4).
- Visual state shows status: lit/flag = in progress, stone/ruins = finished, scaffolding = planned.

### 2.4 Player and movement
- An original small character (your own avatar, 16x16, 4-frame walk cycle in 4 directions).
- Controls: arrow keys / WASD, Enter or Space to interact, Esc to close dialog.
- Mobile: on-screen D-pad + A button, and also "tap to walk" to a place.
- **Fast travel menu** (press M or tap the map icon): a list of all regions and projects. Clicking one teleports there. This makes the site usable for people who do not want to walk.

### 2.5 Look and sound
- Palette: 4 shades of green (the classic handheld feel) as default, with an optional "color" mode.
- Font: a free pixel font (e.g. "Press Start 2P" or "Pixelify Sans", both on Google Fonts with OFL license).
- Sound: short original chiptune loop and blips, **muted by default**, with a visible sound toggle.
- Start screen: "Press Start" with your name and title, plus a small link "Skip to classic view".

---

## 3. Content structure (data-driven)

All content lives in data files. The map and the classic pages are both generated from the same data, so they never get out of sync.

```
content/
  profile.yaml        # name, title, short bio, links, CV file
  regions.yaml        # topics: id, name, description, map area
  projects/
    aws-landing-zone.md
    data-pipeline.md
    ...
public/
  cv/ronaldo-correa-cv.pdf
  images/projects/...
```

**Project file example** (`content/projects/data-pipeline.md`):

```markdown
---
id: data-pipeline
title: Real-time Data Pipeline
region: data-lake          # which region it belongs to
landmark: dock             # sprite type on the map
status: in-progress        # in-progress | done | planned
period: 2025 - present
role: Lead developer
tech: [Python, Kafka, AWS Lambda, Terraform]
summary: Streams events from IoT devices into a queryable lake.
links:
  repo: https://github.com/...
  demo: https://...
image: /images/projects/data-pipeline.png
featured: true
---

Longer description in Markdown: problem, what I did, results (with numbers if possible).
```

**Map placement:** the map is drawn in the free editor **Tiled** (mapeditor.org). Each landmark is an "object" in the map with a property `projectId`. At build time, a script checks that every project has a landmark and every landmark has a project, and fails the build if not.

Tip for later: to avoid redrawing the map for every new project, each region can have a few "empty plots". A new project takes the next free plot automatically.

---

## 4. Accessibility, mobile, and the recruiter fallback

This is the most important part for job applications. Many recruiters will spend 30 seconds on the site, often on a phone.

- **Two views from the same data:**
  - `/` : the game map (default on desktop).
  - `/classic/` (or `/resume/`): a clean, fast, normal web page with bio, skills, project cards, CV download and contact. Real HTML, works without JavaScript.
  - Each project also has its own real page: `/projects/data-pipeline/`. These are the links you put in applications.
- A **"Classic view" button** is always visible in a corner of the game.
- Below the game canvas, the same content exists as hidden-but-accessible HTML, so screen readers and search engines can read it.
- Respect `prefers-reduced-motion` (no screen shake, no flashing; instant screen changes).
- Keyboard-only use must work everywhere; visible focus outline in the dialog boxes.
- Text contrast checked even in the green palette (use the darkest and lightest shades for text).
- Mobile: game fits the screen width with touch controls; on very small screens, open the classic view by default with a "Play the map" button.
- SEO and sharing: page titles, meta description, Open Graph image (a nice screenshot of the map) so the link looks good on LinkedIn.
- Performance target: first load under ~300 KB (excluding music), Lighthouse score 90+ in all categories for the classic view.

---

## 5. Tech stack

### Options

| Option | What it is | Good | Not so good |
|---|---|---|---|
| A. Vanilla TypeScript + Canvas | Write the small engine yourself | Tiny, full control, great to show your skills | More work: tile rendering, collisions, input |
| B. Phaser 3 + Tiled | Popular 2D game framework, reads Tiled maps directly | Fast to build, cameras, input, tilemaps and touch ready | ~1 MB of JavaScript, a bit heavy for a portfolio |
| C. KAPLAY (ex Kaboom.js) | Small, simple game library | Very easy to learn | Less mature tilemap support |
| D. Astro (site) + one of the above (game) | Static site generator that builds the HTML pages, with the game as one interactive part | Real HTML pages for recruiters and SEO, one data source for both views | Two tools to learn |

### Recommendation: **D = Astro + Phaser 3 + Tiled + TypeScript**
- **Astro** builds the static site: classic view, project pages, reads the Markdown/YAML content. Output is plain files, perfect for S3.
- **Phaser 3** renders the map only on the home page, loaded lazily (the classic page never downloads it).
- **Tiled** for drawing the map; **Aseprite** (paid, cheap) or **LibreSprite / Piskel** (free) for the sprites.
- **TypeScript** everywhere, **Vite** comes with Astro.
- If you want the site itself to show engineering skill, swap Phaser for option A later; the data model does not change.

---

## 6. AWS hosting

```
Visitor -> Route 53 (DNS) -> CloudFront (HTTPS, cache, ACM certificate)
                                   -> S3 bucket (private, only CloudFront can read it)
```

- **S3**: private bucket, "Block all public access" ON. Do not use the old S3 "static website hosting" mode.
- **CloudFront**: with **Origin Access Control (OAC)** so only CloudFront reads the bucket. Default root object `index.html`. A small **CloudFront Function** rewrites `/projects/x/` to `/projects/x/index.html`. Custom 404 page (a "You are lost in the woods" pixel page).
- **HTTPS**: free certificate from **ACM**, must be created in region **us-east-1** for CloudFront. Redirect HTTP to HTTPS.
- **Domain**: buy one (e.g. `ronaldocorrea.dev` or `.com`) in Route 53 or another registrar; Route 53 alias records to CloudFront.
- **Security headers**: CloudFront response headers policy (HSTS, Content-Security-Policy, X-Content-Type-Options).
- **Caching**: hashed files (JS, CSS, images) cached for 1 year; HTML cached short (e.g. 5 minutes) or invalidated on each deploy.
- **Infrastructure as code**: **Terraform** (or AWS CDK in TypeScript). Recommendation: Terraform, because it is widely known and good to show on a CV. Everything (bucket, distribution, certificate, DNS, deploy role) in code.
- **Cost estimate** (approximate, check current AWS pricing): domain ~10 to 15 USD per year, Route 53 hosted zone ~0.50 USD per month, S3 and CloudFront near zero for portfolio traffic (CloudFront has a free tier). Set an **AWS Budget alert** at 5 USD.

---

## 7. CI/CD

- Code in a **GitHub** repository (public repo is a plus: recruiters can see the code).
- **GitHub Actions**:
  - On pull request: install, lint, type check, content validation (every project has a landmark), build, Lighthouse CI on the classic view.
  - On merge to `main`: build, `aws s3 sync dist/ s3://bucket --delete`, then CloudFront invalidation of HTML paths.
- **AWS access from GitHub with OIDC** (an IAM role GitHub can assume). No long-lived AWS keys stored in GitHub.
- Optional: a `staging` environment (second bucket + distribution, or a path prefix) for previewing changes.

---

## 8. Milestones

| Phase | What | Done when |
|---|---|---|
| 0. Content | Write the list of topics and projects, short bio, CV PDF, pick a domain name | `content/` filled with real data for 4 to 8 projects |
| 1. Classic site | Astro project, data model, classic view and project pages, plain CSS with pixel font | Classic site works locally and looks good on mobile |
| 2. AWS + CI/CD | Terraform for S3, CloudFront, ACM, Route 53, OIDC role; GitHub Actions deploy | Classic site live on your domain with HTTPS. **You can already link it in applications here.** |
| 3. Map prototype | Phaser + Tiled: one region, walking, collisions, one landmark with a dialog box | Playable on desktop |
| 4. Full world | All regions, art pass, fast travel menu, touch controls, start screen | Playable on desktop and phone |
| 5. Polish | Sound (muted by default), animations, 404 page, Open Graph image, accessibility and Lighthouse checks | Lighthouse 90+, keyboard and screen reader tested |
| 6. Later ideas | Blog "Library", analytics (privacy-friendly, e.g. CloudFront logs or Plausible), language toggle EN/PT, easter eggs | — |

Phase 2 is on purpose before the game: you get a useful, professional link early, and the map is added on top without changing the URLs.

---

## 9. Open questions for ronaldo

1. **Projects and topics:** please list the projects (current and past) and the main topics. For each: name, 1 line summary, tech, your role, dates, links (repo/demo) if public.
2. **Domain:** do you already own a domain? Which name do you prefer?
3. **AWS:** do you already have an AWS account and a preferred region? Is Route 53 OK for DNS?
4. **Language:** English only, or English + Portuguese?
5. **Art:** do you want to draw the pixel art yourself, use free CC0 tile packs (e.g. from itch.io / OpenGameArt) and adapt them, or a mix?
6. **Stack:** are you OK with the recommendation (Astro + Phaser + Terraform), or do you prefer to write the game engine yourself to show it as a project?
