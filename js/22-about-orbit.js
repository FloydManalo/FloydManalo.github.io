/* About: photo cards orbit the intro. Back = small, faded, blurred; front = large and sharp. */
(function () {
  const sec = document.getElementById('about');
  if (!sec) return;
  const mid = sec.querySelector('.acenter'),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    N = 15;
  const RATIO = [
    '3/2',
    '3/2',
    '3/4',
    '3/2',
    '3/2',
    '2/3',
    '3/2',
    '3/2',
    '2/3',
    '3/2',
    '3/2',
    '3/4',
    '3/2',
    '3/2',
    '2/3',
  ];
  const cards = RATIO.map((r, i) => {
    const f = document.createElement('figure'),
      name = 'about-' + (i + 1) + '.jpg';
    f.className = 'ac';
    f.dataset.label = name;
    f.style.cssText =
      'width:216px;aspect-ratio:' + r + ';background:hsl(219,100%,' + (30 + ((i * 7) % 35)) + '%)';
    const im = document.createElement('img');
    im.alt = '';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.onerror = () => im.remove();
    im.src = 'assets/about/' + name;
    f.append(im);
    sec.append(f);
    return f;
  });
  let turn = -0.052,
    last = 0;
  function draw() {
    const W = sec.clientWidth;
    if (!W) return;
    const small = innerWidth <= 1024,
      phone = innerWidth <= 640,
      th = mid.offsetHeight,
      /* phones: the ring is wider than the screen, so the side photos run off both edges. That keeps it wide, not long */
      wide = Math.max(W * 0.575, 200),
      /* photo size. On phones, neighbours at the front just touch: 0.407 is the sideways step between two photos */
      k = phone ? (wide * 0.407) / 216 : Math.max(0.42, Math.min(1, W / 1270)),
      /* phones and tablets: the back photos pass behind the title, and the front photo stays below the button */
      back = mid.offsetTop + 34,
      front = mid.offsetTop + th + 178 * k + 14,
      ry = small ? (front - back) / 2 : Math.max(205 * k, th * 0.24 + 90 * k),
      cy = small ? (front + back) / 2 : mid.offsetTop + th * 0.76,
      rx = phone ? wide : small ? W / 2 - 58 * k : Math.min(545 * k, W / 2 - 85 * k),
      h = Math.round(cy + ry + 170 * k) + 'px';
    if (sec.style.height !== h) sec.style.height = h;
    cards.forEach((f, i) => {
      const a = turn + (i * 2 * Math.PI) / N,
        d = Math.cos(a);
      f.style.transform =
        'translate(' +
        (W / 2 + rx * Math.sin(a)) +
        'px,' +
        (cy + ry * d) +
        'px) translate(-50%,-50%) scale(' +
        k * (0.78 + 0.22 * d) +
        ')';
      const see =
        d < 0 ? Math.max(phone ? 0.32 : 0.22, 1 + d * (phone ? 1.1 : small ? 1.5 : 0.85)) : 1;
      f.style.opacity = see; /* black and white everywhere except at the front */
      const gray = Math.round(Math.max(0, Math.min(1, (0.978 - d) / 0.11)) * 20) / 20;
      f.style.filter =
        'grayscale(' +
        gray +
        ')' +
        (d < 0 && !small ? ' blur(' + Math.round(-d * 8) / 2 + 'px)' : '');
      f.style.zIndex = Math.round((d + 1) * (phone ? 24 : 50)); /* phones: always behind the text */
    });
  }
  function frame(t) {
    const dt = last ? Math.min(50, t - last) : 0;
    last = t;
    if (!sec.hidden && onScreen) {
      if (!document.body.classList.contains('editing'))
        if (drag === null) {
          turn += dt * (0.00014 + vel);
          vel *= Math.pow(0.94, dt / 16);
        }
      draw();
    }
    requestAnimationFrame(frame);
  }
  /* grab anywhere around the ring to spin it */
  let drag = null,
    at = 0,
    vel = 0,
    onScreen = true;
  new IntersectionObserver((es) => {
    onScreen = es[es.length - 1].isIntersecting;
  }).observe(sec);
  sec.addEventListener('pointerdown', (e) => {
    if (
      e.button ||
      e.target.closest('a,button,input,label,.apill,.aedit,[contenteditable="plaintext-only"]')
    )
      return;
    drag = e.clientX;
    at = performance.now();
    vel = 0;
    sec.setPointerCapture(e.pointerId);
    sec.classList.add('grabbing');
    e.preventDefault();
  });
  sec.addEventListener('pointermove', (e) => {
    if (drag === null) return;
    const now = performance.now(),
      da = (e.clientX - drag) / Math.max(200, sec.clientWidth * 0.4);
    turn += da;
    vel = Math.max(-0.004, Math.min(0.004, da / Math.max(8, now - at)));
    drag = e.clientX;
    at = now;
    draw();
  });
  const drop = () => {
    if (drag === null) return;
    if (performance.now() - at > 80) vel = 0;
    drag = null;
    sec.classList.remove('grabbing');
  };
  sec.addEventListener('pointerup', drop);
  sec.addEventListener('pointercancel', drop);
  sec.addEventListener('lostpointercapture', drop);
  new ResizeObserver(draw).observe(sec);
  if (!calm) requestAnimationFrame(frame);
})();

/* brighter pills so the names stand out */
document.head.append(
  Object.assign(document.createElement('style'), {
    textContent:
      '#about .apill{background:#0d1b3d;border-color:#0059ff;color:#fffffc;box-shadow:0 0 14px #0059ff66}',
  }),
);

/* same type as the Home page: bold Outfit heading, mono label, 18px body */
document.head.append(
  Object.assign(document.createElement('style'), {
    textContent:
      'body #about h2{font-weight:700}body #about .acenter p{color:var(--ink);font-size:18px;font-weight:400;line-height:1.7}body .amore h3{font:700 24px/1.2 Outfit,system-ui,sans-serif;letter-spacing:-.01em}body .amore p,body .amore li{font-size:18px;font-weight:400;line-height:1.6;color:var(--ink)}body .amore>div:first-child>p:nth-of-type(2){font:15px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}body .amore .atabs button,body .amore .achips button,body .amore .aask input,body .amore .acard,body .amore .aans{font-family:Outfit,system-ui,sans-serif}body .amore .atabs button{font-size:16px}body .amore .alist{height:230px}body .amore .acard b{font-size:17px;font-weight:700;letter-spacing:-.01em}body .amore .acard small{font:12px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}body .amore .acard p{font-size:16px;font-weight:400;line-height:1.5;color:var(--ink)}body .amore .aask input{font-size:18px}body .amore .achips button{font-size:16px}body .amore .aans{font-size:18px;line-height:1.6}@media(max-width:640px){body .amore h3{font-size:22px}body .amore .acard p,body .amore .achips button{font-size:14px}body .amore .aask input,body .amore .aans{font-size:16px}body #about .acenter p,body .amore p,body .amore li{font-size:16px}}',
  }),
);

/* About: owner editing through "Edit site". Wrap a name in **stars** to make it a pill. */
(async () => {
  const sec = document.getElementById('about');
  if (!sec) return;
  const h = sec.querySelector('h2'),
    p = sec.querySelector('.acenter p'),
    b = sec.querySelector('.acta');
  const safe = (u) => /^(\/_blob\/[0-9a-f]{32}$|https:\/\/|assets\/[\w.\/-]+$)/.test(u || '');
  let data = {
      h: 'Beyond\ncode',
      p: 'Mostly into **music**, then **painting** and **Stardew Valley**. Also into cybersecurity with **CyberPH**, and satellite data with **PhilSA SBIC**.',
      b: 'Get in touch',
    },
    db = null,
    assets = null,
    owner = false,
    slot = 1,
    was = false;
  const editing = () => owner && document.body.classList.contains('editing');
  const span = (c, t) => {
    const e = document.createElement(c ? 'span' : 'em');
    if (c) e.className = c;
    e.textContent = t;
    return e;
  };
  const row = document.createElement('div'),
    pick = document.createElement('input'),
    note = document.createElement('small');
  row.className = 'aedit';
  pick.type = 'file';
  pick.accept = 'image/*';
  for (let i = 1; i <= 15; i++) {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = 'Photo ' + i;
    x.onclick = () => {
      slot = i;
      pick.click();
    };
    row.append(x);
  }
  row.append(note);
  sec.append(row);
  function render() {
    const on = editing();
    row.hidden = !on;
    [h, p, b].forEach((e) => (e.contentEditable = on ? 'plaintext-only' : 'false'));
    if (on) {
      h.textContent = data.h;
      p.textContent = data.p;
    } else {
      const m = data.h.trim().match(/^([\s\S]*?)(\S+)$/);
      h.replaceChildren(...(m ? [m[1], span('', m[2])] : [data.h]));
      p.replaceChildren(...data.p.split('**').map((t, i) => (i % 2 ? span('apill', t) : t)));
    }
    b.textContent = data.b;
    sec.querySelectorAll('.ac').forEach((f, i) => {
      const u = data['img' + (i + 1)];
      if (!safe(u)) return;
      let im = f.querySelector('img');
      if (!im) {
        im = document.createElement('img');
        im.alt = '';
        f.append(im);
      }
      if (im.getAttribute('src') !== u) im.src = u;
    });
  }
  const save = (o) => {
    data = { ...data, ...o };
    return db
      .doc('site/about')
      .set(data)
      .then(
        () => {
          note.textContent = 'Saved.';
        },
        () => {
          note.textContent = 'Could not save.';
        },
      );
  };
  [
    [h, 'h'],
    [p, 'p'],
    [b, 'b'],
  ].forEach(([e, k]) =>
    e.addEventListener('blur', () => {
      const v = e.innerText.trim();
      if (editing() && v && v !== data[k]) save({ [k]: v });
    }),
  );
  b.addEventListener('click', (e) => {
    if (editing()) e.preventDefault();
  });
  pick.onchange = async () => {
    const f = pick.files[0];
    pick.value = '';
    if (!f || !assets) return;
    note.textContent = 'Uploading\u2026';
    try {
      const bmp = await createImageBitmap(f),
        s = Math.min(1, 900 / Math.max(bmp.width, bmp.height)),
        c = document.createElement('canvas');
      c.width = Math.round(bmp.width * s);
      c.height = Math.round(bmp.height * s);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86)),
        res = await assets.upload(new File([blob], 'about.jpg', { type: 'image/jpeg' }));
      await save({ ['img' + slot]: res.url });
      render();
    } catch (e) {
      note.textContent = 'Could not upload.';
    }
  };
  render();
  try {
    db = window.claude && (await claude.use('db'));
    assets = window.claude && (await claude.use('assets'));
    const u = window.claude && (await claude.use('user'));
    owner = !!(u && (await u.isOwner()));
  } catch (e) {}
  if (!db) return;
  render();
  db.doc('site/about').onSnapshot(
    (s) => {
      if (s.exists) data = { ...data, ...s.data() };
      if (!sec.contains(document.activeElement)) render();
    },
    () => {},
  );
  new MutationObserver(() => {
    if (editing() !== was) {
      was = editing();
      render();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
