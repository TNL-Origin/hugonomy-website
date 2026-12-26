/* Homepage snow globe. Snow falls behind the whole page, with a few flakes in front.
   Scrolling and the pointer stir it, it piles up on the cards, and the globe button shakes everything loose.
   The pause button stops all of it. Visitors who turn animations off get a still scene. */
(() => {
  'use strict';
  const END = new Date(2027, 2, 1);   // off from March 1, 2027
  const main = document.querySelector('main'), header = document.querySelector('header.nav'), footer = document.querySelector('footer');
  if (new Date() >= END || !main || !header || !footer) return;
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, name, parent) => { const e = document.createElement(tag); if (name) e.className = name; parent && parent.append(e); return e; };
  const svg = (tag, attributes, parent) => { const e = document.createElementNS(NS, tag); for (const k in attributes) e.setAttribute(k, attributes[k]); parent && parent.append(e); return e; };
  // The snow starts only once its styles are here, so a failed download can never disturb the page.
  const look = el('link'); look.rel = 'stylesheet'; look.href = '/winter.css'; look.addEventListener('load', start, { once: true }); document.head.append(look);

  function start() {
  const box = el('div', 'winter'); box.setAttribute('aria-hidden', 'true');
  const back = el('canvas', 'winter-back', box), front = el('canvas', 'winter-front', box); el('div', 'winter-frost', box);
  const pens = [back.getContext('2d'), front.getContext('2d')]; if (!pens[0] || !pens[1]) return;
  document.body.prepend(box);

  /* Snow */
  let W = 0, H = 0, flakes = [], paused = calm.matches, frame = 0, last = 0, storm = 0, gust = 0, clock = 0, pile = .15, slow = 0, share = 1, words = [], scrolled = scrollY;
  const pointer = { x: -999, y: -999, vx: 0, vy: 0 };
  const flake = () => { const z = Math.random(); return { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, z, r: .8 + z * z * 2.9, a: .35 + z * .5, s: Math.random() * 6.3, dim: 1, front: z > .93 }; };
  function size() {
    const w = document.documentElement.clientWidth, h = innerHeight; if (w === W && h === H) return;
    if (w === W && Math.abs(h - H) < 130 && matchMedia('(pointer: coarse)').matches && h < H) return;   // a phone's address bar sliding in
    const kx = W ? w / W : 1, ky = H ? h / H : 1; W = w; H = h;
    const scale = Math.min(W < 761 ? 1.5 : 2, devicePixelRatio || 1);
    for (const [i, c] of [back, front].entries()) { c.width = W * scale; c.height = H * scale; pens[i].setTransform(scale, 0, 0, scale, 0, 0); pens[i].fillStyle = '#fff'; }
    const count = Math.round(Math.min(380, Math.max(130, W * H / 2900)) * share);
    for (const f of flakes) { f.x *= kx; f.y *= ky; } while (flakes.length < count) flakes.push(flake()); flakes.length = count;
  }
  function draw() {
    for (const p of pens) p.clearRect(0, 0, W, H);
    // Flakes fade while they pass a line of text, so the words stay easy to read.
    const seen = words.filter(r => r[3] > scrollY && r[2] < scrollY + H);
    for (const f of flakes) {
      const y = f.y + scrollY, near = seen.some(r => f.x > r[0] && f.x < r[1] && y > r[2] && y < r[3]); f.dim = frame ? f.dim + ((near ? .16 : 1) - f.dim) * .14 : near ? .16 : 1;
      const p = pens[f.front ? 1 : 0]; p.globalAlpha = (f.front ? f.a * .62 : f.a) * f.dim; p.beginPath(); p.arc(f.x, f.y, f.r, 0, 6.3); p.fill(); }
  }
  function step(now) {
    const real = now - last, dt = Math.min(.05, real / 1000); last = now; clock += dt;
    slow = real > 30 && real < 300 ? slow + 1 : Math.max(0, slow - .5);
    if (slow > 45 && share > .4) { share *= .7; slow = 0; flakes.length = Math.round(flakes.length * .7); }   // lighter snow on a slower device
    storm *= Math.exp(-dt * .75); gust *= Math.exp(-dt * 2.6); pointer.vx *= Math.exp(-dt * 5); pointer.vy *= Math.exp(-dt * 5);
    const wind = Math.sin(clock * .23) * 26 + Math.sin(clock * .71 + 2) * 13, ease = 1 - Math.exp(-dt * (1.6 - Math.min(1, storm)));
    for (const f of flakes) {
      const near = .35 + f.z * .85, dx = f.x - W / 2, dy = f.y - H / 2;
      f.vx += ((wind + Math.sin(clock * 1.3 + f.s) * 15) * near - f.vx) * ease; f.vy += (62 * near - gust * near - f.vy) * ease;
      if (storm > .02) { const k = storm * dt * 2.6; f.vx += (-dy * 1.5 - dx * .35 + Math.sin(f.s * 9 + clock * 7) * 170) * k; f.vy += (dx * 1.1 - dy * .35 + Math.cos(f.s * 7 + clock * 6) * 170) * k; }
      const px = f.x - pointer.x, py = f.y - pointer.y, d = px * px + py * py;
      if (d < 19600) { const k = (1 - d / 19600) * dt * 7; f.vx += (pointer.vx * .5 + px * .9) * k; f.vy += (pointer.vy * .5 + py * .9) * k; }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.y > H + 5) { f.y = -4; f.x = Math.random() * W; } else if (f.y < -6) f.y = H + 4;
      if (f.x > W + 5) f.x = -4; else if (f.x < -5) f.x = W + 4;
    }
    pile = storm > .35 ? Math.max(.08, pile - dt * 1.6) : Math.min(1, pile + dt / 28); heap(); draw();
    frame = requestAnimationFrame(step);
  }
  const heap = () => { for (const c of caps) c.svg.style.transform = `scaleY(${pile.toFixed(3)})`; };
  function run() {
    const go = !paused && !document.hidden; box.classList.toggle('paused', paused);
    if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(step); } else if (!go && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  /* Things that sit on the page: lights, snow on the cards, and a small winter scene above the footer */
  let caps = [], placed = '';
  function lights(top) {
    const n = Math.max(2, Math.round(W / 210)), w = W / n, sag = W < 761 ? 15 : 22, s = svg('svg', { class: 'winter-lights', style: `top:${top}px` }, box); let wire = 'M0 0';
    for (let i = 0; i < n; i++) wire += `Q${(i + .5) * w} ${sag * 2} ${(i + 1) * w} 0`;
    svg('path', { d: wire }, s);
    for (let i = 0; i < n; i++) for (const t of [.14, .32, .5, .68, .86]) { const at = { cx: ((i + t) * w).toFixed(1), cy: (4 * sag * t * (1 - t) + 3).toFixed(1) }, g = svg('g', {}, s); svg('circle', { ...at, r: 7, class: 'glow' }, g); svg('circle', { ...at, r: 2.4, class: 'bulb' }, g); }
  }
  // Episodes sit in a row that scrolls sideways on phones, so their snow lives inside each frame and moves with it.
  function cap(r, seed, frame) {
    const w = r.width - 10, n = Math.max(3, Math.round(w / 52)), k = w / n, tall = W < 761 ? 13 : 19; let d = `M0 ${tall + 3}Q${-3} ${tall - 5} ${k * .3} ${tall - 6}`;
    for (let i = 0; i < n; i++) { const end = i === n - 1; d += `Q${((i + .55) * k).toFixed(1)} ${(tall * (.12 + .2 * Math.sin(i * 2.3 + seed))).toFixed(1)} ${(end ? w - k * .25 : (i + 1) * k).toFixed(1)} ${end ? tall - 6 : (tall * (.34 + .12 * Math.sin(i * 1.7 + seed))).toFixed(1)}`; }
    const s = svg('svg', { class: 'winter-cap', width: w, height: tall + 3, 'aria-hidden': 'true', style: frame ? `left:5px;top:${-tall}px` : `left:${r.left + 5}px;top:${r.top + scrollY - tall}px` }, frame || box); svg('path', { d: d + `Q${w + 3} ${tall - 5} ${w} ${tall + 3}Z` }, s); return { svg: s };
  }
  function scene(top) {
    const small = W < 761, h = small ? 58 : 190, s = svg('svg', { class: 'winter-scene', width: W, height: h, viewBox: `0 0 ${W} ${h}`, style: `top:${top - h}px` }, box);
    const pine = (x, y, t) => { const g = svg('g', { transform: `translate(${x} ${y}) scale(${t})` }, s); svg('path', { d: 'M-3 0h6v-12h-6z', fill: '#4a3b2c' }, g); for (const [b, w, k] of [[-8, 25, 28], [-24, 20, 26], [-39, 14, 24]]) { svg('path', { d: `M${-w} ${b}L0 ${b - k}L${w} ${b}Q0 ${b + 6} ${-w} ${b}Z`, fill: '#1f5546' }, g); svg('path', { d: `M${-w * .5} ${b - k * .5}L0 ${b - k}L${w * .5} ${b - k * .5}Q${w * .2} ${b - k * .34} 0 ${b - k * .46}Q${-w * .2} ${b - k * .34} ${-w * .5} ${b - k * .5}Z`, fill: '#eef5fb' }, g); } };
    const hill = (y, lift, fill) => svg('path', { d: `M0 ${h}V${y}C${W * .22} ${y - lift * .3} ${W * .3} ${y + lift * .5} ${W * .52} ${y + lift * .2}S${W * .8} ${y - lift} ${W} ${y - lift * .55}V${h}Z`, fill }, s);
    hill(h - (small ? 20 : 34), small ? 14 : 44, '#33485c');
    if (!small) { pine(W * .66, h - 40, 1.15); pine(W * .71, h - 52, 1.7);
      const x = W * .78, y = h - 58; svg('rect', { x: x - 26, y: y - 30, width: 52, height: 32, fill: '#5b4634' }, s); svg('rect', { x: x - 16, y: y - 21, width: 12, height: 12, fill: '#ffd98a' }, s); svg('rect', { x: x + 6, y: y - 21, width: 10, height: 23, fill: '#3a2c20' }, s); svg('rect', { x: x + 12, y: y - 58, width: 8, height: 18, fill: '#5b4634' }, s); svg('path', { d: `M${x - 35} ${y - 27}L${x} ${y - 57}L${x + 35} ${y - 27}Q${x + 20} ${y - 23} ${x} ${y - 26}T${x - 35} ${y - 27}Z`, fill: '#f7fafc' }, s);
    } else { pine(W * .09, h - 15, .42); pine(W * .17, h - 13, .34); }
    hill(h - (small ? 8 : 14), small ? 8 : 24, '#dfeaf4');
  }
  function dress() {
    size(); const cards = [...main.querySelectorAll('.hero-path, .featured, .studio-film video, [data-radio]')].filter(e => e.offsetParent && e.offsetHeight), rects = cards.map(e => e.getBoundingClientRect());
    const head = header.getBoundingClientRect().bottom + scrollY, foot = footer.getBoundingClientRect().top + scrollY, studios = main.querySelector('.studios'), mid = studios ? studios.getBoundingClientRect().top + scrollY : 0;
    words = [...document.querySelectorAll('main p, main h1, main h2, main h3, main summary, footer p, footer a')].filter(e => e.offsetParent).flatMap(e => { const line = document.createRange(); line.selectNodeContents(e); return [...line.getClientRects()]; }).map(r => [r.left - 7, r.right + 7, r.top + scrollY - 5, r.bottom + scrollY + 5]);
    const key = [W, head, foot, mid, ...rects.map((r, i) => [cards[i].closest('.studio-frame') ? 0 : r.left, r.top + scrollY, r.width])].map(v => Array.isArray(v) ? v.map(Math.round) : Math.round(v)).join(); if (key === placed) return; placed = key;
    box.querySelectorAll('svg').forEach(s => s.remove()); caps.forEach(c => c.svg.remove()); lights(head); if (mid) lights(mid); scene(foot); caps = rects.map((r, i) => cap(r, i * 1.9, cards[i].closest('.studio-frame'))); heap(); if (!frame) draw();
  }

  /* The globe: shake it, or pause everything */
  const globe = el('div', 'winter-globe'); globe.setAttribute('role', 'group'); globe.setAttribute('aria-label', 'Winter snow');
  const pause = el('button', 'winter-pause', globe), shake = el('button', 'winter-shake', globe); pause.type = shake.type = 'button'; shake.setAttribute('aria-label', 'Shake the snow globe'); shake.title = 'Shake the snow globe';
  const icon = svg('svg', { width: 34, height: 34, viewBox: '0 0 34 34', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, shake);
  svg('circle', { cx: 17, cy: 14, r: 11.5 }, icon); svg('path', { d: 'M9.5 23.5h15l2.5 6.5h-20z', fill: '#ecc67c', stroke: '#ecc67c' }, icon); svg('path', { d: 'M17 6.5l4.5 6h-2.4l3.4 5h-11l3.4-5h-2.4z', fill: '#8fc7ae', stroke: 'none' }, icon); svg('path', { d: 'M8 19q9-3.5 18 0', stroke: '#fff' }, icon);
  for (const [cx, cy] of [[10, 10], [24, 9], [9.5, 15], [25, 15]]) svg('circle', { cx, cy, r: 1.1, fill: '#fff', stroke: 'none' }, icon);
  const label = () => { pause.setAttribute('aria-label', paused ? 'Play the snow' : 'Pause the snow'); pause.title = paused ? 'Play the snow' : 'Pause the snow'; pause.replaceChildren(); const s = svg('svg', { width: 18, height: 18, viewBox: '0 0 18 18', 'aria-hidden': 'true', fill: 'currentColor' }, pause); svg('path', { d: paused ? 'M5 3l10 6-10 6z' : 'M4 3h3.5v12H4zM10.5 3H14v12h-3.5z' }, s); };
  const stir = power => { storm = Math.max(storm, power); };
  pause.addEventListener('click', () => { paused = !paused; label(); run(); });
  shake.addEventListener('click', () => { if (paused) { paused = false; label(); } stir(1.5); globe.classList.remove('winter-shaking'); void globe.offsetWidth; globe.classList.add('winter-shaking'); run(); });
  label(); main.append(globe);

  /* What stirs it */
  addEventListener('scroll', () => { const by = scrollY - scrolled; scrolled = scrollY; gust = Math.max(-420, Math.min(420, gust + by * 2.4)); lift(); }, { passive: true });
  addEventListener('pointermove', e => { pointer.vx = Math.max(-900, Math.min(900, pointer.vx + e.movementX * 9)); pointer.vy = Math.max(-900, Math.min(900, pointer.vy + e.movementY * 9)); pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });
  document.addEventListener('visibilitychange', run);
  calm.addEventListener('change', () => { paused = calm.matches; label(); run(); });
  // Keep flakes off a film while it plays.
  const film = () => box.classList.toggle('film', [...document.querySelectorAll('video')].some(v => !v.paused && !v.ended));
  for (const type of ['play', 'pause', 'ended']) document.addEventListener(type, film, true);
  // Never sit on an episode's own controls: move beside the film, or just above it where there is no room beside.
  const films = [...main.querySelectorAll('.studio-film video')], row = main.querySelector('.studio-films');
  let spot = '';
  function dodge() {
    const wide = document.documentElement.clientWidth, low = innerHeight - 14 - parseInt(globe.style.getPropertyValue('--winter-lift')), hit = films.map(v => v.getBoundingClientRect()).filter(r => r.left < wide - 10 && r.right > wide - 126 && r.top < low + 4 && r.bottom > low - 60);
    const side = wide - Math.max(...hit.map(r => r.right)), next = !hit.length ? '' : side >= 44 || hit[0].top < 44 ? 'side' : 'above', from = globe.getBoundingClientRect();
    if (next !== spot) { globe.classList.remove('winter-side', 'winter-above'); if (next) globe.classList.add('winter-' + next); }
    globe.style.right = next === 'side' ? Math.max(4, (side - 40) / 2) + 'px' : ''; globe.style.bottom = next === 'side' && side < 44 ? '40vh' : '';
    globe.style.top = next === 'above' ? hit[0].top - (globe.offsetParent || document.body).getBoundingClientRect().top - globe.offsetHeight - 1 + 'px' : '';
    if (next !== spot && !calm.matches && globe.animate) { const to = globe.getBoundingClientRect(); globe.animate([{ transform: `translate(${from.right - to.right}px,${from.bottom - to.bottom}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
    spot = next;
  }
  if (row) row.addEventListener('scroll', dodge, { passive: true });
  // Stay above the analytics notice while it is open, and park in the snow above the footer instead of covering it.
  const lift = () => { const n = document.querySelector('.analytics-banner'), h = n && !n.hidden ? n.getBoundingClientRect().height : 0; globe.style.setProperty('--winter-lift', Math.round(Math.max(h, innerHeight - footer.getBoundingClientRect().top)) + 'px'); dodge(); };
  new MutationObserver(lift).observe(document.body, { childList: true, subtree: false }); document.addEventListener('click', () => setTimeout(lift, 60)); addEventListener('resize', () => { lift(); dress(); });

  dress(); lift(); setTimeout(lift, 400); new ResizeObserver(dress).observe(main); if (!paused) stir(1.1); run();
  }
})();
