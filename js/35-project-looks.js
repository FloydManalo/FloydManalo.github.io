/* How a project looks on the Projects page: halftone icon, award-style badge and device mockups.
   15-projects.js calls these. Choose them per project in 01-config.js or in "Edit site". */
(() => {
  const DEVICES = {
    'laptop-phone': 'Laptop and phone',
    'tablet-phone': 'Tablet and phone',
    'monitor-phone': 'Monitor and phone',
    'desktop-phone': 'Desktop on a stand and phone',
    'notch-phone': 'Laptop screen close-up and phone',
    'dark-laptop-phone': 'Dark laptop and floating phone',
    phones: 'Two phones',
    laptop: 'Laptop only',
    phone: 'Phone only',
  };
  const MARKS = {
    letter: 'First letter',
    logo: 'Project logo',
    heart: 'Heart pulse',
    volcano: 'Volcano',
    globe: 'Globe',
    satellite: 'Satellite',
    picture: 'My small picture',
  };
  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  /* the choices of a project: saved ones first, then 01-config.js, then a default */
  function of(p) {
    const base = (p && SITE.projects.find((x) => x.name === p.title)) || {};
    return {
      tech: p?.tech ?? base.tech ?? '',
      device: p?.device || base.device || 'laptop-phone',
      mark: p?.mark || base.mark || 'letter',
      logo: base.logo || '',
      shots: base.shots || [],
      color: p?.color || base.color || '#0059ff',
      honor: p?.honor ?? base.honor ?? '',
      honorSub: p?.honorSub ?? base.honorSub ?? '',
    };
  }

  /* ---------- halftone icon, drawn on a canvas ---------- */
  function draw(g, mark, color, title) {
    const cream = '#fffaf0';
    g.fillStyle = g.strokeStyle = cream;
    g.lineCap = g.lineJoin = 'round';
    const circle = (x, y, r) => {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    };
    const line = (points, width, ink) => {
      g.strokeStyle = ink;
      g.lineWidth = width;
      g.beginPath();
      points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    };
    if (mark === 'heart') {
      g.beginPath();
      g.moveTo(60, 95);
      g.bezierCurveTo(6, 62, 22, 22, 45, 30);
      g.bezierCurveTo(53, 32, 58, 38, 60, 43);
      g.bezierCurveTo(62, 38, 67, 32, 75, 30);
      g.bezierCurveTo(98, 22, 114, 62, 60, 95);
      g.fill();
      line(
        [
          [28, 60],
          [45, 60],
          [53, 46],
          [64, 76],
          [73, 60],
          [92, 60],
        ],
        6,
        color,
      );
    } else if (mark === 'volcano') {
      g.beginPath();
      [
        [14, 100],
        [46, 52],
        [55, 60],
        [63, 51],
        [74, 52],
        [106, 100],
      ].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.fill();
      circle(60, 36, 9);
      circle(74, 26, 12);
      circle(91, 22, 8);
    } else if (mark === 'globe') {
      g.lineWidth = 6;
      g.beginPath();
      g.arc(60, 60, 36, 0, 7);
      g.stroke();
      g.beginPath();
      g.ellipse(60, 60, 16, 36, 0, 0, 7);
      g.stroke();
      line(
        [
          [24, 60],
          [96, 60],
        ],
        6,
        cream,
      );
    } else if (mark === 'satellite') {
      g.save();
      g.translate(60, 60);
      g.rotate(-0.78);
      g.fillRect(-13, -15, 26, 30);
      [-48, 20].forEach((x) => [0, 1, 2].forEach((k) => g.fillRect(x + k * 10, -12, 8, 24)));
      line(
        [
          [-18, 0],
          [18, 0],
        ],
        4,
        cream,
      );
      line(
        [
          [0, 15],
          [0, 30],
        ],
        4,
        cream,
      );
      circle(0, 33, 6);
      g.restore();
    } else {
      g.font = '700 74px Outfit, system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText((title || '?').trim()[0].toUpperCase(), 60, 65);
    }
  }
  /* halftone: the icon is shrunk to 60 x 60 squares, then single squares are made lighter or darker.
     ORDER decides which squares switch first, so they form an even dot pattern instead of noise. */
  const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function halftone(g) {
    const N = 60,
      S = g.canvas.width / N,
      small = mk('canvas'),
      q = small.getContext('2d');
    small.width = small.height = N;
    q.imageSmoothingQuality = 'high';
    q.drawImage(g.canvas, 0, 0, N, N);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(small, 0, 0, g.canvas.width, g.canvas.height);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        /* pixel-stepped corners: erase the squares outside a radius of 14 */
        const cx = Math.max(14 - x - 0.5, x + 0.5 - (N - 14), 0),
          cy = Math.max(14 - y - 0.5, y + 0.5 - (N - 14), 0);
        if (Math.hypot(cx, cy) > 14) {
          g.clearRect(x * S, y * S, S, S);
          continue;
        }
        const t = (x + y) / (2 * N),
          limit = (ORDER[(y % 4) * 4 + (x % 4)] + 0.5) / 16,
          light = (0.46 - t) * 1.7,
          dark = (t - 0.5) * 1.7;
        if (light > limit) g.fillStyle = 'rgba(255,255,255,.42)';
        else if (dark > limit) g.fillStyle = 'rgba(0,0,0,.4)';
        else continue;
        g.fillRect(x * S, y * S, S, S);
      }
  }
  function icon(p, picture) {
    const { mark, color, logo } = of(p),
      cv = mk('canvas', 'pthumb'),
      g = cv.getContext('2d');
    cv.width = cv.height = 240;
    cv.setAttribute('aria-hidden', 'true');
    const paint = (img) => {
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.imageSmoothingEnabled = true;
      g.fillStyle = color;
      g.fillRect(0, 0, 120, 120);
      if (img) {
        const s = Math.max(120 / img.width, 120 / img.height);
        g.drawImage(
          img,
          (120 - img.width * s) / 2,
          (120 - img.height * s) / 2,
          img.width * s,
          img.height * s,
        );
      } else draw(g, mark, color, p.title);
      halftone(g);
    };
    paint();
    const file = mark === 'logo' ? logo : mark === 'picture' ? picture : '';
    if (file) {
      const img = new Image();
      img.onload = () => paint(img);
      img.src = file;
    } else document.fonts?.ready.then(() => paint());
    return cv;
  }

  /* ---------- badge between two laurel branches ---------- */
  function laurel() {
    const NS = 'http://www.w3.org/2000/svg',
      svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 46');
    svg.setAttribute('aria-hidden', 'true');
    const add = (d, look) => {
      const e = document.createElementNS(NS, 'path');
      e.setAttribute('d', d);
      for (const k in look) e.setAttribute(k, look[k]);
      svg.append(e);
    };
    /* the stem is one curve: bottom, pull to the left, top */
    const at = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c,
      X = [19, 1, 18],
      Y = [44, 24, 5];
    add(`M${X[0]} ${Y[0]}Q${X[1]} ${Y[1]} ${X[2]} ${Y[2]}`, {
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 0.9,
      'stroke-linecap': 'round',
    });
    /* one leaf: a pointed almond that starts on the stem and is turned to its angle */
    const leaf = (x, y, turn, long) =>
      add(
        `M0 0C${long * 0.25} ${-long * 0.36} ${long * 0.75} ${-long * 0.3} ${long} 0C${long * 0.75} ${long * 0.3} ${long * 0.25} ${long * 0.36} 0 0Z`,
        {
          fill: 'currentColor',
          transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(1)})`,
        },
      );
    const PAIRS = 7;
    for (let i = 0; i < PAIRS; i++) {
      const t = 0.1 + (i / (PAIRS - 1)) * 0.78,
        x = at(t, ...X),
        y = at(t, ...Y),
        /* the way the stem is heading here, so both leaves lean along it evenly */
        way =
          (Math.atan2(
            (1 - t) * (Y[1] - Y[0]) + t * (Y[2] - Y[1]),
            (1 - t) * (X[1] - X[0]) + t * (X[2] - X[1]),
          ) *
            180) /
          Math.PI,
        long = 7.4 - i * 0.28;
      leaf(x, y, way - 46, long);
      leaf(x, y, way + 46, long * 0.92);
    }
    leaf(X[2], Y[2], -48, 5.6);
    return svg;
  }
  function badge(p) {
    const { honor, honorSub } = of(p);
    if (!honor) return '';
    const box = mk('div', 'phonor'),
      text = mk('div');
    text.append(mk('b', null, honor), mk('i', null, honorSub));
    box.append(laurel(), text, laurel());
    return box;
  }

  /* ---------- device mockups, drawn on a canvas ---------- */
  /* Each device is a flat plate: its real size, then where its 4 corners land in the drawing
     (top left, top right, bottom right, bottom left). `side` is how far its thickness shows. */
  const PHONE = { w: 390, h: 844, r: 62, rim: 5, bezel: [15, 15, 15, 15], phone: true };
  const LAPTOP = {
    w: 1440,
    h: 930,
    r: 34,
    rim: 7,
    bezel: [26, 22, 44, 22],
    at: [33, 66.7, 164, 18.3, 182.3, 124, 56.5, 181],
    side: [-1, 0.6],
    deck: [59, 183.5, 184, 124.5, 259, 166.5, 133, 227.5],
  };
  const SCENES = {
    'laptop-phone': [
      LAPTOP,
      { ...PHONE, at: [14, 208, 53, 190, 116, 231, 76, 253], side: [0.4, 3.6] },
    ],
    'tablet-phone': [
      {
        w: 1180,
        h: 870,
        r: 52,
        rim: 6,
        bezel: [36, 36, 36, 36],
        at: [27, 11, 188, 53, 163.5, 192, 6, 144.5],
        side: [3, 1.6],
        cover: true,
      },
      { ...PHONE, at: [182, 130, 231, 125.5, 260, 201, 212.5, 213], side: [1.6, 3.6] },
    ],
    'monitor-phone': [
      {
        w: 1440,
        h: 900,
        r: 26,
        rim: 5,
        bezel: [20, 20, 16, 12],
        at: [12, 76, 222.5, 14, 222.5, 231, 12, 232.5],
        side: [4.6, 3],
      },
      { ...PHONE, at: [133, 101, 227, 116, 227, 301, 133, 322], side: [-11, 3.5] },
    ],
    'desktop-phone': [
      {
        w: 1600,
        h: 1000,
        r: 22,
        rim: 4,
        bezel: [34, 30, 34, 30],
        at: [34.3, 20.7, 242.7, 49.0, 256.3, 190.7, 44.7, 197.3],
        side: [-5.5, 2.6],
        light: true,
        stand: true,
      },
      { ...PHONE, at: [50.3, 131.0, 102.7, 128.7, 116.7, 248.3, 60.0, 255.3], side: [-2.4, 1.4] },
    ],
    'notch-phone': [
      {
        w: 1440,
        h: 930,
        r: 40,
        rim: 6,
        bezel: [26, 24, 20, 12],
        at: [14.0, 74.0, 222.3, 12.0, 222.3, 230.0, 14.0, 237.3],
        side: [4.4, 3.4],
        notch: true,
      },
      { ...PHONE, at: [133.0, 98.7, 232.3, 114.7, 232.3, 308.3, 133.0, 328.3], side: [-10, 4] },
    ],
    'dark-laptop-phone': [
      {
        ...LAPTOP,
        bezel: [16, 12, 16, 12],
        at: [4.4, 72.8, 131.4, 17.2, 147.9, 104.4, 27.2, 168.6],
        side: [-0.6, 0.6],
        deck: [29.0, 171.0, 148.8, 105.0, 218.9, 160.7, 100.6, 232.0],
        dark: true,
      },
      {
        ...PHONE,
        at: [201.5, 104.4, 222.8, 95.6, 259.8, 121.3, 239.6, 131.7],
        side: [0, 4.2],
        dark: true,
      },
    ],
    phones: [
      { ...PHONE, at: [15, 49, 155, 7.5, 155, 370, 15, 334], side: [17, 7] },
      { ...PHONE, at: [113, 55, 256, 100, 256, 384, 113, 424], side: [-17, 6] },
    ],
    laptop: [LAPTOP],
    phone: [{ ...PHONE, at: [78, 12, 221, 57, 221, 341, 78, 381], side: [-17, 6] }],
  };
  const VIEW = [260, 255] /* size of the drawing, and how many canvas pixels each unit gets */,
    Q = 4;
  /* moves and zooms the one-device scenes so they fill the drawing */
  const SHIFT = { laptop: [-16, 0, 1] };

  /* perspective: turns a point on the flat plate into a point in the drawing */
  function project(w, h, c) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = c,
      sx = x0 - x1 + x2 - x3,
      sy = y0 - y1 + y2 - y3,
      dx1 = x1 - x2,
      dx2 = x3 - x2,
      dy1 = y1 - y2,
      dy2 = y3 - y2,
      d = dx1 * dy2 - dx2 * dy1,
      g = (sx * dy2 - dx2 * sy) / d,
      k = (dx1 * sy - sx * dy1) / d;
    return (x, y) => {
      const u = x / w,
        v = y / h,
        z = g * u + k * v + 1;
      return [
        ((x1 - x0 + g * x1) * u + (x3 - x0 + k * x3) * v + x0) / z,
        ((y1 - y0 + g * y1) * u + (y3 - y0 + k * y3) * v + y0) / z,
      ];
    };
  }
  /* a rounded rectangle on the plate, traced point by point so its corners follow the perspective */
  function shape(g, at, x, y, w, h, r, dx = 0, dy = 0) {
    g.beginPath();
    [
      [x + w - r, y + r, -90],
      [x + w - r, y + h - r, 0],
      [x + r, y + h - r, 90],
      [x + r, y + r, 180],
    ].forEach(([cx, cy, from]) => {
      for (let i = 0; i <= 10; i++) {
        const t = ((from + i * 9) * Math.PI) / 180,
          p = at(cx + r * Math.cos(t), cy + r * Math.sin(t));
        g.lineTo(p[0] + dx, p[1] + dy);
      }
    });
    g.closePath();
  }
  const fade = (g, x0, y0, x1, y1, ...stops) => {
    const f = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c));
    return f;
  };
  /* a canvas cannot bend a picture, so it is cut into small tiles and each tile is placed in perspective */
  function picture(g, img, at, x, y, w, h) {
    const s = Math.max(w / img.width, h / img.height),
      flat = mk('canvas'),
      f = flat.getContext('2d'),
      z = Math.min(1, 900 / Math.max(w, h)),
      N = 22;
    flat.width = w * z;
    flat.height = h * z;
    f.imageSmoothingQuality = 'high';
    f.drawImage(
      img,
      ((w - img.width * s) / 2) * z,
      ((h - img.height * s) / 2) * z,
      img.width * s * z,
      img.height * s * z,
    );
    const tw = flat.width / N,
      th = flat.height / N;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const X = x + (i * w) / N,
          Y = y + (j * h) / N,
          a = at(X, Y),
          b = at(X + w / N, Y),
          c = at(X, Y + h / N),
          bw = Math.min(tw + 1.5, flat.width - i * tw),
          bh = Math.min(th + 1.5, flat.height - j * th);
        g.save();
        g.transform(
          (b[0] - a[0]) / tw,
          (b[1] - a[1]) / tw,
          (c[0] - a[0]) / th,
          (c[1] - a[1]) / th,
          a[0],
          a[1],
        );
        g.drawImage(flat, i * tw, j * th, bw, bh, 0, 0, bw, bh);
        g.restore();
      }
  }
  /* the folding cover behind the tablet: one stiff panel that leans back and holds it up */
  function cover(g) {
    const panel = (dx, dy, k = 0) => {
      /* k pulls the outline inwards, used for the stitching */
      g.beginPath();
      g.moveTo(176 + dx, 50 + k + dy);
      g.lineTo(188 - k + dx, 54 + k + dy);
      g.quadraticCurveTo(194 - k + dx, 57 + k + dy, 196 - k + dx, 65 + k + dy);
      g.lineTo(219 - k + dx, 145 + dy);
      g.quadraticCurveTo(222 - k + dx, 153 - k + dy, 215 - k + dx, 159 - k + dy);
      g.lineTo(186 - k + dx, 182 - k + dy);
      g.quadraticCurveTo(182 - k + dx, 185.5 - k + dy, 176 + dx, 186 - k + dy);
      g.lineTo(160 + dx, 187 - k + dy);
    };
    /* thickness of the panel, from back to front */
    for (let i = 8; i > 0; i--) {
      panel(i * 0.22, i * 0.3);
      g.fillStyle = i > 6 ? '#101114' : i > 2 ? '#3a3b41' : '#77787f';
      g.fill();
    }
    /* the face: lit at the top, darker towards the table */
    panel(0, 0);
    g.fillStyle = fade(g, 200, 60, 178, 188, '#686a72', '#4b4c53', '#36373d', '#2a2b30');
    g.fill();
    g.save();
    g.clip();
    /* the tablet throws its shadow on it */
    g.fillStyle = fade(g, 172, 118, 197, 124, 'rgba(0,0,0,.75)', 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)');
    g.fillRect(150, 40, 80, 155);
    g.restore();
    g.lineWidth = 0.4;
    g.strokeStyle = 'rgba(255,255,255,.4)';
    g.stroke();
    panel(0, 0, 3);
    g.lineWidth = 0.35;
    g.setLineDash([1.6, 1.1]);
    g.strokeStyle = 'rgba(255,255,255,.3)';
    g.stroke();
    g.setLineDash([]);
  }
  /* neck and foot of the desktop monitor */
  function stand(g) {
    const part = (ink, ...points) => {
      g.fillStyle = ink;
      g.beginPath();
      points.forEach(([x, y]) => g.lineTo(x, y));
      g.fill();
    };
    part(
      fade(g, 115, 240, 200, 246, '#8f8f92', '#d2d2d4', '#a5a5a8'),
      [113, 243],
      [166, 235],
      [202, 240],
      [203, 245],
      [152, 251],
      [113, 246],
    );
    part(
      fade(g, 118, 190, 172, 200, '#98989b', '#cfcfd1', '#b4b4b7'),
      [118, 190],
      [172, 190],
      [166, 238],
      [115, 245],
    );
    /* shadow of the screen on the neck */
    part(
      fade(g, 0, 192, 0, 212, 'rgba(0,0,0,.6)', 'rgba(0,0,0,0)'),
      [118, 190],
      [172, 190],
      [169, 212],
      [116.5, 212],
    );
  }
  /* ---------- the small real-life details: buttons, holes, cameras, reflections ---------- */
  /* brushed metal: the same grey going lighter and darker along the body, v is how bright it is */
  const metal = (g, c, v) =>
    fade(
      g,
      c[0],
      c[1],
      c[4],
      c[5],
      ...[0.72, 1.3, 0.86, 1.12, 0.66].map((k) => {
        const n = Math.min(255, Math.round(v * k));
        return `rgb(${n},${n},${Math.min(255, n + 3)})`;
      }),
    );
  /* draws on one side of a body. from/to: two points on the outline; side: how the thickness is drawn.
     Returns false when that side faces away, so nothing is drawn through the body. */
  function onEdge(g, at, w, h, side, from, to) {
    const a = at(...from),
      b = at(...to),
      mid = at(w / 2, h / 2),
      long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      thick = Math.abs((b[0] - a[0]) * side[1] - (b[1] - a[1]) * side[0]) / long,
      out = ((a[0] + b[0]) / 2 - mid[0]) * side[0] + ((a[1] + b[1]) / 2 - mid[1]) * side[1];
    if (out <= 0 || thick < 1) return false;
    const spot = (t, deep) => {
      const p = at(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t);
      return [p[0] + side[0] * deep, p[1] + side[1] * deep];
    };
    const line = (t0, t1, deep, size, ink) => {
      g.lineCap = 'round';
      g.lineWidth = Math.max(0.3, thick * size);
      g.strokeStyle = ink;
      g.beginPath();
      g.moveTo(...spot(t0, deep));
      g.lineTo(...spot(t1, deep));
      g.stroke();
    };
    return {
      /* a raised button: dark gap, metal, then a thin line of light */
      button(t0, t1) {
        line(t0, t1, 0.5, 0.48, 'rgba(0,0,0,.75)');
        line(t0, t1, 0.5, 0.34, '#8f9095');
        line(t0, t1, 0.42, 0.08, 'rgba(255,255,255,.65)');
      },
      /* a charging port: dark slot with a lighter lip under it */
      port(t0, t1, size = 0.4) {
        line(t0, t1, 0.54, size + 0.1, 'rgba(255,255,255,.28)');
        line(t0, t1, 0.5, size, '#060607');
      },
      holes(t0, t1, count) {
        for (let i = 0; i < count; i++) {
          const t = t0 + ((t1 - t0) * i) / (count - 1);
          line(t, t, 0.5, 0.3, '#08080a');
        }
      },
      /* the thin plastic line that lets the signal out of a metal phone */
      band(t) {
        g.lineCap = 'butt';
        g.lineWidth = 0.5;
        g.strokeStyle = 'rgba(0,0,0,.4)';
        g.beginPath();
        g.moveTo(...spot(t, 0.05));
        g.lineTo(...spot(t, 0.92));
        g.stroke();
      },
    };
  }
  /* a camera: black glass, a blue lens and one spark of light */
  function lens(g, at, x, y, r) {
    const dot = (dx, dy, k, ink) => {
      shape(g, at, x + dx - r * k, y + dy - r * k, r * 2 * k, r * 2 * k, r * k);
      g.fillStyle = ink;
      g.fill();
    };
    dot(0, 0, 1, '#15161b');
    dot(0, 0, 0.66, '#1c2c55');
    dot(-r * 0.25, -r * 0.25, 0.26, 'rgba(255,255,255,.85)');
  }
  /* everything on the sides of a phone */
  function phoneSides(g, at, { w, h, side }) {
    const left = onEdge(g, at, w, h, side, [0, 0], [0, h]),
      right = onEdge(g, at, w, h, side, [w, 0], [w, h]),
      foot = onEdge(g, at, w, h, side, [0, h], [w, h]);
    if (left) {
      left.band(0.12);
      left.band(0.88);
      left.button(0.185, 0.215);
      left.button(0.27, 0.35);
      left.button(0.385, 0.465);
    }
    if (right) {
      right.band(0.12);
      right.band(0.88);
      right.button(0.29, 0.42);
      right.port(0.64, 0.75, 0.16);
    }
    if (foot) {
      foot.holes(0.2, 0.36, 5);
      foot.port(0.45, 0.55);
      foot.holes(0.64, 0.8, 5);
    }
  }
  /* light from the top left sliding over the glass */
  function glare(g, at, x, y, w, h) {
    const a = at(x, y),
      b = at(x + w, y + h);
    shape(g, at, x, y, w, h, 2);
    g.fillStyle = fade(
      g,
      ...a,
      ...b,
      'rgba(255,255,255,.2)',
      'rgba(255,255,255,.05)',
      'rgba(255,255,255,0)',
      'rgba(0,0,0,.1)',
    );
    g.fill();
    g.beginPath();
    [
      [0, 0],
      [0.5, 0],
      [0.2, 1],
      [0, 1],
    ].forEach(([u, v]) => g.lineTo(...at(x + w * u, y + h * v)));
    g.fillStyle = 'rgba(255,255,255,.055)';
    g.fill();
  }

  /* keyboard half of the laptop */
  function deck(g, c, dark) {
    const at = project(1440, 1000, c);
    for (let i = 10; i >= 0; i--) {
      shape(g, at, 0, 0, 1440, 1000, 52, 0, i * 0.5);
      g.fillStyle =
        i > 8
          ? '#2c2c2e'
          : i
            ? metal(g, c, dark ? 74 : 128)
            : dark
              ? fade(g, 90, 125, 165, 215, '#1b1c1e', '#4b4c50', '#9c9ea3')
              : fade(g, 90, 200, 230, 140, '#8b8b8e', '#b9b9bb', '#dededf');
      g.fill();
    }
    const plate = (x, y, w, h, r, ink) => {
      shape(g, at, x, y, w, h, r);
      g.fillStyle = ink;
      g.fill();
    };
    /* a bright line where the metal edge is cut */
    shape(g, at, 3, 3, 1434, 994, 50);
    g.lineWidth = 0.35;
    g.strokeStyle = dark ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.75)';
    g.stroke();
    /* hinge, and a groove in the front edge for opening the lid */
    plate(150, 0, 1140, 26, 10, '#0b0b0d');
    plate(590, 982, 260, 18, 9, 'rgba(0,0,0,.35)');
    /* speaker holes on both sides of the keyboard */
    g.fillStyle = dark ? 'rgba(0,0,0,.7)' : 'rgba(20,20,24,.62)';
    [58, 1302].forEach((x0) => {
      for (let j = 0; j < 27; j++)
        for (let i = 0; i < 5; i++) {
          const s = at(x0 + i * 19 + (j % 2 ? 9 : 0), 72 + j * 19);
          g.beginPath();
          g.arc(s[0], s[1], 0.36, 0, 7);
          g.fill();
        }
    });
    /* charging ports and the headphone hole on the left side */
    const left = onEdge(g, at, 1440, 1000, [0, 5], [0, 0], [0, 1000]);
    if (left) {
      left.port(0.12, 0.19, 0.3);
      left.port(0.27, 0.32, 0.3);
      left.port(0.38, 0.43, 0.3);
      left.holes(0.52, 0.53, 2);
    }
    plate(165, 62, 1110, 510, 16, dark ? '#0c0c0d' : '#151516');
    const LETTERS = ['', '`1234567890-=', ' QWERTYUIOP[]', ' ASDFGHJKL;', ' ZXCVBNM,./'];
    /* six rows of keys; each number is how wide a key is */
    [
      [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
      [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75],
      [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
      [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1],
    ].forEach((row, j) => {
      const unit = 1094 / row.reduce((a, b) => a + b);
      let x = 173;
      row.forEach((k, n) => {
        const y = 70 + j * 83 + 4,
          wide = k * unit - 8;
        /* each key: a light top edge, then its face */
        plate(x + 4, y, wide, 75, 10, dark ? '#4a4b50' : '#5b5b60');
        plate(x + 4, y + 5, wide, 70, 10, dark ? '#1f2023' : '#2b2b2e');
        const sign = (LETTERS[j] || '')[n];
        if (sign && sign !== ' ') {
          /* lay the letter flat on the key by borrowing the key's own directions */
          const o = at(x + 4 + wide / 2, y + 40),
            r = at(x + 5 + wide / 2, y + 40),
            d = at(x + 4 + wide / 2, y + 41);
          g.save();
          g.transform(r[0] - o[0], r[1] - o[1], d[0] - o[0], d[1] - o[1], o[0], o[1]);
          g.font = '500 32px Outfit,Arial,sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillStyle = 'rgba(255,255,255,.72)';
          g.fillText(sign, 0, 0);
          g.restore();
        }
        x += k * unit;
      });
    });
    shape(g, at, 455, 615, 530, 345, 22);
    g.fillStyle = 'rgba(255,255,255,.1)';
    g.fill();
    g.lineWidth = 0.35;
    g.strokeStyle = dark ? 'rgba(0,0,0,.6)' : 'rgba(0,0,0,.28)';
    g.stroke();
  }
  function plate(g, d, img, behind) {
    const { w, h, r, rim, bezel, side, at: c } = d,
      at = project(w, h, c),
      steps = Math.ceil(Math.hypot(...side) * 3);
    if (behind) {
      g.save();
      g.globalCompositeOperation = 'source-atop';
      g.shadowColor = 'rgba(0,0,0,.85)';
      g.shadowBlur = 64;
      g.shadowOffsetX = -14;
      g.shadowOffsetY = 18;
      shape(g, at, 0, 0, w, h, r);
      g.fillStyle = '#000';
      g.fill();
      g.restore();
    }
    if (d.cover) cover(g);
    if (d.stand) stand(g);
    /* thickness: the same outline repeated from back to front */
    for (let i = steps; i > 0; i--) {
      const t = i / steps,
        base = d.dark ? 34 : d.light ? 150 : 92,
        v = Math.round(t > 0.9 ? base / 2 : base + (d.dark ? 30 : 70) * Math.sin(t * Math.PI));
      shape(g, at, 0, 0, w, h, r, side[0] * t, side[1] * t);
      g.fillStyle = metal(g, c, v);
      g.fill();
    }
    if (d.phone) phoneSides(g, at, d);
    else {
      /* power button and two ports on the right side of a screen, when that side shows */
      const right = onEdge(g, at, w, h, side, [w, 0], [w, h]);
      if (right && d.cover) {
        /* tablet: speaker holes, charging port, speaker holes */
        right.holes(0.13, 0.32, 9);
        right.port(0.46, 0.53);
        right.holes(0.67, 0.86, 9);
      } else if (right) {
        right.button(0.14, 0.19);
        right.port(0.5, 0.54);
        right.port(0.58, 0.62);
      }
    }
    /* metal rim, black border, then the screen */
    shape(g, at, 0, 0, w, h, r);
    g.fillStyle = metal(g, c, d.dark ? 92 : 172);
    g.fill();
    g.lineWidth = 0.3;
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.stroke();
    shape(g, at, rim, rim, w - rim * 2, h - rim * 2, r - rim);
    g.fillStyle = '#050505';
    g.fill();
    const [t, e, b, l] = bezel.map((n) => n + rim),
      box = [l, t, w - l - e, h - t - b];
    g.save();
    shape(g, at, ...box, Math.max(8, r - l));
    g.clip();
    g.fillStyle = '#111114';
    g.fill();
    if (img) picture(g, img, at, ...box);
    glare(g, at, ...box);
    g.restore();
    if (d.phone) {
      shape(g, at, w / 2 - 58, 36, 116, 34, 17);
      g.fillStyle = '#000';
      g.fill();
      lens(g, at, w / 2 + 40, 53, 11);
      /* the speaker you listen to on a call */
      shape(g, at, w / 2 - 34, 9, 68, 6, 3);
      g.fillStyle = '#26262a';
      g.fill();
    }
    /* camera notch hanging from the top border */
    if (d.notch) {
      shape(g, at, w / 2 - 98, rim + 4, 196, 54, 12);
      g.fillStyle = '#050505';
      g.fill();
    }
    if (!d.phone) lens(g, at, w / 2, d.notch ? 34 : rim + bezel[0] / 2, d.notch ? 11 : 8);
    if (d.deck) deck(g, d.deck, d.dark);
  }
  const load = (src) =>
    new Promise((ok) => {
      if (!src) return ok(null);
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => ok(null);
      im.src = src;
    });
  /* touch screens have no hover, so a row gets its colour when it reaches the middle of the screen */
  const middle = new IntersectionObserver(
    (list) => list.forEach((e) => e.target.classList.toggle('incolor', e.isIntersecting)),
    { rootMargin: '-35% 0px -35% 0px' },
  );
  function devices(p, src) {
    const { device, shots } = of(p),
      kind = SCENES[device] ? device : 'laptop-phone',
      box = mk('div', 'pdev d-' + kind),
      art = mk('canvas'),
      dots = mk('canvas', 'pdots'),
      g = art.getContext('2d'),
      o = dots.getContext('2d');
    box.setAttribute('aria-hidden', 'true');
    [art, dots].forEach((c) => {
      c.width = VIEW[0] * Q;
      c.height = VIEW[1] * Q;
    });
    box.append(art, dots);
    Promise.all([load(shots[0] || src), load(shots[1] || src)]).then(([wide, tall]) => {
      const [mx, my, zoom] = SHIFT[kind] || [0, 0, 1];
      g.setTransform(Q * zoom, 0, 0, Q * zoom, mx * Q, my * Q);
      g.imageSmoothingQuality = 'high';
      SCENES[kind].forEach((d, i) => plate(g, d, d.phone ? tall : wide, i > 0));
      /* the bottom melts into the page */
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = fade(
        g,
        0,
        art.height * (kind === 'desktop-phone' ? 0.8 : 0.6),
        0,
        art.height,
        '#000',
        'rgba(0,0,0,.45)',
        'transparent',
      );
      g.fillRect(0, 0, art.width, art.height);
      /* halftone: a fine checkerboard, kept only where the devices are */
      const tile = mk('canvas'),
        t = tile.getContext('2d');
      tile.width = tile.height = 10;
      t.fillRect(0, 0, 5, 5);
      t.fillRect(5, 5, 5, 5);
      o.fillStyle = o.createPattern(tile, 'repeat');
      o.fillRect(0, 0, dots.width, dots.height);
      o.globalCompositeOperation = 'destination-in';
      o.drawImage(art, 0, 0);
    });
    if (matchMedia('(hover: none)').matches) middle.observe(box);
    return box;
  }

  window.PJLOOK = { DEVICES, MARKS, of, icon, badge, devices };

  document.head.append(
    Object.assign(mk('style'), {
      textContent: `
#projects .prow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.95fr);grid-template-areas:'head dev' 'main dev';grid-template-rows:auto 1fr;column-gap:32px;row-gap:18px;align-items:start;padding:40px 12px;margin:0 -12px;border-radius:0}
#projects .prow:hover{background:linear-gradient(100deg,rgba(0,89,255,.09),transparent 70%)}
#projects .phead{grid-area:head;display:flex;align-items:center;flex-wrap:wrap;gap:18px}
#projects .phead .pthumb{width:62px;height:62px;border:0;border-radius:0;background:none;transition:transform .35s}
.phonor svg{filter:grayscale(1);transition:filter .45s}
#projects .prow:hover .phead .pthumb{transform:rotate(-7deg) scale(1.08)}
.prow:hover .phonor svg,.prow:has(.pdev.incolor) .phonor svg{filter:none}
.phonor{display:flex;align-items:center;gap:6px;text-align:center;color:#fffffc}
.phonor svg{width:22px;height:42px;flex:none;overflow:visible;color:#7aa8ff}
.phonor svg:last-child{transform:scaleX(-1)}
.phonor b,.phonor i{display:block;font-style:normal;line-height:1.35}
.phonor b{font-size:.84rem;font-weight:500}
.phonor i{font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
#projects .pmain{grid-area:main}
#projects .pmain>b{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:1.75rem;font-weight:600;letter-spacing:-.03em}
#projects .pmain b .pstatus{margin:0}
#projects .pmain b span{margin:0;font-size:.72rem;line-height:1.3}
#projects .ptag{display:inline-block;padding:4px 11px;border:1px solid var(--line);border-radius:99px;font:500 .68rem/1.2 Outfit,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
#projects .pmain>span{font-size:1rem;line-height:1.6;margin-top:10px;max-width:46ch}
#projects .ptech{display:block;margin-top:14px;font-size:.84rem;letter-spacing:.02em;color:var(--mute)}
#projects .pvisit{display:inline-block;margin-top:18px;font-size:.78rem;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--ink);text-decoration:none}
#projects .pvisit:hover{color:#5b8cff}
#projects .pjquick{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px}
.pjquick select{padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:#0e0f14;color:#fffffc;font:inherit;font-size:.85rem}

.pdev{grid-area:dev;position:relative;align-self:end;justify-self:end;width:100%;max-width:380px;aspect-ratio:260/255;margin-bottom:-40px;pointer-events:none}
.pdev canvas{position:absolute;inset:0;width:100%;height:100%;filter:grayscale(1);transition:filter .45s,opacity .45s}
.pdev .pdots{opacity:.34}
.prow:hover .pdev canvas,.pdev.incolor canvas{filter:none}
.prow:hover .pdev .pdots,.pdev.incolor .pdots{opacity:0}
@media (max-width:640px){#projects .prow{grid-template-columns:minmax(0,1fr);grid-template-areas:'dev' 'head' 'main';grid-template-rows:auto;padding:30px 12px}#projects .phead .pthumb{width:52px;height:52px}.pdev{margin:0 auto;max-width:330px}}`,
    }),
  );
})();
