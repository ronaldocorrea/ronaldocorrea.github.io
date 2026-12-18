// Overworld portfolio prototype. No libraries, no build step. All art is drawn in code.
(() => {
  'use strict';

  const DATA = window.PORTFOLIO;
  const TILE = 16, SW = 10, SH = 9;           // one screen = 10 x 9 tiles = 160 x 144 px
  const VW = SW * TILE, VH = SH * TILE;
  const PAL = ['#e0f8d0', '#88c070', '#346856', '#081820']; // lightest -> darkest
  const STEP_TIME = 0.14;                      // seconds per tile
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- map
  // '.' grass  ',' flowers  '=' path  'T' tree  '#' rock  '~' water
  const SCREENS = {
    '0,0': [ // Home Village
      'TTTTTTTTTT',
      'T........T',
      'T.,....,.T',
      'T........T',
      'T.========',
      'T........T',
      'T.,....,.T',
      'T........T',
      'TTTTTTTTTT'],
    '1,0': [ // Ancient Ruins
      '##########',
      '#........#',
      '#.#....#.#',
      '#........#',
      '=........#',
      '#.#....#.#',
      '#........#',
      '#........#',
      '##########']
  };
  const WORLD_SW = 2, WORLD_SH = 1;
  const MAP_W = SW * WORLD_SW, MAP_H = SH * WORLD_SH;
  const map = [];
  for (let y = 0; y < MAP_H; y++) {
    let row = '';
    for (let sx = 0; sx < WORLD_SW; sx++) row += SCREENS[`${sx},${Math.floor(y / SH)}`][y % SH];
    map.push(row);
  }
  const SOLID = new Set(['#', 'T', '~']);

  const landmarks = new Map(); // "x,y" -> project
  for (const p of DATA.projects) {
    const { x, y } = p.landmark;
    const key = `${x},${y}`;
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) console.warn('Landmark outside the map:', p.id);
    else if (SOLID.has(map[y][x])) console.warn('Landmark on a solid tile:', p.id);
    if (landmarks.has(key)) console.warn('Two landmarks on the same tile:', p.id);
    landmarks.set(key, p);
  }
  const regionById = Object.fromEntries(DATA.regions.map(r => [r.id, r]));
  const regionAtScreen = (sx, sy) => DATA.regions.find(r => r.screen[0] === sx && r.screen[1] === sy);

  const tileAt = (x, y) => (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) ? '#' : map[y][x];
  const walkable = (x, y) => !SOLID.has(tileAt(x, y)) && !landmarks.has(`${x},${y}`);

  // ---------------------------------------------------------------- art
  function makeTile(draw) {
    const c = document.createElement('canvas');
    c.width = c.height = TILE;
    const g = c.getContext('2d');
    draw((x, y, w, h, col) => { g.fillStyle = PAL[col]; g.fillRect(x, y, w, h); });
    return c;
  }
  const drawGrass = r => {
    r(0, 0, 16, 16, 1);
    for (const [x, y] of [[2, 3], [10, 9], [6, 13]]) { r(x, y, 1, 1, 2); r(x + 2, y, 1, 1, 2); r(x + 1, y + 1, 1, 1, 2); }
  };
  const TILES = {
    '.': makeTile(drawGrass),
    ',': makeTile(r => {
      drawGrass(r);
      for (const [x, y] of [[4, 5], [11, 11]]) { r(x - 1, y, 3, 1, 0); r(x, y - 1, 1, 3, 0); r(x, y, 1, 1, 2); }
    }),
    '=': makeTile(r => { r(0, 0, 16, 16, 0); r(3, 4, 1, 1, 1); r(11, 2, 1, 1, 1); r(7, 10, 1, 1, 1); r(13, 13, 1, 1, 1); }),
    'T': makeTile(r => {
      drawGrass(r);
      r(4, 0, 8, 1, 3); r(2, 1, 12, 1, 3); r(1, 2, 14, 8, 3); r(2, 10, 12, 1, 3); r(4, 11, 8, 1, 3);
      r(4, 1, 8, 1, 2); r(2, 2, 12, 8, 2); r(4, 10, 8, 1, 2);
      r(4, 3, 3, 2, 1); r(9, 5, 2, 2, 1);
      r(6, 12, 4, 4, 3);
    }),
    '#': makeTile(r => {
      r(0, 0, 16, 16, 3); r(1, 1, 14, 14, 2);
      r(2, 2, 5, 2, 1); r(2, 4, 2, 3, 1);
      r(9, 8, 1, 4, 3); r(10, 7, 3, 1, 3);
    })
  };
  const WATER = [0, 1].map(f => makeTile(r => {
    r(0, 0, 16, 16, 2);
    r(2 + f * 3, 4, 4, 1, 1); r(9 - f * 3, 11, 4, 1, 1);
  }));

  function drawLandmark(r, type, status, t) {
    const house = roofCol => {
      for (let i = 0; i < 6; i++) r(5 - i, i, 6 + 2 * i, 1, 3);
      for (let i = 1; i < 5; i++) r(6 - i, i, 4 + 2 * i, 1, roofCol);
      r(2, 6, 12, 10, 3); r(3, 6, 10, 9, 0);
      r(4, 8, 2, 2, 2); r(10, 8, 2, 2, 2); r(7, 10, 2, 5, 3);
    };
    const tower = striped => {
      r(4, 1, 8, 15, 3); r(5, 2, 6, 13, 0);
      r(3, 0, 2, 2, 3); r(7, 0, 2, 2, 3); r(11, 0, 2, 2, 3);
      if (striped) { r(5, 6, 6, 2, 2); r(5, 10, 6, 1, 2); }
      r(7, 4, 2, 2, 3); r(7, 12, 2, 3, 3);
    };
    switch (type) {
      case 'house': house(2); break;
      case 'hut': house(1); break;
      case 'shop': house(2); for (let x = 3; x < 13; x += 2) r(x, 6, 1, 2, x % 4 === 1 ? 2 : 3); break;
      case 'tower': tower(false); break;
      case 'lighthouse': tower(true); break;
      case 'ruin':
        r(2, 4, 4, 12, 3); r(3, 5, 2, 10, 0);
        r(10, 8, 4, 8, 3); r(11, 9, 2, 6, 0);
        r(5, 13, 5, 3, 3); r(6, 14, 3, 1, 1);
        break;
      case 'sign':
        r(7, 9, 2, 7, 3); r(2, 2, 12, 8, 3); r(3, 3, 10, 6, 0); r(4, 4, 8, 1, 2); r(4, 6, 6, 1, 2);
        break;
      case 'mailbox':
        r(7, 9, 2, 7, 3); r(3, 3, 10, 7, 3); r(4, 4, 8, 5, 0); r(5, 6, 6, 1, 3); r(13, 2, 2, 5, 2);
        break;
      default: r(4, 4, 8, 8, 3);
    }
    if (status === 'in-progress') { // waving flag = still working on it
      const up = reduceMotion ? 0 : Math.floor(t / 0.4) % 2;
      r(14, 0, 1, 8, 3); r(10, up, 4, 3, 3); r(11, up + 1, 2, 1, 0);
    }
  }

  function drawPlayer(r, dir, frame) {
    r(4, 1, 8, 7, 3);                  // head outline
    r(5, 3, 6, 4, 0);                  // face
    r(4, 1, 8, 2, 2);                  // cap
    if (dir === 'up') r(5, 3, 6, 4, 3);
    if (dir === 'down') { r(6, 5, 1, 1, 3); r(9, 5, 1, 1, 3); r(5, 3, 6, 1, 2); }
    if (dir === 'left') { r(5, 5, 1, 1, 3); r(2, 2, 2, 1, 2); r(9, 3, 2, 4, 3); }
    if (dir === 'right') { r(10, 5, 1, 1, 3); r(12, 2, 2, 1, 2); r(5, 3, 2, 4, 3); }
    r(4, 8, 8, 5, 3); r(5, 8, 6, 4, 2);  // body
    r(3, 9, 1, 3, 3); r(12, 9, 1, 3, 3);  // arms
    if (frame) { r(5, 13, 2, 2, 3); r(9, 13, 2, 3, 3); } else { r(5, 13, 2, 3, 3); r(9, 13, 2, 2, 3); }
  }

  // ---------------------------------------------------------------- DOM
  const $ = id => document.getElementById(id);
  const canvas = $('game'), ctx = canvas.getContext('2d');
  canvas.width = VW; canvas.height = VH;
  ctx.imageSmoothingEnabled = false;
  const wrap = $('screen-wrap'), banner = $('banner'), dialog = $('dialog'), travel = $('travel'), start = $('start');

  function el(tag, attrs = {}, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
    }
    fill(e, children, true);
    return e;
  }
  // replaceChildren / append that ignores null and false and flattens arrays
  function fill(node, children, append = false) {
    const list = [children].flat(Infinity).filter(c => c != null && c !== false && c !== '');
    if (append) node.append(...list); else node.replaceChildren(...list);
  }
  const statusLabel = s => ({ 'in-progress': 'Working on it', done: 'Finished', planned: 'Planned' }[s] || '');

  function projectLinks(p) {
    const P = DATA.profile, out = [];
    if (p.id === 'contact') {
      if (P.links.email) out.push(el('a', { href: `mailto:${P.links.email}` }, 'Email'));
      if (P.links.linkedin) out.push(el('a', { href: P.links.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn'));
      if (P.links.github) out.push(el('a', { href: P.links.github, target: '_blank', rel: 'noopener' }, 'GitHub'));
    } else if (p.id === 'cv') {
      if (P.cv) out.push(el('a', { href: P.cv, download: '' }, 'Download CV'));
      out.push(el('a', { href: '#classic' }, 'Classic view'));
    } else if (p.kind !== 'info') {
      out.push(el('a', { href: `#p-${p.id}` }, 'Read more'));
      if (p.links?.repo) out.push(el('a', { href: p.links.repo, target: '_blank', rel: 'noopener' }, 'Code'));
      if (p.links?.demo) out.push(el('a', { href: p.links.demo, target: '_blank', rel: 'noopener' }, 'Live demo'));
    }
    return out;
  }

  // ---------------------------------------------------------------- state
  const start0 = { x: 5, y: 5 };
  const player = { tx: start0.x, ty: start0.y, x: start0.x * TILE, y: start0.y * TILE, fx: 0, fy: 0,
    dir: 'down', moving: false, t: 0, frame: 0 };
  const screenOf = (tx, ty) => [Math.floor(tx / SW), Math.floor(ty / SH)];
  let [csx, csy] = screenOf(player.tx, player.ty);
  const cam = { x: csx * VW, y: csy * VH };
  let mode = 'start'; // start | play | dialog | travel
  let heldDirs = [];
  let bumpCooldown = 0;
  let lastFocus = null;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  function showBanner() {
    const r = regionAtScreen(csx, csy);
    if (!r) return;
    markWorldNav();
    banner.textContent = `${r.name} · ${r.topic}`;
    banner.classList.add('show');
    clearTimeout(showBanner.timer);
    showBanner.timer = setTimeout(() => banner.classList.remove('show'), 2200);
  }

  function frontTile() {
    const [dx, dy] = DIRS[player.dir];
    return [player.tx + dx, player.ty + dy];
  }

  function openDialog(p) {
    mode = 'dialog'; heldDirs = [];
    lastFocus = document.activeElement;
    const region = regionById[p.region];
    const meta = [statusLabel(p.status), p.period, p.role].filter(Boolean).join(' · ');
    const body = p.id === 'about' ? DATA.profile.bio : p.summary;
    fill(dialog, [
      el('h2', { id: 'dialog-title' }, p.title),
      region ? el('p', { class: 'region' }, region.name) : null,
      meta ? el('p', { class: 'meta' }, meta) : null,
      el('p', {}, body),
      p.tech?.length ? el('ul', { class: 'tech', 'aria-label': 'Technologies' }, p.tech.map(t => el('li', {}, t))) : null,
      el('div', { class: 'actions' }, projectLinks(p), el('button', { type: 'button', onclick: closeOverlays }, 'Close (Esc)'))
    ]);
    dialog.hidden = false;
    dialog.querySelector('a, button').focus();
  }

  function closeOverlays() {
    dialog.hidden = true; travel.hidden = true;
    if (mode === 'dialog' || mode === 'travel') mode = 'play';
    bumpCooldown = 0.35;
    (lastFocus && lastFocus !== document.body ? lastFocus : canvas).focus();
  }

  function interact() {
    const [x, y] = frontTile();
    const p = landmarks.get(`${x},${y}`);
    if (p) openDialog(p);
  }

  function teleportTo(p) {
    const { x, y } = p.landmark;
    const options = [[0, 1, 'up'], [-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down']];
    const spot = options.find(([dx, dy]) => walkable(x + dx, y + dy));
    if (!spot) return;
    player.tx = x + spot[0]; player.ty = y + spot[1];
    player.x = player.tx * TILE; player.y = player.ty * TILE;
    player.dir = spot[2]; player.moving = false;
    [csx, csy] = screenOf(player.tx, player.ty);
    cam.x = csx * VW; cam.y = csy * VH;
    travel.hidden = true;
    mode = 'play';
    lastFocus = canvas;
    showBanner();
    openDialog(p);
  }

  // ---------------------------------------------------------------- left panel: world maps
  const MM = 4; // minimap pixels per tile
  const minimap = $('minimap'), mctx = minimap.getContext('2d');
  minimap.width = MAP_W * MM; minimap.height = MAP_H * MM;
  const MM_COL = { '.': 1, ',': 1, '=': 0, 'T': 2, '~': 2, '#': 3 };

  function drawMinimap(t) {
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      mctx.fillStyle = PAL[landmarks.has(`${x},${y}`) ? 3 : MM_COL[map[y][x]] ?? 1];
      mctx.fillRect(x * MM, y * MM, MM, MM);
      if (map[y][x] === '~') { mctx.fillStyle = PAL[1]; mctx.fillRect(x * MM + 1, y * MM + 2, 2, 1); }
    }
    mctx.strokeStyle = PAL[3]; mctx.lineWidth = 2;               // screen borders
    for (let sx = 1; sx < WORLD_SW; sx++) { mctx.beginPath(); mctx.moveTo(sx * SW * MM, 0); mctx.lineTo(sx * SW * MM, MAP_H * MM); mctx.stroke(); }
    for (let sy = 1; sy < WORLD_SH; sy++) { mctx.beginPath(); mctx.moveTo(0, sy * SH * MM); mctx.lineTo(MAP_W * MM, sy * SH * MM); mctx.stroke(); }
    mctx.strokeStyle = PAL[0]; mctx.lineWidth = 2;               // current screen
    mctx.strokeRect(csx * SW * MM + 1, csy * SH * MM + 1, SW * MM - 2, SH * MM - 2);
    if (reduceMotion || Math.floor(t / 0.4) % 2 === 0) {        // blinking player dot
      mctx.fillStyle = PAL[0];
      mctx.fillRect(Math.round(player.x / TILE * MM) - 1, Math.round(player.y / TILE * MM) - 1, MM + 2, MM + 2);
      mctx.fillStyle = PAL[3];
      mctx.fillRect(Math.round(player.x / TILE * MM), Math.round(player.y / TILE * MM), MM, MM);
    }
  }

  function buildWorldNav() {
    fill($('area-list'), DATA.regions.map(r => {
      const n = DATA.projects.filter(p => p.region === r.id && p.kind !== 'info').length;
      return el('li', {}, el('button', { type: 'button', 'data-region': r.id, onclick: () => jumpToRegion(r) },
        el('span', {}, r.name), el('small', {}, r.topic), n ? el('span', { class: 'n', 'aria-label': `${n} projects` }, String(n)) : null));
    }));
    minimap.addEventListener('click', e => {
      const box = minimap.getBoundingClientRect();
      const sx = Math.floor((e.clientX - box.left) / box.width * WORLD_SW);
      const sy = Math.floor((e.clientY - box.top) / box.height * WORLD_SH);
      const r = regionAtScreen(sx, sy);
      if (r) jumpToRegion(r);
    });
  }

  function markWorldNav() {
    const r = regionAtScreen(csx, csy);
    for (const b of document.querySelectorAll('#area-list button')) {
      if (r && b.dataset.region === r.id) {
        b.setAttribute('aria-current', 'location');
        const list = $('area-list'), lb = list.getBoundingClientRect(), bb = b.getBoundingClientRect();
        if (list.scrollWidth > list.clientWidth) list.scrollLeft += (bb.left + bb.width / 2) - (lb.left + lb.width / 2); // phone strip: keep current area visible
      } else b.removeAttribute('aria-current');
    }
  }

  // Find a free tile in a screen, starting from the middle (the player arrives there)
  function regionSpot(r) {
    const [sx, sy] = r.screen;
    const cx = sx * SW + Math.floor(SW / 2), cy = sy * SH + Math.floor(SH / 2);
    for (let d = 0; d < Math.max(SW, SH); d++) {
      for (let y = cy - d; y <= cy + d; y++) for (let x = cx - d; x <= cx + d; x++) {
        if (Math.floor(x / SW) === sx && Math.floor(y / SH) === sy && walkable(x, y)) return [x, y];
      }
    }
    return null;
  }

  function jumpToRegion(r) {
    if (document.body.classList.contains('classic')) location.hash = '';
    if (mode === 'start') { start.hidden = true; mode = 'play'; }
    if (mode === 'dialog' || mode === 'travel') { dialog.hidden = true; travel.hidden = true; mode = 'play'; }
    const spot = regionSpot(r);
    if (!spot) return;
    player.tx = spot[0]; player.ty = spot[1];
    player.x = player.tx * TILE; player.y = player.ty * TILE;
    player.dir = 'down'; player.moving = false; heldDirs = [];
    [csx, csy] = screenOf(player.tx, player.ty);
    cam.x = csx * VW; cam.y = csy * VH;
    showBanner();
    canvas.focus({ preventScroll: true });
  }

  function buildTravelMenu() {
    fill(travel, [
      el('h2', { id: 'travel-title' }, 'World map'),
      el('div', { class: 'travel-list' },
        DATA.regions.map(r => el('section', {},
          el('h3', {}, `${r.name} · ${r.topic}`),
          el('ul', {}, DATA.projects.filter(p => p.region === r.id).map(p =>
            el('li', {}, el('button', { type: 'button', onclick: () => teleportTo(p) }, p.title))))))),
      el('div', { class: 'actions' }, el('button', { type: 'button', onclick: closeOverlays }, 'Close (Esc)'))
    ]);
  }

  function openTravel() {
    if (mode !== 'play') return;
    mode = 'travel'; heldDirs = [];
    lastFocus = canvas;
    travel.hidden = false;
    travel.querySelector('.travel-list button').focus();
  }

  function startGame() {
    start.hidden = true;
    mode = 'play';
    canvas.focus();
    showBanner();
  }

  // ---------------------------------------------------------------- classic view
  function buildClassic() {
    const P = DATA.profile;
    const links = [
      P.links.github && el('a', { href: P.links.github, target: '_blank', rel: 'noopener' }, 'GitHub'),
      P.links.linkedin && el('a', { href: P.links.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn'),
      P.links.email && el('a', { href: `mailto:${P.links.email}` }, 'Email'),
      P.cv && el('a', { href: P.cv, download: '' }, 'Download CV')
    ].filter(Boolean);
    fill($('classic'), [
      el('header', { class: 'classic-head' },
        el('h1', {}, P.name), el('p', { class: 'title' }, P.title), el('p', {}, P.bio),
        el('p', { class: 'links' }, links),
        el('p', {}, el('a', { href: '#', class: 'btn' }, '▶ Play the map'))),
      DATA.regions.filter(r => DATA.projects.some(p => p.region === r.id && p.kind !== 'info')).map(r =>
        el('section', { class: 'region-block' },
          el('h2', {}, `${r.topic}`, el('span', { class: 'muted' }, ` (${r.name})`)),
          el('div', { class: 'cards' }, DATA.projects.filter(p => p.region === r.id && p.kind !== 'info').map(p =>
            el('article', { class: 'card', id: `p-${p.id}` },
              el('h3', {}, p.title),
              el('p', { class: 'meta' }, [statusLabel(p.status), p.period, p.role].filter(Boolean).join(' · ')),
              el('p', {}, p.summary),
              p.tech?.length ? el('ul', { class: 'tech' }, p.tech.map(t => el('li', {}, t))) : null,
              el('p', { class: 'links' },
                p.links?.repo && el('a', { href: p.links.repo, target: '_blank', rel: 'noopener' }, 'Code'),
                p.links?.demo && el('a', { href: p.links.demo, target: '_blank', rel: 'noopener' }, 'Live demo')))))))
    ]);
  }

  function route() {
    const h = location.hash;
    const classic = h.startsWith('#classic') || h.startsWith('#p-');
    document.body.classList.toggle('classic', classic);
    $('classic').hidden = !classic;
    $('game-view').hidden = classic;
    $('view-toggle').textContent = classic ? 'Map view' : 'Classic view';
    $('view-toggle').href = classic ? '#' : '#classic';
    if (classic) {
      closeOverlays();
      const target = h.startsWith('#p-') && document.getElementById(h.slice(1));
      if (target) { target.scrollIntoView(); target.classList.add('flash'); setTimeout(() => target.classList.remove('flash'), 1500); }
      else window.scrollTo(0, 0);
    } else {
      fit();
    }
  }

  // ---------------------------------------------------------------- input
  const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  const press = d => { if (!heldDirs.includes(d)) heldDirs.push(d); };
  const release = d => { heldDirs = heldDirs.filter(x => x !== d); };

  window.addEventListener('keydown', e => {
    if (document.body.classList.contains('classic')) return;
    if (mode === 'start') {
      if ((e.code === 'Enter' || e.code === 'Space') && !e.target.closest('a, button')) { e.preventDefault(); startGame(); }
      return;
    }
    if (mode === 'dialog' || mode === 'travel') {
      if (e.code === 'Escape' || (mode === 'travel' && e.code === 'KeyM')) { e.preventDefault(); closeOverlays(); }
      return;
    }
    if (KEYMAP[e.code]) { e.preventDefault(); if (!e.repeat) press(KEYMAP[e.code]); }
    else if (['Enter', 'Space', 'KeyZ', 'KeyX'].includes(e.code)) {
      if (e.target.closest('a, button')) return;
      e.preventDefault(); interact();
    }
    else if (e.code === 'KeyM') { e.preventDefault(); openTravel(); }
  });
  window.addEventListener('keyup', e => { if (KEYMAP[e.code]) release(KEYMAP[e.code]); });
  window.addEventListener('blur', () => { heldDirs = []; });

  for (const b of document.querySelectorAll('[data-dir]')) {
    const d = b.dataset.dir;
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'play') press(d); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => release(d));
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  $('btn-a').addEventListener('click', () => { if (mode === 'start') startGame(); else if (mode === 'play') interact(); });
  $('btn-map').addEventListener('click', () => { if (mode === 'start') startGame(); openTravel(); });
  $('open-map').addEventListener('click', () => { if (mode === 'start') startGame(); openTravel(); });
  $('start-btn').addEventListener('click', startGame);
  window.addEventListener('hashchange', route);

  // ---------------------------------------------------------------- loop
  function update(dt) {
    bumpCooldown = Math.max(0, bumpCooldown - dt);
    if (mode !== 'play') return;

    const tx = csx * VW, ty = csy * VH;
    if (cam.x !== tx || cam.y !== ty) {           // screen slide
      const speed = (VW / 0.35) * dt;
      cam.x += Math.sign(tx - cam.x) * Math.min(Math.abs(tx - cam.x), speed);
      cam.y += Math.sign(ty - cam.y) * Math.min(Math.abs(ty - cam.y), speed * VH / VW);
      return;
    }

    if (player.moving) {
      player.t += dt / STEP_TIME;
      if (player.t >= 1) {
        player.moving = false;
        player.x = player.tx * TILE; player.y = player.ty * TILE;
        const [nsx, nsy] = screenOf(player.tx, player.ty);
        if (nsx !== csx || nsy !== csy) {
          csx = nsx; csy = nsy;
          if (reduceMotion) { cam.x = csx * VW; cam.y = csy * VH; }
          showBanner();
          return;
        }
      } else {
        player.x = (player.fx + (player.tx - player.fx) * player.t) * TILE;
        player.y = (player.fy + (player.ty - player.fy) * player.t) * TILE;
        return;
      }
    }

    const dir = heldDirs[heldDirs.length - 1];
    if (!dir) return;
    player.dir = dir;
    const [dx, dy] = DIRS[dir];
    const nx = player.tx + dx, ny = player.ty + dy;
    if (walkable(nx, ny)) {
      player.fx = player.tx; player.fy = player.ty;
      player.tx = nx; player.ty = ny;
      player.moving = true; player.t = 0;
      player.frame ^= 1;
    } else if (landmarks.has(`${nx},${ny}`) && bumpCooldown === 0) {
      openDialog(landmarks.get(`${nx},${ny}`));
    }
  }

  function render(t) {
    const r = (x, y, w, h, col) => { ctx.fillStyle = PAL[col]; ctx.fillRect(x, y, w, h); };
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    const x0 = Math.floor(cx / TILE), y0 = Math.floor(cy / TILE);
    const wf = reduceMotion ? 0 : Math.floor(t / 0.6) % 2;
    ctx.fillStyle = PAL[3]; ctx.fillRect(0, 0, VW, VH);
    for (let y = y0; y <= y0 + SH; y++) {
      for (let x = x0; x <= x0 + SW; x++) {
        if (x >= MAP_W || y >= MAP_H) continue;
        const ch = map[y][x];
        const img = ch === '~' ? WATER[wf] : (TILES[ch] || TILES['.']);
        const sx = x * TILE - cx, sy = y * TILE - cy;
        ctx.drawImage(img, sx, sy);
        const p = landmarks.get(`${x},${y}`);
        if (p) {
          ctx.save(); ctx.translate(sx, sy);
          drawLandmark(r, p.landmark.type, p.status, t);
          ctx.restore();
        }
      }
    }
    // "!" bubble over the landmark the player is facing
    if (mode === 'play' && !player.moving) {
      const [fx, fy] = frontTile();
      if (landmarks.has(`${fx},${fy}`)) {
        const bx = fx * TILE - cx + 4, by = fy * TILE - cy - 11 + (reduceMotion ? 0 : Math.floor(t / 0.3) % 2);
        r(bx, by, 8, 10, 3); r(bx + 1, by + 1, 6, 8, 0); r(bx + 3, by + 2, 2, 4, 3); r(bx + 3, by + 7, 2, 1, 3);
      }
    }
    ctx.save(); ctx.translate(Math.round(player.x) - cx, Math.round(player.y) - cy);
    drawPlayer(r, player.dir, player.moving ? player.frame : 0);
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render(now / 1000);
    drawMinimap(now / 1000);
    requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------- layout
  function fit() {
    const touch = $('touch');
    const touchH = getComputedStyle(touch).display === 'none' ? 0 : touch.offsetHeight + 12;
    const used = $('topbar').offsetHeight + $('help').offsetHeight + touchH + 32;
    const nav = $('world-nav');
    const sideW = innerWidth > 760 ? nav.offsetWidth + 40 : 0;
    const navH = innerWidth > 760 ? 0 : nav.offsetHeight + 20;
    const s = Math.max(1, Math.min(6, Math.floor(Math.min((innerWidth - 16 - sideW) / VW, (innerHeight - used - navH) / VH))));
    wrap.style.setProperty('--s', s);
    canvas.style.width = `${VW * s}px`;
    canvas.style.height = `${VH * s}px`;
  }
  window.addEventListener('resize', fit);

  // ---------------------------------------------------------------- boot
  $('start-name').textContent = DATA.profile.name;
  $('start-title').textContent = DATA.profile.title;
  $('brand').textContent = `${DATA.profile.name} · ${DATA.profile.title}`;
  document.title = `${DATA.profile.name} · Portfolio`;
  buildClassic();
  buildTravelMenu();
  buildWorldNav();
  markWorldNav();
  route();
  requestAnimationFrame(loop);

  // for automated checks
  window.__portfolio = { map, MAP_W, MAP_H, landmarks, walkable, player, get mode() { return mode; } };
})();
