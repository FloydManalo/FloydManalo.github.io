/* The Resources and Research sections, with forms so the owner can add, edit and delete entries. */
(async () => {
  document.querySelector('nav a[href="#stack"]')?.remove();
  document.getElementById('stack')?.remove();
  const si = pages.findIndex((p) => p[0] === 'stack');
  if (si > -1) pages.splice(si, 1);
  const $ = (s) => document.querySelector(s),
    mk = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  const safe = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
  const sample = (g, t, x, v, d) => ({
    group: g,
    title: t,
    text: x,
    venue: v || '',
    date: d || '',
    ph: 1,
  });
  const secs = {
    resources: {
      title: 'Resources',
      intro:
        'A hand-picked list of the resources I keep coming back to. Add a short note on why each one is worth your time.',
      grouped: 1,
      f: [
        ['group', 'Group (for example Learn AI / ML)'],
        ['title', 'Title'],
        ['text', 'Short description'],
        ['url', 'Link (https://...)'],
      ],
      ph: [
        sample('Group name', 'Resource title', 'A short note on why it is worth a visit.'),
        sample('Group name', 'Resource title', 'A short note on why it is worth a visit.'),
        sample('Another group', 'Resource title', 'A short note on why it is worth a visit.'),
        sample('Another group', 'Resource title', 'A short note on why it is worth a visit.'),
      ],
    },
    research: {
      title: 'Research & Publications',
      intro: 'Papers, projects and write-ups I have worked on.',
      f: [
        ['title', 'Title'],
        ['venue', 'Venue or journal'],
        ['date', 'Date'],
        ['text', 'Summary'],
        ['url', 'Link (https://...)'],
      ],
      ph: [
        sample(
          '',
          'Your research title',
          'A one-line summary of the work.',
          'Venue or journal',
          '2026',
        ),
        sample(
          '',
          'Your research title',
          'A one-line summary of the work.',
          'Venue or journal',
          '2026',
        ),
      ],
    },
    collabs: {
      title: 'Collabs',
      intro: 'Teams and communities I work with.',
      f: [
        ['title', 'Name'],
        ['text', 'What we did together'],
        ['url', 'Link (https://...)'],
      ],
      ph: [sample('', 'Team or community', 'A short note on what you did together.')],
    },
  };
  let items = [],
    texts = {},
    owner = false,
    db = null,
    lastEditing = false;
  const editing = () => document.body.classList.contains('editing');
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
  function editItem(sec, it) {
    const c = secs[sec];
    modal((box, close) => {
      box.append(mk('h2', null, it ? 'Edit entry' : 'Add entry'));
      const vals = {},
        st = mk('small');
      c.f.forEach(([k, l]) => {
        const lab = mk('label', null, l),
          inp = mk(k === 'text' ? 'textarea' : 'input');
        if (k === 'text') inp.rows = 3;
        inp.maxLength = k === 'text' ? 400 : 160;
        inp.value = it?.[k] || '';
        vals[k] = inp;
        lab.append(inp);
        box.append(lab);
      });
      const save = mk('button', 'yes', 'Save');
      save.onclick = async () => {
        const v = {};
        for (const k in vals) v[k] = vals[k].value.trim();
        if (!v.title) {
          st.textContent = 'Add a title first.';
          return;
        }
        if (v.url && !safe(v.url)) {
          st.textContent = 'Links must start with https://';
          return;
        }
        save.disabled = true;
        try {
          await db
            .doc('items/' + (it?._id || Date.now()))
            .set({ sec, ...v, at: it?.at || Date.now() });
          close();
        } catch (e) {
          st.textContent = 'Could not save. Please try again.';
          save.disabled = false;
        }
      };
      const acts = mk('div', 'acts');
      acts.append(save);
      if (it) {
        const del = mk('button', null, 'Delete');
        del.onclick = () => {
          if (del.dataset.sure)
            db.doc('items/' + it._id)
              .delete()
              .then(close)
              .catch(() => {
                st.textContent = 'Could not delete.';
              });
          else {
            del.dataset.sure = 1;
            del.textContent = 'Click again to delete';
          }
        };
        acts.append(del);
      }
      box.append(st, acts);
    });
  }
  function itemEl(sec, i) {
    const ed = owner && editing() && !i.ph && !i.fixed,
      u = safe(i.url),
      a = mk(u && !ed ? 'a' : 'div', 'ri' + (i.ph ? ' ph' : ''));
    if (u && !ed) {
      a.href = u;
      a.target = '_blank';
      a.rel = 'noopener';
    }
    const b = mk('b', null, i.title || '');
    if (u) b.append(mk('i', null, '  \u2197'));
    a.append(b);
    const meta = [i.venue, i.date].filter(Boolean).join(' \u00b7 ');
    if (meta) a.append(mk('span', 'rm', meta));
    if (i.text) a.append(mk('p', null, i.text));
    if (ed) a.onclick = () => editItem(sec, i);
    return a;
  }
  function editable(el, key) {
    el.dataset.k = key;
    if (owner && editing()) {
      el.contentEditable = 'true';
      el.onblur = () => {
        texts = { ...texts, [key]: el.textContent.trim() };
        db.doc('site/text2')
          .set(texts)
          .catch(() => {});
      };
      el.onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          el.blur();
        }
      };
    }
  }
  function render(sec) {
    const c = secs[sec],
      el = document.getElementById(sec);
    if (!el) return;
    el.replaceChildren();
    const hd = mk('header', 'sh'),
      h2 = mk('h2', null, texts['title_' + sec] || c.title);
    editable(h2, 'title_' + sec);
    hd.append(h2);
    el.append(hd);
    const p = mk('p', 'rintro', texts['intro_' + sec] || c.intro);
    editable(p, 'intro_' + sec);
    el.append(p);
    if (owner && editing()) {
      const b = mk('button', 'addbtn', '+ Add entry');
      b.onclick = () => editItem(sec, null);
      el.append(b);
    }
    const mine = items.filter((i) => i.sec === sec),
      list = mine.length ? mine : c.ph;
    if (c.grouped) {
      const order = [];
      list.forEach((i) => {
        const g = i.group || 'More';
        if (!order.includes(g)) order.push(g);
      });
      order.forEach((g) => {
        el.append(mk('div', 'rgroup', g));
        const grid = mk('div', 'rgrid');
        list.filter((i) => (i.group || 'More') === g).forEach((i) => grid.append(itemEl(sec, i)));
        el.append(grid);
      });
    } else {
      const grid = mk('div', 'rgrid');
      list.forEach((i) => grid.append(itemEl(sec, i)));
      el.append(grid);
    }
  }
  const renderAll = () => Object.keys(secs).forEach(render);
  renderAll();
  try {
    db = window.claude && (await claude.use('db'));
    const usr = window.claude && (await claude.use('user'));
    owner = !!(usr && (await usr.isOwner()));
  } catch (e) {}
  if (!db) return;
  renderAll();
  db.collection('items')
    .orderBy('at', 'asc')
    .limit(300)
    .onSnapshot(
      (s) => {
        items = s.docs.map((d) => ({ ...d.data(), _id: d.id }));
        if (!document.activeElement?.dataset?.k) renderAll();
      },
      () => {},
    );
  db.doc('site/text2').onSnapshot(
    (s) => {
      texts = s.exists ? s.data() : {};
      if (!document.activeElement?.dataset?.k) renderAll();
    },
    () => {},
  );
  new MutationObserver(() => {
    const e = editing();
    if (e !== lastEditing) {
      lastEditing = e;
      renderAll();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
