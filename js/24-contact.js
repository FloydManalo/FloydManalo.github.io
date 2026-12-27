/* Contact: cards with pixel icons and dithered banners that move on hover. */
(async () => {
  const sec = document.getElementById('contact');
  if (!sec) return;
  const mk = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    S = SITE.socials || {};
  const CARDS = [
    [
      'facebook',
      'Facebook',
      'Got an idea? Let\u2019s talk',
      'For messages and updates.',
      S.facebook,
    ],
    [
      'email',
      'Email',
      SITE.email,
      'Best for opportunities and collaborations.',
      'mailto:' + SITE.email,
    ],
    ['linkedin', 'LinkedIn', 'Connect with me', 'Internships, work and networking.', S.linkedin],
    [
      'discord',
      'Discord',
      /^https/.test(S.discord || '') ? 'Chat with me' : S.discord || '',
      'For study groups and communities.',
      S.discord,
    ],
    ['github', 'GitHub', SITE.github, 'Code and projects.', 'https://github.com/' + SITE.github],
    ['orcid', 'ORCID', 'Research profile', 'Publications and research work.', S.orcid],
  ];
  /* official marks from Simple Icons, each in its platform colour */
  const ICON = {
    github:
      'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
    facebook:
      'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
    email:
      'M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z',
    linkedin:
      'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
    discord:
      'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z',
    orcid:
      'M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z',
  };
  const BRAND = Object.fromEntries(
    ['facebook', 'email', 'linkedin', 'discord', 'github', 'orcid'].map((k) => [k, '#0059ff']),
  );
  const icon = (k) => {
    const ns = 'http://www.w3.org/2000/svg',
      s = document.createElementNS(ns, 'svg'),
      p = document.createElementNS(ns, 'path');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'kicon k-' + k);
    s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', ICON[k]);
    p.setAttribute('fill', 'currentColor');
    s.append(p);
    return s;
  };
  /* each banner is a brightness field (x, y, width, height, time) drawn with ordered dithering */
  const FIELD = {
    github: (x, y, w, h, t) => 0.5 + 0.5 * Math.sin(x / 9) * Math.cos(y / 9 - t * 3),
    facebook: (x, y, w, h, t) =>
      0.55 + 0.45 * Math.sin(Math.hypot(x - w * 0.72, y - h / 2) / 11 - t * 3),
    email: (x, y, w, h, t) => 0.5 + 0.5 * Math.sin(y / 5) * Math.sin((x + y * 0.3) / 26 - t * 3),
    linkedin: (x, y, w, h, t) =>
      0.5 + 0.5 * Math.sin(Math.hypot(x - w * 0.3, y - h / 2) / 7 - t * 4),
    discord: (x, y, w, h, t) =>
      1.25 -
      Math.hypot(
        x - w * (0.72 + 0.06 * Math.cos(t * 1.7)),
        y - h * (0.5 + 0.18 * Math.sin(t * 2.3)),
      ) /
        (h * 0.85),
    orcid: (x, y, w, h, t) => 0.5 + 0.5 * Math.sin((x - y * 1.6) / 17 - t * 3),
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
    arts = [];
  function paint(a) {
    const { cv, k } = a,
      w = cv.clientWidth,
      h = cv.clientHeight;
    if (!w) return;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    const c = cv.getContext('2d');
    c.clearRect(0, 0, w, h);
    c.fillStyle = getComputedStyle(cv).color;
    for (let y = 0, j = 0; y < h; y += 3, j++)
      for (let x = 0, i = 0; x < w; x += 3, i++) {
        const fade = Math.max(0, Math.min(1, (x / w - 0.24) * 2.4));
        if (FIELD[k](x, y, w, h, a.t) * fade > (BAYER[(j % 4) * 4 + (i % 4)] + 0.5) / 16)
          c.fillRect(x, y, 2, 2);
      }
  }
  /* speed eases in on hover and glides to a stop on leave */
  function run(a) {
    if (a.raf || calm) return;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      a.speed += ((a.on ? 1 : 0) - a.speed) * Math.min(1, dt * 4);
      a.t += dt * a.speed;
      paint(a);
      a.raf = a.on || a.speed > 0.01 ? requestAnimationFrame(step) : 0;
    };
    a.raf = requestAnimationFrame(step);
  }
  const look = mk('style');
  look.textContent =
    '#contact .kicon{color:#FFFFFC}#contact .kcard.on{border-color:transparent;background:linear-gradient(var(--bg),var(--bg)) padding-box,linear-gradient(135deg,#FFFFFC,#0059ff 65%) border-box;box-shadow:0 0 22px #0059ff40}';
  document.head.append(look);
  const grid = mk('div', 'kgrid');
  sec.querySelectorAll(':scope>p').forEach((p) => p.remove());
  const intro = mk('p', 'kintro', 'Open to questions, collaborations and opportunities.');
  sec.append(intro, grid);
  let data = {},
    db = null,
    owner = false;
  /* a short message at the bottom of the screen */
  let bye;
  function tell(text) {
    document.getElementById('toast')?.remove();
    const t = mk('div', null, text);
    t.id = 'toast';
    t.setAttribute('role', 'status');
    document.body.append(t);
    clearTimeout(bye);
    bye = setTimeout(() => t.remove(), 3500);
  }
  const editing = () => owner && document.body.classList.contains('editing');
  function edit(k, name, cur) {
    const ov = mk('div', 'ov'),
      box = mk('div', 'obox'),
      v = {},
      st = mk('small');
    ov.append(box);
    ov.onclick = (e) => {
      if (e.target === ov) ov.remove();
    };
    box.append(mk('h2', null, 'Edit ' + name));
    [
      ['url', k === 'discord' ? 'Invite link or username' : 'Link (https://...)'],
      ['line', 'Short line'],
      ['text', 'Description'],
    ].forEach(([f, l]) => {
      if (k === 'email' && f === 'url') return;
      const lab = mk('label', null, l),
        i = mk('input');
      i.value = cur[f] || '';
      v[f] = i;
      lab.append(i);
      box.append(lab);
    });
    const save = mk('button', 'yes', 'Save');
    save.onclick = async () => {
      const o = {};
      for (const f in v) o[f] = v[f].value.trim();
      if (o.url && k !== 'discord' && !/^https:\/\//i.test(o.url)) {
        st.textContent = 'Links must start with https://';
        return;
      }
      data = { ...data, [k]: o };
      try {
        await db.doc('site/contact').set(data);
        ov.remove();
        render();
      } catch (e) {
        st.textContent = 'Could not save.';
      }
    };
    box.append(save, st);
    document.body.append(ov);
  }
  function render() {
    arts.forEach((a) => cancelAnimationFrame(a.raf));
    arts.length = 0;
    grid.replaceChildren(
      ...CARDS.map(([k, name, line, text, url]) => {
        const cur = { url, line, text, ...data[k] };
        if (k === 'email') cur.url = url;
        const web = /^https:\/\//i.test(cur.url || ''),
          mail = k === 'email',
          el = mk(web || mail ? 'a' : 'button', 'kcard');
        el.style.setProperty('--c', BRAND[k]);
        /* phones and tablets show only the logo, so screen readers get the name from here */
        el.setAttribute('aria-label', name + ': ' + (cur.url ? cur.line : 'Link coming soon'));
        if (el.tagName === 'A') {
          el.href = cur.url;
          if (web) {
            el.target = '_blank';
            el.rel = 'noopener';
          }
        } else el.type = 'button';
        const art = mk('div', 'kart'),
          cv = mk('canvas'),
          a = { cv, k, t: 0, speed: 0, on: false, raf: 0 };
        art.append(cv, icon(k));
        const body = mk('div', 'kbody'),
          note = mk('p', null, cur.text);
        body.append(
          mk('b', null, name),
          mk('span', null, cur.url ? cur.line : 'Link coming soon'),
          note,
        );
        if (mail) {
          const s = body.children[1],
            at = s.textContent.indexOf('@') + 1;
          if (at) s.replaceChildren(s.textContent.slice(0, at), mk('wbr'), s.textContent.slice(at));
        } /* a long address may break only after the @ */
        el.append(art, body);
        arts.push(a);
        const hover = (on) => {
          a.on = on;
          el.classList.toggle('on', on);
          if (on) run(a);
        };
        el.onpointerenter = el.onfocus = () => hover(true);
        el.onpointerleave = el.onblur = () => hover(false);
        el.onclick = async (e) => {
          if (editing()) {
            e.preventDefault();
            edit(k, name, cur);
          } else if (k === 'discord' && cur.url && !web) {
            try {
              await navigator.clipboard.writeText(cur.url);
              note.textContent = 'Username copied: ' + cur.url;
            } catch (x) {
              note.textContent = 'Username: ' + cur.url;
            }
            if (!note.offsetWidth) tell(note.textContent); /* the card text is hidden here */
          }
        };
        new ResizeObserver(() => paint(a)).observe(cv);
        return el;
      }),
    );
  }
  const redraw = () => setTimeout(() => arts.forEach(paint), 60);
  new MutationObserver(redraw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', redraw);
  render();
  addEventListener('sitechange', () => {
    CARDS.forEach((c) => {
      if (c[0] === 'email') {
        c[2] = SITE.email;
        c[4] = 'mailto:' + SITE.email;
      }
      if (c[0] === 'github') {
        c[2] = SITE.github;
        c[4] = 'https://github.com/' + SITE.github;
      }
    });
    render();
  });
  const form = mk('form', 'kform'),
    head = mk('div', 'khead'),
    fields = mk('div', 'kfields'),
    status = mk('p', 'kstatus');
  status.setAttribute('role', 'status');
  head.append(
    mk('small', null, 'INQUIRY'),
    mk('h3', null, 'Tell me what you need'),
    mk('p', null, 'Give me the basics and I\u2019ll reply with next steps.'),
  );
  const field = (tag, name, label, max, req, hint) => {
    const l = mk('label', name === 'details' ? 'wide' : null, label + (req ? ' *' : '')),
      i = mk(tag);
    i.name = name;
    i.required = req;
    if (max) {
      i.maxLength = max;
      i.placeholder = hint || '';
    }
    l.append(i);
    fields.append(l);
    return i;
  };
  field('input', 'name', 'Name', 100, true, 'Your name');
  field('input', 'email', 'Email', 150, true, 'you@company.com').type = 'email';
  const topic = field('select', 'topic', 'What can I help with?', 0, true);
  [
    'Select one',
    'Web & App Prototypes',
    'GIS & Spatial Data',
    'Research & Tech Collabs',
    'Talks & Peer Workshops',
    'Other',
  ].forEach((t, n) => {
    const o = mk('option', null, t);
    o.value = n ? t : '';
    topic.append(o);
  });
  field('input', 'timeline', 'Ideal timeline', 80, false, 'e.g. Next month, flexible');
  field(
    'textarea',
    'details',
    'Details',
    1500,
    true,
    'What do you need, who is it for, and what would a good result look like?',
  ).rows = 6;
  const trap = mk('input', 'ktrap');
  trap.name = 'website';
  trap.tabIndex = -1;
  trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true');
  const foot = mk('div', 'kfoot'),
    pref = mk('span', null, 'Prefer email? '),
    link = mk('a', null, SITE.email),
    send = mk('button', 'ksend', 'Send inquiry \u2192');
  link.href = 'mailto:' + SITE.email;
  pref.append(link);
  send.type = 'submit';
  foot.append(pref, send);
  form.append(head, fields, trap, foot, status);
  sec.append(form);
  const fallback = {
    toString: () => 'Sorry, that didn\u2019t go through. Please email me at ' + SITE.email + '.',
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    const d = {};
    ['name', 'email', 'topic', 'timeline', 'details', 'website'].forEach(
      (k) => (d[k] = form.elements[k].value.trim()),
    );
    if (!d.name || !d.email || !d.topic || !d.details) {
      status.textContent = 'Please fill in the fields marked *.';
      return;
    }
    if (!SITE.inquiryApi) {
      status.textContent = fallback;
      return;
    }
    send.disabled = true;
    send.textContent = 'Sending\u2026';
    status.textContent = '';
    try {
      const r = await fetch(SITE.inquiryApi, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(d),
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok) throw 0;
      let out = {};
      try {
        out = JSON.parse(await r.text());
      } catch (x) {
        throw 0;
      }
      if (
        out.ok === false ||
        out.success === false ||
        out.error ||
        out.result === 'error' ||
        out.status === 'error'
      )
        throw 0;
      form.reset();
      status.textContent = 'Thanks! Your inquiry was sent.';
    } catch (x) {
      status.textContent = fallback;
    }
    send.disabled = false;
    send.textContent = 'Send inquiry \u2192';
  };
  try {
    db = window.claude && (await claude.use('db'));
    const u = window.claude && (await claude.use('user'));
    owner = !!(u && (await u.isOwner()));
  } catch (e) {}
  if (db)
    db.doc('site/contact').onSnapshot(
      (s) => {
        if (s.exists) {
          data = s.data();
          render();
        }
      },
      () => {},
    );
})();
