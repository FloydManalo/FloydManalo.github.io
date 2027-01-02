/* Page footer: rotating dot-matrix moon horizon. Drag to spin. Follows the site theme. */
(function () {
  const about = document.getElementById('about');
  if (!about) return;
  const foot = document.createElement('div');
  foot.className = 'moonfoot';
  foot.innerHTML =
    '<h3>Got something to map out?</h3><div><a class="m1" href="#contact">Get in touch</a><a href="#projects">See my work</a></div><small>Open to collaborations and opportunities</small><canvas role="img" aria-label="Rotating dot-matrix moon"></canvas>';
  (document.querySelector('.amore') || about).after(foot);
  const root = document.documentElement,
    sys = matchMedia('(prefers-color-scheme:dark)'),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const isDark = () =>
    root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && sys.matches);
  let raf = 0,
    seen = false,
    scrolled = -1000;
  addEventListener(
    'scroll',
    () => {
      scrolled = performance.now();
    },
    { passive: true },
  );

  const canvas = foot.querySelector('canvas'),
    ctx = canvas.getContext('2d');

  // All numbers below are pixel positions measured on a 1920 x 347 design
  const CX = 960,
    CY = 1885,
    R = 1720,
    RAD = Math.PI / 180;
  const PERIOD = 60 * RAD,
    SPEED = 0.012; // set SPEED to 0 to freeze the reference view

  // Craters: [x, y, x-radius, y-radius, tilt]. None of them touch.
  const CRATERS = [
    [1020, 217, 80, 19, 6],
    [532, 273, 63, 21, -12],
    [707, 277, 72, 26, -8],
    [1150, 193, 64, 10, 9],
    [1418, 262, 105, 21, 17],
    [1264, 319, 87, 33, 14],
    [345, 288, 42, 7, -21],
    [868, 345, 125, 24, 0],
    // large craters filling the open ground
    [1085, 272, 72, 26, 6],
    [438, 338, 76, 20, -14],
    [1532, 342, 85, 22, 22],
  ];

  // Turn a screen position into (angle around the moon, distance from its centre)
  const polar = (x, y) => ({ a: Math.atan2(x - CX, CY - y), r: Math.hypot(x - CX, CY - y) });
  const shape = ([x, y, rx, ry, tilt = 0]) => {
    const p = polar(x, y),
      t = tilt * RAD - p.a;
    return { ...p, rx, ry, cos: Math.cos(t), sin: Math.sin(t) };
  };
  const craters = CRATERS.map(shape);
  const wrap = (a) => ((((a + PERIOD / 2) % PERIOD) + PERIOD) % PERIOD) - PERIOD / 2;

  // How far a dot is from an ellipse's centre: below 1 means inside
  function inside(e, a, r) {
    const u = wrap(a - e.a) * e.r,
      v = e.r - r;
    return Math.hypot((u * e.cos + v * e.sin) / e.rx, (v * e.cos - u * e.sin) / e.ry);
  }

  // The sun hangs at this fixed screen point while the moon turns under it
  const SUN_X = 760,
    SUN_Y = 40;
  const clamp = (v) => Math.max(0, Math.min(1, v));

  // Smooth random noise (0 to 1) for natural-looking terrain
  const COLS = 64; // lattice cells per rotation period, so the noise loops seamlessly
  function noise(a, r, scale) {
    const x = (a / PERIOD + 0.5) * COLS * scale,
      y = (r / 1720) * PERIOD * COLS * scale;
    const i = Math.floor(x),
      j = Math.floor(y),
      m = COLS * scale;
    const fx = (x - i) * (x - i) * (3 - 2 * (x - i)),
      fy = (y - j) * (y - j) * (3 - 2 * (y - j));
    const mix = (p, q, t) => p + (q - p) * t,
      g = (di, dj) => rand((i + di + m) % m, j + dj);
    return mix(mix(g(0, 0), g(1, 0), fx), mix(g(0, 1), g(1, 1), fx), fy);
  }

  const rand = (i, j) => {
    const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  // Scatter small craters wherever they don't touch another one
  for (let t = 0, added = 0; t < 600 && added < 24; t++) {
    const a = (rand(t, 1) - 0.5) * PERIOD,
      r = 1520 + rand(t, 2) * 185;
    const rx = 12 + rand(t, 3) * 13,
      ry = rx * 0.42;
    const free = craters.every((k) =>
      [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [0.7, 0.7],
        [-0.7, 0.7],
        [0.7, -0.7],
        [-0.7, -0.7],
      ].every(([x, y]) => inside(k, a + (x * rx * 1.35) / r, r + y * ry * 1.35) > 1.35),
    );
    if (!free) continue;
    craters.push({ a, r, rx, ry, cos: 1, sin: 0 });
    added++;
  }

  // Give every crater its own depth: 0.25 is a shallow dish, 1 is a deep pit
  craters.forEach((c, i) => (c.deep = 0.25 + 0.75 * rand(i, 9)));

  // Build the dot grid once. Crater shading never runs during animation.
  const dots = [];
  for (let r = R - 2, row = 0; r > 1490; row++) {
    const depth = clamp((R - r) / 190); // 0 at the horizon, 1 up close
    const gap = 4.8 + 3.2 * depth,
      step = gap / r; // far dots sit closer together
    for (let a = -PERIOD / 2 + ((row % 2) * step) / 2; a < PERIOD / 2; a += step) {
      // big dark and light regions, medium patches, then fine grain
      const terrain = 0.55 * noise(a, r, 1) + 0.3 * noise(a, r, 3) + 0.15 * noise(a, r, 8);
      let tone = 0.6 + 0.9 * (terrain - 0.5) + 0.16 * (rand(row, Math.round(a * R)) - 0.5);
      // Only remember where the dot sits in a crater. Shading happens in draw().
      let k = null,
        q = 0,
        u = 0,
        v = 0;
      for (const c of craters) {
        const dist = inside(c, a, r);
        if (dist >= 1.3) continue;
        k = c;
        q = dist;
        u = (wrap(a - c.a) * c.r) / c.rx;
        v = (c.r - r) / c.ry;
      }
      dots.push({ a, r, k, q, u, v, tone: clamp(tone), size: 3.2 + 1.9 * depth, cell: gap + 1 });
    }
    r -= gap * 0.86;
  }

  // Pixel-art satellite: left half plus centre column, mirrored to make the right half
  const SPRITE = [
    '............R',
    '............D',
    'PPPPPPPP..BBB',
    'PgPgPgPP..BWW',
    'PPPPPPPPDDYYY',
    'PgPgPgPP..YOY',
    'PPPPPPPP..BBB',
    '...........DD',
    '.........BBBB',
    '..........BBB',
  ].map((row) => row + [...row.slice(0, -1)].reverse().join(''));
  const PAINT = {
    P: '#b8b8b5',
    g: '#FFFFFC',
    B: '#c3ccd8',
    W: '#ffffff',
    D: '#6b7686',
    Y: '#e3b341',
    O: '#8a6420',
    R: '#ff5a52',
  };

  function drawSatellite(time) {
    const orbit = R + 36;
    const span = Math.min(0.56, Math.asin((W / 2 / s + 40) / orbit)); // just past the screen edges
    const A = ((time / 24000) % 1) * 2 * span - span; // one pass every 24 s
    ctx.save();
    ctx.translate(CX + orbit * Math.sin(A), CY - orbit * Math.cos(A));
    ctx.rotate(A); // follow the curve
    if (!light) {
      // same soft glow as before
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
      g.addColorStop(0, 'rgba(255,255,252,0.3)');
      g.addColorStop(1, 'rgba(255,255,252,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-30, -30, 60, 60);
    }
    SPRITE.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === '.' || (ch === 'R' && time % 1200 > 600)) return; // the red light blinks
        ctx.fillStyle = PAINT[ch];
        ctx.fillRect((x - 12.5) * 2, (y - 5) * 2, 2.05, 2.05);
      }),
    );
    ctx.restore();
  }

  // HALFTONE SETTINGS
  const CELL = 5.5; // screen scale: distance between dot centres
  const ANGLE = (45 * Math.PI) / 180; // classic print screen angle

  // Smooth grayscale picture of the moon (half resolution)
  const image = new Uint8Array(960 * 135);
  // dot stamps: each dot shape is computed once, then copied into a pixel buffer
  const MAXR = CELL * 0.68,
    stamps = new Map(),
    layer = document.createElement('canvas'),
    lx = layer.getContext('2d');
  let buf = null,
    pix = null;
  function stamp(q, sx, sy) {
    const key = q * 16 + sx * 4 + sy;
    let st = stamps.get(key);
    if (st) return st;
    st = [];
    const r = q / 8,
      fx = sx / 4,
      fy = sy / 4,
      n = Math.ceil(r) + 1;
    for (let y = -n; y <= n; y++)
      for (let x = -n; x <= n; x++) {
        const a = Math.round(clamp(r + 0.5 - Math.hypot(x + 0.5 - fx, y + 0.5 - fy)) * 255);
        if (a) st.push(x, y, a);
      }
    stamps.set(key, st);
    return st;
  }
  function paintDots(k, xMin, xMax) {
    const w = canvas.width,
      hh = canvas.height,
      ox = (W / 2 - CX * s) * dpr,
      oy = -117 * k,
      rgb = light ? 0x554133 : 0xfcffff;
    if (!buf || buf.width !== w || buf.height !== hh) {
      layer.width = w;
      layer.height = hh;
      buf = lx.createImageData(w, hh);
      pix = new Uint32Array(buf.data.buffer);
    } else pix.fill(0);
    for (const p of screen) {
      if (p.x < xMin || p.x > xMax) continue;
      const radius = MAXR * Math.sqrt(image[p.pixel] / 255);
      if (radius < 0.55) continue;
      const X = ox + p.x * k,
        Y = oy + p.y * k,
        ix = Math.floor(X),
        iy = Math.floor(Y);
      const st = stamp(Math.round(radius * k * 8), ((X - ix) * 4) | 0, ((Y - iy) * 4) | 0);
      for (let i = 0; i < st.length; i += 3) {
        const px = ix + st[i],
          py = iy + st[i + 1];
        if (px < 0 || py < 0 || px >= w || py >= hh) continue;
        const at = py * w + px,
          c = ((st[i + 2] << 24) | rgb) >>> 0;
        if (c > pix[at]) pix[at] = c;
      }
    }
    lx.putImageData(buf, 0, 0);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
  }
  // wrapped angles stay within half a period, so sine and cosine can come from a table
  const STEPS = 8192,
    SIN = new Float32Array(STEPS + 1),
    COS = new Float32Array(STEPS + 1);
  for (let i = 0; i <= STEPS; i++) {
    const a = (i / STEPS - 0.5) * PERIOD;
    SIN[i] = Math.sin(a);
    COS[i] = Math.cos(a);
  }

  // The halftone grid never moves, so work out its dot positions once
  const screen = [];
  for (let i = -240; i <= 240; i++)
    for (let j = -240; j <= 240; j++) {
      const x = CX + (i * Math.cos(ANGLE) - j * Math.sin(ANGLE)) * CELL;
      const y = 252 + (i * Math.sin(ANGLE) + j * Math.cos(ANGLE)) * CELL;
      if (x < 0 || x >= 1920 || y < 117 || y >= 387 || Math.hypot(x - CX, y - CY) > R - 2) continue;
      const pixel = Math.floor((y - 117) / 2) * 960 + Math.floor(x / 2);
      screen.push({ x, y, pixel });
    }

  let light = false,
    W,
    s,
    dpr;
  function resize() {
    W = canvas.clientWidth;
    if (!W) return;
    s = Math.max(W / 1920, 0.6);
    dpr = Math.min((window.devicePixelRatio || 1) * (innerWidth > 1024 ? 0.82 : 1), 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(270 * s * dpr);
    canvas.style.height = 270 * s + 'px';
    draw(performance.now());
  }

  function tick(time) {
    if (!dragging && time - lastTime < (window.gliding ? 50 : 25))
      raf = requestAnimationFrame(tick);
    else draw(time);
  }

  function draw(time) {
    if (!W) return;
    cancelAnimationFrame(raf);
    light = !isDark();
    const dt = Math.min((time - lastTime) / 1000, 0.05); // seconds since the last frame
    lastTime = time;
    if (!dragging) {
      velocity += (SPEED - velocity) * Math.min(1, dt * 1.5); // a flick eases back to normal
      angle += velocity * dt;
    }
    const spin = angle,
      k = s * dpr,
      top = -Math.PI / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, (W / 2 - CX * s) * dpr, -117 * k); // show y = 117 to 347

    const reach = W / 2 / s + 12,
      xMin = CX - reach,
      xMax = CX + reach; // nothing outside this is visible
    if (!light) {
      const halo = ctx.createRadialGradient(CX, CY, R - 1, CX, CY, R + 14 / s);
      [
        [0, 0.62],
        [0.3, 0.3],
        [0.65, 0.09],
        [1, 0],
      ].forEach(([p, a]) => halo.addColorStop(p, `rgba(255,255,252,${a})`));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(CX, CY, R + 14 / s, Math.PI, 0);
      ctx.fill();
    }

    // Moon body: a gradient that is lit at the top left and falls into shadow
    const body = ctx.createRadialGradient(620, 190, 20, 800, 300, 900);
    const stops = light ? ['#ffffff', '#e2e8f0', '#cbd5e1'] : ['#2e2e2d', '#161616', '#060606'];
    stops.forEach((c, i) => body.addColorStop(i / 2, c));
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fill();

    // Find where the sun is, as seen from each crater, at its current position
    for (const c of craters) {
      const A = wrap(c.a + spin);
      const dx = SUN_X - (CX + c.r * Math.sin(A)),
        dy = SUN_Y - (CY - c.r * Math.cos(A));
      const len = Math.hypot(dx, dy);
      c.lx = (dx * Math.cos(A) + dy * Math.sin(A)) / len; // turn into the crater's own axes
      c.ly = (dy * Math.cos(A) - dx * Math.sin(A)) / len;
      c.reach = (0.15 + 0.75 * c.deep) * (0.85 + 0.15 * clamp(Math.abs(dx) / 800)); // low sun = longer shadow
    }

    // Step 1: paint the detailed moon in grays
    image.fill(0);
    for (const d of dots) {
      const a = wrap(d.a + spin);
      const t = ((a / PERIOD + 0.5) * STEPS + 0.5) | 0;
      const x = CX + d.r * SIN[t],
        y = CY - d.r * COS[t];
      if (y > 390 || x < xMin || x > xMax) continue;
      // Directional light stays fixed while the surface turns under it
      const sun = 1 - 0.85 * clamp(Math.sqrt(((x - 620) / 1100) ** 2 + ((y - 185) / 300) ** 2));
      const limb = 0.75 + 0.25 * clamp((d.r - 1540) / 180);
      let tone = d.tone,
        shadow = 0;
      const c = d.k;
      if (c) {
        const facing = (d.u * c.lx + d.v * c.ly) / (Math.sqrt(d.u * d.u + d.v * d.v) || 1); // 1 = side nearest the sun
        if (d.q >= 1) {
          // raised lip around the bowl
          const lip = (1.3 - d.q) / 0.3;
          tone = clamp(tone + 0.6 * facing * lip * c.deep);
          shadow = clamp(-facing * lip * (0.6 + 0.5 * c.deep));
        } else {
          // inside the bowl
          const wall = clamp((d.q - 0.35) / 0.65);
          const edge = clamp(
            (Math.sqrt((d.u + c.lx * c.reach) ** 2 + (d.v + c.ly * c.reach) ** 2) - 0.4) / 0.7,
          );
          const cast = edge * edge * (3 - 2 * edge); // dark core that fades out softly
          const floor = d.tone + (0.28 - d.tone) * c.deep; // deeper = darker floor
          const lit = wall * clamp(-facing) * (0.25 + 0.55 * c.deep);
          shadow = cast * clamp(0.55 + 0.6 * c.deep); // strong even in shallow craters
          tone = clamp((floor + lit) * (1 - shadow));
        }
      }
      const value = clamp(tone * (1 - shadow * 0.6) * sun * limb * 1.35);
      const v = (value * 255 + 0.5) | 0,
        h = d.cell / 2;
      let x0 = ((x - h) * 0.5 + 0.5) | 0,
        x1 = ((x + h) * 0.5 + 0.5) | 0;
      let y0 = ((y - h - 117) * 0.5 + 0.5) | 0,
        y1 = ((y + h - 117) * 0.5 + 0.5) | 0;
      if (x0 < 0) x0 = 0;
      if (x1 > 960) x1 = 960;
      if (y0 < 0) y0 = 0;
      if (y1 > 135) y1 = 135;
      for (let yy = y0; yy < y1; yy++)
        for (let i = yy * 960 + x0, end = yy * 960 + x1; i < end; i++) image[i] = v;
    }

    // Step 2: re-draw it as halftone, where brightness sets each dot's size
    paintDots(k, xMin, xMax);

    // Horizon rim: bright on the lit side, fading into the dark side
    const rim = ctx.createLinearGradient(150, 0, 1770, 0);
    const c = light ? '51,65,85' : '255,255,252';
    [
      [0, 0.2],
      [0.3, 1],
      [0.6, 0.55],
      [1, 0.05],
    ].forEach(([p, a]) => rim.addColorStop(p, `rgba(${c},${a})`));
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(CX, CY, R, top - 0.6, top + 0.6);
    ctx.stroke();
    drawSatellite(time);
    raf = seen && !calm ? requestAnimationFrame(tick) : 0; // only animate while on screen
  }

  // Drag to spin
  let angle = 0,
    velocity = SPEED,
    lastTime = 0,
    dragging = false,
    lastX = 0,
    lastMove = 0;
  canvas.style.touchAction = 'pan-y'; // swipe sideways to spin, up and down still scrolls

  function overMoon(e) {
    // screen position to design position
    const box = canvas.getBoundingClientRect(),
      z = box.width / W;
    const x = ((e.clientX - box.left) / z - (W / 2 - CX * s)) / s;
    const y = (e.clientY - box.top) / z / s + 117;
    return Math.hypot(x - CX, y - CY) < R;
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !overMoon(e)) return;
    dragging = true;
    velocity = 0;
    lastX = e.clientX;
    lastMove = e.timeStamp;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) {
      canvas.style.cursor = overMoon(e) ? 'grab' : 'default';
      return;
    }
    const turn = (e.clientX - lastX) / (R * s); // pixels moved to radians turned
    angle += turn;
    velocity = Math.max(
      -0.6,
      Math.min(0.6, turn / Math.max((e.timeStamp - lastMove) / 1000, 0.008)),
    );
    lastX = e.clientX;
    lastMove = e.timeStamp;
    if (calm) draw(performance.now());
  });
  function release(e) {
    if (!dragging) return;
    dragging = false;
    if (e.timeStamp - lastMove > 100) velocity = 0; // held still, so no flick
    canvas.style.cursor = 'grab';
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  /* the moon closes every page: keep it last, just above the end footer */
  const place = () => {
    const main = document.querySelector('main'),
      end = main.querySelector(':scope > footer');
    if (end) {
      if (foot.nextElementSibling !== end) end.before(foot);
    } else if (main.lastElementChild !== foot) main.append(foot);
  };
  /* short pages: push the moon down so it ends at the bottom of the screen */
  let extra = 0;
  const settle = () => {
    const bottom = document.querySelector('main').getBoundingClientRect().bottom + scrollY;
    /* adjust the space already added until the page ends exactly at the screen's bottom */
    const next = Math.max(0, extra + innerHeight - bottom);
    if (Math.abs(next - extra) < 0.5) return;
    extra = next;
    foot.style.marginTop = extra ? extra + 'px' : '';
  };
  new ResizeObserver(settle).observe(document.querySelector('main'));
  addEventListener('resize', settle);
  addEventListener('hashchange', () => requestAnimationFrame(settle));
  new MutationObserver(place).observe(document.body, {
    attributes: true,
    attributeFilter: ['data-page'],
  });
  place();
  const style = document.createElement('style');
  style.textContent =
    'body .moonfoot{display:block!important;position:relative}body:not([data-page=about]) .moonfoot{background:none;margin:0}';
  document.head.append(style);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((es) => {
    seen = es[es.length - 1].isIntersecting;
    if (seen) {
      lastTime = performance.now();
      draw(lastTime);
    }
  }).observe(canvas);
  new MutationObserver(() => draw(performance.now())).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  sys.addEventListener('change', () => draw(performance.now()));
})();
