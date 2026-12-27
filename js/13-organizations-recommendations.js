/* The experience rows on the home page, and recommendations: visitors send one, and the owner approves or rejects it. */
(async () => {
  const $ = (s) => document.querySelector(s),
    mk = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  const editing = () => document.body.classList.contains('editing');
  let db = null,
    assets = null,
    owner = false,
    items = [],
    pending = [],
    images = {},
    timer;
  const toast = (t) => {
    let e = $('#toast');
    if (!e) {
      e = mk('div');
      e.id = 'toast';
      document.body.append(e);
    }
    e.textContent = t;
    clearTimeout(timer);
    timer = setTimeout(() => e.remove(), 3500);
  };
  function modal(build) {
    const ov = mk('div', 'ov'),
      box = mk('div', 'obox');
    ov.append(box);
    document.body.append(ov);
    const close = () => ov.remove();
    ov.onclick = (e) => {
      if (e.target === ov) close();
    };
    build(box, close);
  }
  function form(title, fields, it, save, del) {
    modal((box, close) => {
      box.append(mk('h2', null, title));
      const v = {},
        st = mk('small');
      fields.forEach(([k, l, max, area]) => {
        const lab = mk('label', null, l),
          i = mk(area ? 'textarea' : 'input');
        if (area) i.rows = 4;
        i.maxLength = max || 160;
        i.value = it?.[k] || '';
        v[k] = i;
        lab.append(i);
        box.append(lab);
      });
      const b = mk('button', 'yes', 'Save'),
        acts = mk('div', 'acts');
      acts.append(b);
      b.onclick = async () => {
        const o = {};
        for (const k in v) o[k] = v[k].value.trim();
        b.disabled = true;
        try {
          const msg = await save(o);
          if (msg) {
            st.textContent = msg;
            b.disabled = false;
          } else close();
        } catch (e) {
          st.textContent = 'Could not save. Please try again.';
          b.disabled = false;
        }
      };
      if (del && it) {
        const d = mk('button', null, 'Delete');
        d.onclick = () => {
          if (d.dataset.s) del(it).then(close);
          else {
            d.dataset.s = 1;
            d.textContent = 'Click again to delete';
          }
        };
        acts.append(d);
      }
      box.append(st, acts);
    });
  }
  const mine = (s) => items.filter((i) => i.sec === s);
  /* home page: experience rows (add or edit them on the Experience page) */
  function orgs() {
    const sec = $('#organizations');
    if (!sec) return;
    sec.querySelectorAll('.row.exp').forEach((e) => e.remove());
    const h4 = sec.querySelector('h4'),
      saved = mine('experience'),
      seed = SITE.experience.map((e, i) => ({ ...e, _id: 'seed' + i }));
    [
      ...seed.map((e) => ({ ...e, ...saved.find((m) => m._id === e._id) })),
      ...saved.filter((m) => !seed.some((e) => e._id === m._id)),
    ]
      .filter((e) => !e.hidden)
      .sort(newest)
      .slice(0, 3) /* Home shows the three newest; the Experience page shows all */
      .forEach((e) => {
        const r = mk('div', 'row exp');
        r.append(
          mk('time', null, e.date || ''),
          mk('b', null, e.venue || ''),
          mk('span', null, e.title || ''),
        );
        h4.before(r);
      });
  }
  function recs() {
    const sec = $('#recommendations');
    if (!sec) return;
    sec.querySelectorAll('.dyn,.recbar,.pending').forEach((e) => e.remove());
    const grid = sec.querySelector('.three'),
      ok = mine('recommendations');
    grid
      .querySelectorAll('.box.rec:not(.dyn)')
      .forEach((c) => (c.style.display = ok.length ? 'none' : ''));
    const edit = (it) =>
      form(
        'Edit recommendation',
        [
          ['title', 'Name', 60],
          ['venue', 'Role or how they know you', 80],
          ['text', 'Recommendation', 400, 1],
        ],
        it,
        async (o) => {
          if (!o.title || !o.text) return 'Name and recommendation are required.';
          {
            const { _id, ...rest } = it;
            await db.doc('items/' + _id).set({ ...rest, ...o });
          }
        },
        (it) => db.doc('items/' + it._id).delete(),
      );
    ok.forEach((r) => {
      const c = mk('article', 'box rec dyn');
      c.append(
        mk('b', null, '\u201d'),
        mk('p', null, r.text),
        mk('hr'),
        mk('h3', null, r.title),
        mk('small', null, r.venue),
      );
      if (owner && editing()) {
        c.style.cursor = 'pointer';
        c.onclick = () => edit(r);
      }
      grid.append(c);
    });
    if (db) {
      const bar = mk('div', 'recbar'),
        w = mk('button', 'yes', 'Write a recommendation');
      w.onclick = write;
      bar.append(w, mk('span', null, 'Reviewed before it appears.'));
      sec.querySelector('.sh').after(bar);
    }
    if (owner && pending.length) {
      const box = mk('div', 'pending');
      box.append(mk('h3', null, 'Waiting for your review (' + pending.length + ')'));
      pending.forEach((s) => {
        const r = mk('div', 'pitem');
        r.append(
          mk('b', null, s.name),
          mk('small', null, '  ' + (s.role || '')),
          mk('p', null, s.text),
        );
        const y = mk('button', 'yes', 'Approve'),
          n = mk('button', null, 'Reject');
        y.onclick = async () => {
          y.disabled = true;
          await db.doc('items/' + Date.now()).set({
            sec: 'recommendations',
            title: s.name,
            venue: s.role || '',
            text: s.text,
            at: Date.now(),
          });
          await db.doc('recSubmissions/' + s._id).delete();
        };
        n.onclick = () => db.doc('recSubmissions/' + s._id).delete();
        const a = mk('div', 'acts');
        a.append(y, n);
        r.append(a);
        box.append(r);
      });
      sec.append(box);
    }
  }
  function write() {
    let last = 0;
    try {
      last = +localStorage.getItem('recSent') || 0;
    } catch (e) {}
    form(
      'Write a recommendation',
      [
        ['name', 'Your name', 60],
        ['role', 'How do you know Floyd?', 80],
        ['text', 'Your recommendation', 400, 1],
      ],
      null,
      async (o) => {
        if (!o.name || !o.text) return 'Please add your name and a recommendation.';
        if (Date.now() - last < 60000) return 'Please wait a minute before sending another.';
        if (window.isClean && !(isClean(o.name) && isClean(o.role) && isClean(o.text)))
          return 'Please keep it clean. No swearing.';
        if (/(https?:\/\/|www\.)/i.test(o.name + o.role + o.text)) return 'Links are not allowed.';
        await db
          .doc('recSubmissions/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8))
          .set({ ...o, at: Date.now() });
        try {
          localStorage.setItem('recSent', Date.now());
        } catch (e) {}
        toast('Thank you! It will appear after review.');
      },
    );
  }
  async function shrink(f) {
    const bmp = await createImageBitmap(f),
      s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)),
      c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
    return new File([b], 'certificate.jpg', { type: 'image/jpeg' });
  }
  const picker = mk('input');
  picker.type = 'file';
  picker.accept = 'image/*';
  let slot = 0;
  picker.onchange = async () => {
    const f = picker.files[0];
    picker.value = '';
    if (!f) return;
    if (!assets) {
      toast('Image uploads are not available here.');
      return;
    }
    if (!f.type.startsWith('image/')) {
      toast('Please choose an image file.');
      return;
    }
    toast('Uploading\u2026');
    try {
      const r = await assets.upload(await shrink(f));
      images = { ...images, ['cert' + slot]: r.url };
      await db.doc('site/images').set(images);
      toast('Certificate image saved.');
    } catch (e) {
      toast('Could not upload the image.');
    }
  };
  document.addEventListener(
    'click',
    (e) => {
      if (!editing()) return;
      const b = e.target.closest('#certifications .box');
      if (!b || !(e.target.closest('.thumb') || e.target.closest('.upl'))) return;
      e.stopPropagation();
      slot = [...document.querySelectorAll('#certifications .box')].indexOf(b);
      picker.click();
    },
    true,
  );
  document.querySelectorAll('#certifications .box').forEach((b) => {
    const u = mk('button', 'upl', 'Upload certificate (JPG)');
    b.querySelector('.thumb').after(u);
  });
  const all = () => {
    orgs();
    recs();
  };
  all();
  try {
    db = window.claude && (await claude.use('db'));
    assets = window.claude && (await claude.use('assets'));
    const usr = window.claude && (await claude.use('user'));
    owner = !!(usr && (await usr.isOwner()));
  } catch (e) {}
  if (!db) return;
  all();
  db.collection('items')
    .orderBy('at', 'asc')
    .limit(300)
    .onSnapshot(
      (s) => {
        items = s.docs.map((d) => ({ ...d.data(), _id: d.id }));
        all();
      },
      () => {},
    );
  db.doc('site/images').onSnapshot(
    (s) => {
      images = s.exists ? s.data() : {};
    },
    () => {},
  );
  if (owner)
    db.collection('recSubmissions')
      .orderBy('at', 'asc')
      .limit(100)
      .onSnapshot(
        (s) => {
          pending = s.docs.map((d) => ({ ...d.data(), _id: d.id }));
          recs();
        },
        () => {},
      );
  let was = false;
  new MutationObserver(() => {
    if (editing() !== was) {
      was = editing();
      all();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
