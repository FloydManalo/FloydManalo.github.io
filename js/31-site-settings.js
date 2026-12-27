/* Owner tools for "Edit site".
   1. Extra page text you can click and type in (page intros, buttons, footer, your big name).
   2. A "Site settings" panel for your photo, resume, contact details, tools, stack and robot tour.
   Everything is kept in one database record, site/extra, and wins over the text written in the code. */
(async () => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const mk = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  const safe = (u) =>
    /^(\/_blob\/[0-9a-f]{32}$|https:\/\/|assets\/[\w.\/-]+$)/.test(u || '') ? u : '';
  const editing = () => document.body.classList.contains('editing');

  /* ---------- 1. text edited in place: a short key, and where that text lives on the page ---------- */
  const TEXT = {
    heroName: '#home h1',
    btnWork: '#home .glinks a:nth-child(1)',
    btnGithub: '#home .glinks a:nth-child(2)',
    btnResume: '#home .glinks a:nth-child(3)',
    blogIntro: '#blog .bsub',
    projectsIntro: '#projects .psub',
    certsIntro: '#certifications .csub',
    experienceIntro: '#experience .xintro',
    mapNote: '#experience .wcap',
    contactIntro: '#contact .kintro',
    formLabel: '#contact .khead small',
    formTitle: '#contact .khead h3',
    formIntro: '#contact .khead p',
    footTitle: '.moonfoot h3',
    footButton1: '.moonfoot .m1',
    footButton2: '.moonfoot div a:not(.m1)',
    footNote: '.moonfoot small',
  };
  let data = {},
    db = null,
    assets = null,
    owner = false;
  const original = {};
  const put = (k, el, t) => {
    if (k === 'heroName') {
      if (window.setHeroName && el.getAttribute('aria-label') !== t) setHeroName(t);
    } else if (el.textContent !== t) el.textContent = t;
  };
  const read = (k, el) =>
    (
      (k === 'heroName' && document.activeElement !== el && el.getAttribute('aria-label')) ||
      el.textContent
    )
      .replace(/\s+/g, ' ')
      .trim();
  function applyText() {
    const on = owner && editing();
    for (const k in TEXT)
      all(TEXT[k]).forEach((el) => {
        if (document.activeElement === el) return;
        if (original[k] == null) original[k] = read(k, el);
        put(k, el, (data.text || {})[k] || original[k]);
        if (on !== el.hasAttribute('data-edit')) {
          el.toggleAttribute('data-edit', on);
          el.dataset.x = k;
          if (on) el.contentEditable = 'plaintext-only';
          else el.removeAttribute('contenteditable');
        }
      });
  }
  const save = (o) => {
    data = { ...data, ...o };
    return db.doc('site/extra').set(JSON.parse(JSON.stringify(data)));
  };
  /* save when you click away; clearing the text brings the original back */
  document.addEventListener('focusout', (e) => {
    const el = e.target.closest?.('[data-x]');
    if (!el || !owner || !editing()) return;
    const k = el.dataset.x,
      t = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 300),
      text = { ...(data.text || {}) };
    if (!t || t === original[k]) delete text[k];
    else text[k] = t;
    if (k === 'heroName') el.removeAttribute('aria-label');
    const changed = JSON.stringify(text) !== JSON.stringify(data.text || {});
    data = { ...data, text };
    setTimeout(applyText, 0);
    if (changed)
      save({ text }).then(
        () => say('Saved'),
        () => say('Could not save. Please try again.'),
      );
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.closest?.('[data-x]') && editing()) {
      e.preventDefault();
      e.target.blur();
    }
  });
  /* while editing, a click on a button's text should let you type, not follow the link */
  document.addEventListener(
    'click',
    (e) => {
      if (owner && editing() && e.target.closest('a[data-x]')) e.preventDefault();
    },
    true,
  );

  /* ---------- 2. applying the settings ---------- */
  const DEF = {
    photo: SITE.adminPhoto,
    email: SITE.email,
    github: SITE.github,
    stack: [...SITE.stack],
    name: SITE.name,
  };
  const strips = () => all('.stacks .track ul'),
    nameOf = (li) =>
      [...li.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent)
        .join('')
        .trim();
  const KNOWN = {};
  let DEFTOOLS = [];
  {
    const ul = strips()[0];
    if (ul)
      DEFTOOLS = [...ul.children].map((li) => {
        const n = nameOf(li) || li.textContent.trim();
        KNOWN[n.toLowerCase()] = li.cloneNode(true);
        return n;
      });
  }
  const toolList = () => data.tools || DEFTOOLS.map((name) => ({ name }));
  function toolItem(t) {
    const known = KNOWN[String(t.name).toLowerCase()];
    if (known && !safe(t.icon)) return known.cloneNode(true);
    const li = mk('li');
    if (safe(t.icon)) {
      const im = mk('img');
      im.src = t.icon;
      im.alt = '';
      im.className = 'ticon';
      li.append(im);
    } else li.append(mk('span', 'tletter', ([...String(t.name)][0] || '?').toUpperCase()));
    li.append(t.name);
    return li;
  }
  let toolsShown = '',
    stackShown = '';
  function applySettings() {
    const photo = safe(data.photo) || DEF.photo;
    if (photo !== SITE.adminPhoto) {
      const old = SITE.adminPhoto;
      SITE.adminPhoto = photo;
      all('img').forEach((i) => {
        if (i.getAttribute('src') === old) i.src = photo;
      });
    }
    SITE.resume = safe(data.resume);
    const cv = $('#home .glinks a[download]');
    if (cv) {
      if (cv.dataset.file == null) cv.dataset.file = cv.getAttribute('href');
      cv.href = SITE.resume || cv.dataset.file;
    }
    const oldMail = SITE.email,
      oldGit = SITE.github;
    SITE.email = data.email || DEF.email;
    SITE.github = data.github || DEF.github;
    if (oldMail !== SITE.email || oldGit !== SITE.github) {
      dispatchEvent(new Event('sitechange'));
      all('a[href^="mailto:"]').forEach((a) => {
        a.href = 'mailto:' + SITE.email;
        if (a.textContent.trim() === oldMail) a.textContent = SITE.email;
      });
      all('a[href*="github.com/"]').forEach((a) => {
        const [b, q] = a.href.split('?');
        if (b.replace(/\/$/, '') === 'https://github.com/' + oldGit)
          a.href = 'https://github.com/' + SITE.github + (q ? '?' + q : '');
      });
    }
    SITE.name = SITE.adminName = (data.text || {}).heroName || DEF.name;
    document.title = SITE.name;
    SITE.stack = data.stack?.length ? data.stack : [...DEF.stack];
    const s = JSON.stringify(SITE.stack);
    if (s !== stackShown) {
      const c = $('#organizations .chips');
      if (c && (stackShown || data.stack))
        c.replaceChildren(...SITE.stack.map((x) => mk('span', null, x)));
      stackShown = s;
    }
    const t = JSON.stringify(data.tools || 0);
    if (t !== toolsShown && (toolsShown || data.tools)) {
      strips().forEach((ul) => ul.replaceChildren(...toolList().map(toolItem)));
    }
    toolsShown = t;
    (window.TOUR || []).forEach((st, i) => {
      if (st.first === undefined) st.first = st[1];
      st[1] = (data.tour || [])[i] || st.first;
    });
    applyText();
  }

  /* ---------- 3. the panel and the edit bar ---------- */
  const css = mk('style');
  css.textContent = `
.track .ticon{width:24px;height:24px;object-fit:contain;filter:grayscale(1) brightness(1.6)}.track .tletter{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#fffffc;color:#000;font:700 13px Outfit,system-ui,sans-serif}
#ebar{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));translate:-50% 0;z-index:8;display:none;align-items:center;gap:8px;max-width:calc(100vw - 24px);padding:6px 6px 6px 16px;border:1px solid #0059ff;border-radius:99px;background:#0b0c10;color:#fffffc;box-shadow:0 0 22px #0059ff55;font:14px Outfit,system-ui,sans-serif}
body.editing #ebar{display:flex}#ebar span{color:#aeb8cf}#ebar button{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:99px;font:500 14px Outfit,system-ui,sans-serif;white-space:nowrap}#ebar .yes{background:#fffffc;color:#000}
@media(max-width:640px){#ebar span{display:none}#ebar{padding:6px}}
body.editing #projects .prow.mine,body.editing #certifications .cc.mine[data-pos="0"],body.editing #contact .kcard,body.editing #experience .xrow,body.editing #blog .post,body.editing #recommendations .rec.dyn{outline:1px dashed #0059ff;outline-offset:3px;cursor:pointer}
body.editing .snip.extra .sh h2:not([contenteditable]){outline:none}
.sset{gap:12px!important}.sset details{border:1px solid var(--line);border-radius:14px;padding:0 14px}.sset summary{min-height:48px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:500;list-style:none}.sset summary::-webkit-details-marker{display:none}.sset summary::after{content:'+';font-size:20px;color:var(--mute)}.sset details[open] summary::after{content:'\\2212'}
.sset .in{display:flex;flex-direction:column;gap:10px;padding-bottom:14px}.sset .hint{font-size:13px;line-height:1.5;color:var(--mute);margin:0}
.sset .pp{width:88px;height:88px;border-radius:50%;object-fit:cover}.sset .line{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sset .trow{display:flex;gap:6px;align-items:center}.sset .trow input[type=text]{flex:1;min-width:0}
.sset .trow button,.sset .trow label{flex:none;display:inline-flex!important;flex-direction:row!important;align-items:center;justify-content:center;min-width:40px;min-height:40px;padding:0 8px;border:1px solid var(--line);border-radius:10px;font-size:13px;cursor:pointer;color:var(--ink)}.sset input[type=file]{position:absolute;opacity:0;width:1px;height:1px;padding:0}
.sset .file{display:inline-flex!important;flex-direction:row!important;align-items:center;min-height:42px;padding:0 16px;border:1px solid var(--line);border-radius:99px;cursor:pointer;color:var(--ink)!important;font-size:14px!important}.sset .file:focus-within,.sset .trow label:focus-within{outline:2px solid #7aa8ff}
.sset textarea,.sset input{font-size:16px}.sset .foot{position:sticky;bottom:-22px;margin:0 -22px -22px;padding:14px 22px;background:var(--bg);border-top:1px solid var(--line);display:flex;gap:10px;align-items:center}@media(max-width:640px){.sset .foot{bottom:-16px;margin:0 -16px -16px;padding:12px 16px}}`;
  document.head.append(css);
  let tip, tipOff;
  function say(t) {
    tip?.remove();
    tip = mk('div', null, t);
    tip.id = 'toast';
    tip.setAttribute('role', 'status');
    document.body.append(tip);
    clearTimeout(tipOff);
    tipOff = setTimeout(() => tip.remove(), 2600);
  }

  /* pictures are made smaller before uploading, so the site stays fast */
  async function picture(f, size, square, type) {
    const b = await createImageBitmap(f),
      side = Math.min(b.width, b.height),
      sw = square ? side : b.width,
      sh = square ? side : b.height,
      k = Math.min(1, size / Math.max(sw, sh)),
      c = mk('canvas');
    c.width = Math.round(sw * k);
    c.height = Math.round(sh * k);
    c.getContext('2d').drawImage(
      b,
      (b.width - sw) / 2,
      (b.height - sh) * 0.3,
      sw,
      sh,
      0,
      0,
      c.width,
      c.height,
    );
    const out = await new Promise((r) => c.toBlob(r, type || 'image/jpeg', 0.88));
    return (
      await assets.upload(
        new File([out], type ? 'icon.png' : 'photo.jpg', { type: type || 'image/jpeg' }),
      )
    ).url;
  }
  function filePick(text, accept, done) {
    const l = mk('label', 'file', text),
      i = mk('input');
    i.type = 'file';
    i.accept = accept;
    l.append(i);
    i.onchange = async () => {
      const f = i.files[0];
      i.value = '';
      if (!f) return;
      if (!assets) {
        say('Uploads are not available here.');
        return;
      }
      const old = l.firstChild.textContent;
      l.firstChild.textContent = 'Uploading\u2026';
      try {
        await done(f);
      } catch (e) {
        say(e.friendly || 'Could not upload that file.');
      }
      l.firstChild.textContent = old;
    };
    return l;
  }

  function openPanel() {
    const ov = mk('div', 'ov'),
      box = mk('div', 'obox sset');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Site settings');
    ov.append(box);
    const d = JSON.parse(JSON.stringify(data)),
      status = mk('small');
    let dirty = false;
    box.addEventListener('input', () => (dirty = true));
    const close = () => {
      if (dirty && !ov.dataset.sure) {
        ov.dataset.sure = 1;
        status.textContent = 'You have unsaved changes. Close again to discard them.';
        return;
      }
      ov.remove();
    };
    ov.onclick = (e) => {
      if (e.target === ov) close();
    };
    const part = (name, hint, open) => {
      const x = mk('details'),
        b = mk('div', 'in');
      x.open = !!open;
      x.append(mk('summary', null, name), b);
      if (hint) b.append(mk('p', 'hint', hint));
      box.append(x);
      return b;
    };
    const field = (to, label, val, area, ph) => {
      const l = mk('label', null, label),
        i = mk(area ? 'textarea' : 'input');
      if (area) i.rows = area;
      i.value = val || '';
      if (ph) i.placeholder = ph;
      l.append(i);
      to.append(l);
      return i;
    };
    box.append(
      mk('h2', null, 'Site settings'),
      mk(
        'p',
        'hint',
        'For anything not listed here, close this and click the dashed text or outlined cards on the page.',
      ),
    );

    let b = part('Profile photo and resume', '', true);
    const pic = mk('img', 'pp');
    pic.alt = 'Your profile photo';
    pic.src = safe(d.photo) || DEF.photo;
    const r1 = mk('div', 'line'),
      undo1 = mk('button', null, 'Use original');
    undo1.type = 'button';
    undo1.onclick = () => {
      delete d.photo;
      pic.src = DEF.photo;
      dirty = true;
    };
    r1.append(
      pic,
      filePick('Change photo', 'image/*', async (f) => {
        d.photo = await picture(f, 512, true);
        pic.src = d.photo;
        dirty = true;
      }),
      undo1,
    );
    const cvName = mk('p', 'hint'),
      showCv = () =>
        (cvName.textContent =
          'Resume: ' +
          (d.resume ? d.resumeName || 'your uploaded PDF' : 'the original resume.pdf'));
    showCv();
    const r2 = mk('div', 'line'),
      undo2 = mk('button', null, 'Use original');
    undo2.type = 'button';
    undo2.onclick = () => {
      delete d.resume;
      delete d.resumeName;
      showCv();
      dirty = true;
    };
    r2.append(
      filePick('Change resume (PDF)', 'application/pdf', async (f) => {
        if (f.type !== 'application/pdf' || f.size > 1e7)
          throw { friendly: 'Choose a PDF under 10 MB.' };
        d.resume = (await assets.upload(f)).url;
        d.resumeName = f.name.slice(0, 80);
        showCv();
        dirty = true;
      }),
      undo2,
    );
    b.append(r1, cvName, r2);

    b = part(
      'Contact details',
      'Used everywhere your email or GitHub appears. Facebook, LinkedIn, Discord and ORCID are edited by clicking their cards on the Contact page.',
    );
    const mail = field(b, 'Email', d.email || DEF.email),
      git = field(b, 'GitHub username', d.github || DEF.github);
    mail.type = 'email';

    b = part(
      'Tools strip on Home',
      'Known tools keep their logo. For a new one, add an icon, or it shows its first letter.',
    );
    const rows = mk('div', 'in'),
      add = mk('button', null, '+ Add tool'),
      undo3 = mk('button', null, 'Use original list'),
      r3 = mk('div', 'line');
    add.type = undo3.type = 'button';
    let reset = !d.tools;
    const row = (t) => {
      const r = mk('div', 'trow'),
        n = mk('input'),
        up = mk('button', null, '\u2191'),
        down = mk('button', null, '\u2193'),
        x = mk('button', null, '\u00d7');
      n.type = 'text';
      n.value = t.name || '';
      n.maxLength = 40;
      n.setAttribute('aria-label', 'Tool name');
      r.t = { ...t };
      up.type = down.type = x.type = 'button';
      up.setAttribute('aria-label', 'Move up');
      down.setAttribute('aria-label', 'Move down');
      x.setAttribute('aria-label', 'Remove');
      const touch = () => {
        dirty = true;
        reset = false;
      };
      n.oninput = touch;
      up.onclick = () => {
        r.previousSibling?.before(r);
        touch();
      };
      down.onclick = () => {
        r.nextSibling?.after(r);
        touch();
      };
      x.onclick = () => {
        r.remove();
        touch();
      };
      const ic = filePick(t.icon ? 'Icon \u2713' : 'Icon', 'image/*', async (f) => {
        r.t.icon = await picture(f, 96, false, 'image/png');
        touch();
        say('Icon added');
      });
      ic.classList.remove('file');
      r.append(n, ic, up, down, x);
      return r;
    };
    const fill = (l) => rows.replaceChildren(...l.map(row));
    fill(toolList());
    add.onclick = () => {
      const r = row({ name: '' });
      rows.append(r);
      r.querySelector('input').focus();
      reset = false;
      dirty = true;
    };
    undo3.onclick = () => {
      fill(DEFTOOLS.map((name) => ({ name })));
      reset = true;
      dirty = true;
    };
    r3.append(add, undo3);
    b.append(rows, r3);

    b = part(
      'Stack tags',
      'The tags under Experience on Home. One per line. Clear the box to bring the original back.',
    );
    const stack = field(b, 'Tags', SITE.stack.join('\n'), 8);

    b = part(
      'Robot tour',
      'What the robot says at each stop. Leave a box empty to use the original line, shown in grey.',
    );
    const tour = (window.TOUR || []).map((s, i) =>
      field(
        b,
        [
          'Hello',
          'About you',
          'Tools',
          'Blog',
          'Projects',
          'Experience',
          'Certificates',
          'GitHub',
          'Sidebar',
          'Community chat',
          'Ask button',
        ][i] || 'Stop ' + (i + 1),
        (d.tour || [])[i],
        3,
        typeof s.first === 'function' ? s.first() : s.first,
      ),
    );

    const foot = mk('div', 'foot'),
      ok = mk('button', 'yes', 'Save changes'),
      no = mk('button', null, 'Close');
    ok.type = no.type = 'button';
    no.onclick = close;
    ok.onclick = async () => {
      const m = mail.value.trim(),
        g = git.value
          .trim()
          .replace(/^https?:\/\/github\.com\//i, '')
          .replace(/^@|\/+$/g, '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) {
        status.textContent = 'Please check the email address.';
        return;
      }
      if (!/^[\w-]{1,39}$/.test(g)) {
        status.textContent = 'Please check the GitHub username.';
        return;
      }
      m === DEF.email ? delete d.email : (d.email = m);
      g === DEF.github ? delete d.github : (d.github = g);
      const tl = [...rows.children]
        .map((r) => ({ ...r.t, name: r.querySelector('input').value.trim() }))
        .filter((t) => t.name);
      reset || !tl.length ? delete d.tools : (d.tools = tl);
      const st = stack.value
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 60);
      !st.length || st.join() === DEF.stack.join() ? delete d.stack : (d.stack = st);
      const tr = tour.map((t) => t.value.trim());
      tr.some(Boolean) ? (d.tour = tr) : delete d.tour;
      d.text = data.text || {};
      ok.disabled = true;
      status.textContent = 'Saving\u2026';
      const before = data;
      try {
        data = d;
        await save({});
        applySettings();
        ov.remove();
        say('Saved');
      } catch (e) {
        data = before;
        status.textContent = 'Could not save. Please try again.';
        ok.disabled = false;
      }
    };
    foot.append(ok, no, status);
    box.append(foot);
    document.body.append(ov);
    ok.focus({ preventScroll: true });
    box.scrollTop = 0;
  }

  /* ---------- start ---------- */
  applyText();
  try {
    db = window.claude && (await claude.use('db'));
    assets = window.claude && (await claude.use('assets'));
    const u = window.claude && (await claude.use('user'));
    owner = !!(u && (await u.isOwner()));
  } catch (e) {}
  /* other scripts redraw their sections, so put your text back after they do */
  let wait = 0;
  const again = () => {
    if (!wait)
      wait = setTimeout(() => {
        wait = 0;
        applyText();
      }, 60);
  };
  new MutationObserver(again).observe($('main'), { childList: true, subtree: true });
  if (!db) return;
  db.doc('site/extra').onSnapshot(
    (s) => {
      data = s.exists ? s.data() : {};
      applySettings();
    },
    () => {},
  );
  if (!owner) return;
  const bar = mk('div'),
    gear = mk('button', null, 'Site settings'),
    done = mk('button', 'yes', 'Done');
  bar.id = 'ebar';
  gear.type = done.type = 'button';
  gear.onclick = openPanel;
  done.onclick = () => $('.editbtn')?.click();
  bar.append(mk('span', null, 'Click dashed text or an outlined card'), gear, done);
  document.body.append(bar);
  let was = false;
  new MutationObserver(() => {
    if (editing() !== was) {
      was = editing();
      applyText();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
