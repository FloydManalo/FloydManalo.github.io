/* About, lower half: story on the left; tabs and "ask the robot" on the right. */
(async () => {
  const sec = document.getElementById('about');
  if (!sec) return;
  const mk = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  let data = {
    h: 'A student who maps things out.',
    p: 'Hi, I\u2019m Floyd, a computer science student who likes using maps to understand the places close to home. When I\u2019m not studying, there\u2019s usually music playing.',
    l: 'putting music first, with a guitar when there\u2019s one around\npainting on canvas\ntending my farm in Stardew Valley\ngoing on food trips in good company\nbuilding VogGuard PH and researching with CyberPH',
    r: 'Want to talk songs, paint or Stardew? Email me or find me on Facebook.',
    recs: '',
    orgs: '',
    tools: '',
    meta: {
      'o:CyberPH': { img: 'assets/orgs/cyberph.jpg' },
      'o:NEX Network': { img: 'assets/orgs/nex.jpg' },
      'o:ASTRA Developers': { img: 'assets/orgs/astra.jpg' },
      'o:Junior Philippine Computer Society \u2013 Alangilan Chapter': {
        img: 'assets/orgs/jpcs.jpg',
      },
      't:Python': { img: 'assets/tools/python.png' },
      't:C++': { img: 'assets/tools/cpp.png' },
      't:JavaScript': { img: 'assets/tools/javascript.png' },
      't:HTML/CSS': { img: 'assets/tools/html.png' },
      't:GeoPandas': { img: 'assets/tools/geopandas.png' },
      't:Git': { img: 'assets/tools/git.svg' },
      't:QGIS': { img: 'assets/tools/qgis.png' },
      't:PyTorch': { img: 'assets/tools/pytorch.png' },
      't:Excel': { img: 'assets/tools/excel.png' },
      't:Power BI': { img: 'assets/tools/powerbi.png' },
      't:SQL': { img: 'assets/tools/sql.png' },
      't:Supabase': { img: 'assets/tools/supabase.png' },
      't:ArcGIS': { img: 'assets/tools/arcgis.png' },
      't:Google Earth Engine': { img: 'assets/tools/earthengine.png' },
      't:Collect Earth Online': { img: 'assets/tools/ceo.png' },
      't:Next.js': { img: 'assets/tools/nextjs.png' },
      't:Tailwind CSS': { img: 'assets/tools/tailwind.png' },
      't:Claude': { img: 'assets/tools/claude.png' },
      't:Codex': { img: 'assets/tools/codex.png' },
      't:Grok': { img: 'assets/tools/grok.png' },
      't:Antigravity': { img: 'assets/tools/antigravity.png' },
    },
    qa: 'What do you do for fun? | Mostly music, then painting and Stardew Valley.\nWhat are you learning now? | PyTorch, SQL, Excel and Power BI, with a focus on data analytics.\nWhat did you build? | LAMBING, a guide to healthcare AI systems, and VogGuard PH, a Taal vog early-warning idea with a Python prototype.\nWhy maps? | Maps turn data into places people recognise, like the Amadeo barangays in VogGuard PH.',
  };
  const wrap = mk('div', 'amore'),
    left = mk('div'),
    right = mk('div');
  wrap.append(left, right);
  sec.after(wrap);
  const h = mk('h3'),
    p = mk('p'),
    out = mk('p', 'aout', 'Outside class, I\u2019m:'),
    ul = mk('ul'),
    r = mk('p'),
    soc = mk('div', 'asoc');
  /* Facebook logo is drawn here because not every icon library version includes it */
  const FB =
    '<svg class="lucide" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>';
  [
    ['mail', 'mailto:' + SITE.email, 'Email'],
    ['facebook', (SITE.socials || {}).facebook, 'Facebook'],
    ['file-text', '#experience', 'Experience'],
  ].forEach(([i, u, n]) => {
    const a = mk('a');
    a.href = u;
    a.setAttribute('aria-label', n);
    if (u.startsWith('http')) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    a.innerHTML = i === 'facebook' ? FB : '<i data-lucide="' + i + '"></i>';
    soc.append(a);
  });
  left.append(h, p, out, ul, r, soc);
  /* tabs: lines are "A | B | C" */
  const tabs = mk('div', 'atabs'),
    list = mk('div', 'alist'),
    form = mk('div', 'aform'),
    ask = mk('div', 'aask'),
    face = mk('div', 'face happy'),
    inp = mk('input'),
    go = mk('button', null, '\u2191'),
    ans = mk('p', 'aans'),
    chips = mk('div', 'achips');
  let items = [],
    tab = 0,
    db = null,
    assets = null,
    owner = false,
    was = false,
    think;
  const editing = () => owner && document.body.classList.contains('editing');
  const rows = (t) =>
    String(t || '')
      .split('\n')
      .map((l) => l.split('|').map((x) => x.trim()))
      .filter((x) => x[0]);
  const approved = () =>
    items.filter((i) => i.sec === 'recommendations').map((i) => [i.title, i.venue, i.text]);
  const orgs = () =>
    data.orgs ||
    [
      ...SITE.organizations.map((o) => [o.org, o.role, o.year]),
      ...items.filter((i) => i.sec === 'organizations').map((i) => [i.title, i.venue, i.date]),
    ]
      .map((x) => x.join(' | '))
      .join('\n');
  /* same list as Home; AI tools get a label */
  const tools = () =>
    data.tools ||
    SITE.stack
      .map((t) =>
        ['Claude', 'Codex', 'Grok', 'Antigravity'].includes(t) ? t + ' | AI assistant' : t,
      )
      .join('\n');
  const safe = (u) => /^(\/_blob\/[0-9a-f]{32}$|https:\/\/|assets\/[\w.\/-]+$)/.test(u || '');
  const save = () => db.doc('site/about2').set(data);
  /* photo + verified tick for a person, saved by name */
  function badge(c, name) {
    const m = (data.meta || {})[name] || {};
    if (safe(m.img)) {
      const im = mk('img');
      im.src = m.img;
      im.alt = '';
      c.querySelector('.aav').replaceChildren(im);
    }
    if (m.v) {
      const v = mk('span', 'vb avb');
      v.innerHTML =
        '<svg viewBox="0 0 24 24" aria-label="Verified"><path fill="#0059ff" stroke="#0059ff" stroke-width="1.8" stroke-linejoin="round" d="M12.00 1.80 L14.10 4.18 L17.10 3.17 L17.73 6.27 L20.83 6.90 L19.82 9.90 L22.20 12.00 L19.82 14.10 L20.83 17.10 L17.73 17.73 L17.10 20.83 L14.10 19.82 L12.00 22.20 L9.90 19.82 L6.90 20.83 L6.27 17.73 L3.17 17.10 L4.18 14.10 L1.80 12.00 L4.18 9.90 L3.17 6.90 L6.27 6.27 L6.90 3.17 L9.90 4.18Z"/><path fill="none" stroke="#fffffc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M7.9 12.4l2.9 2.9 5.4-6"/></svg>';
      v.title = 'Verified';
      v.setAttribute('aria-label', 'Verified');
      const head = c.querySelector('b');
      head.insertBefore(v, head.querySelector('small'));
    }
    return c;
  }
  async function photo(file, logo) {
    const b = await createImageBitmap(file),
      n = (logo ? Math.max : Math.min)(b.width, b.height),
      c = document.createElement('canvas');
    c.width = c.height = 200;
    c.getContext('2d').drawImage(b, (b.width - n) / 2, (b.height - n) / 2, n, n, 0, 0, 200, 200);
    const blob = await new Promise((r) => c.toBlob(r, logo ? 'image/png' : 'image/jpeg', 0.86));
    return (
      await assets.upload(new File([blob], logo ? 'logo.png' : 'person.jpg', { type: blob.type }))
    ).url;
  }
  const card = (t, s, x) => {
    const c = mk('div', 'acard'),
      d = mk('div'),
      head = mk('b', null, t);
    if (s) head.append(mk('small', null, ' / ' + s));
    d.append(head);
    if (x) d.append(mk('p', null, x));
    c.append(mk('span', 'aav', (t || '?')[0]), d);
    return c;
  };
  function show() {
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === tab)));
    let a;
    if (tab === 0) {
      a = [...approved(), ...rows(data.recs)].map((x) =>
        card(x[0], x[1], x[2] && '\u201c' + x[2] + '\u201d'),
      );
      a = a.map((c) => badge(c, c.querySelector('b').firstChild.textContent));
    } else
      a = rows(tab === 1 ? orgs() : tools()).map((x) =>
        badge(card(x[0], tab === 1 ? '' : x[1], x[2]), (tab === 1 ? 'o:' : 't:') + x[0]),
      );
    const track = mk('div', 'atrack'),
      still = editing();
    list.classList.toggle('still', still);
    /* recommendations only scroll once there are 4; Organizations and Tools always do */
    const auto = !still && a.length && (tab !== 0 || a.length >= 4);
    list.dataset.loop = auto ? '1' : '';
    if (!auto) list.scrollTop = 0;
    if (tab === 0 && !a.length) {
      const m = mk('p', 'aempty', 'Hmm\u2026 It seems to be empty, come back later or ');
      m.append(db ? writeLink('add a recommendation') : 'add a recommendation', ' yourself!');
      a = [m];
    }
    more.hidden = !(tab === 0 && a.length && db && a[0].className !== 'aempty');
    if (auto) {
      const base = [...a];
      while (a.length < 4) a.push(...base.map((n) => n.cloneNode(true)));
      const copy = a.map((n) => {
        const c = n.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        return c;
      });
      track.style.animationDuration = a.length * 5 + 's';
      track.append(...a, ...copy);
    } else track.append(...a);
    list.replaceChildren(track);
  }
  let note,
    pending = [];
  const more = mk('div', 'amoreadd');
  more.hidden = true;
  function writeLink(t) {
    const b = mk('button', 'awrite', t);
    b.type = 'button';
    b.onclick = write;
    return b;
  }
  /* visitor form: saved as a submission, shown only after the owner approves it */
  function write() {
    const ov = mk('div', 'ov'),
      box = mk('div', 'obox'),
      v = {},
      st = mk('small'),
      send = mk('button', 'yes', 'Send'),
      acts = mk('div', 'acts');
    box.append(mk('h2', null, 'Write a recommendation'));
    [
      ['name', 'Your name', 60],
      ['role', 'How do you know Floyd?', 80],
      ['text', 'Your recommendation', 400],
    ].forEach(([k, l, max]) => {
      const lab = mk('label', null, l),
        i = mk(k === 'text' ? 'textarea' : 'input');
      if (k === 'text') i.rows = 4;
      i.maxLength = max;
      v[k] = i;
      lab.append(i);
      box.append(lab);
    });
    send.type = 'button';
    acts.append(send);
    box.append(st, acts);
    ov.append(box);
    ov.onclick = (e) => {
      if (e.target === ov) ov.remove();
    };
    document.body.append(ov);
    v.name.focus();
    send.onclick = async () => {
      const o = { name: v.name.value.trim(), role: v.role.value.trim(), text: v.text.value.trim() };
      let last = 0;
      try {
        last = +localStorage.getItem('recSent') || 0;
      } catch (e) {}
      const bad =
        !o.name || !o.text
          ? 'Please add your name and a recommendation.'
          : Date.now() - last < 60000
            ? 'Please wait a minute before sending another.'
            : window.isClean && ![o.name, o.role, o.text].every((x) => isClean(x))
              ? 'Please keep it clean. No swearing.'
              : /(https?:\/\/|www\.)/i.test(o.name + o.role + o.text)
                ? 'Links are not allowed.'
                : '';
      if (bad) {
        st.textContent = bad;
        return;
      }
      send.disabled = true;
      try {
        await db
          .doc('recSubmissions/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8))
          .set({ ...o, at: Date.now() });
        try {
          localStorage.setItem('recSent', Date.now());
        } catch (e) {}
        st.textContent = 'Thank you! It will appear after review.';
        setTimeout(() => ov.remove(), 2000);
      } catch (e) {
        st.textContent = 'Could not send. Please try again.';
        send.disabled = false;
      }
    };
  }
  function review() {
    pending.forEach((s) => {
      const r = mk('div', 'aentry'),
        y = mk('button', 'adel', 'Approve'),
        n = mk('button', 'adel', 'Reject');
      y.type = n.type = 'button';
      r.append(
        mk('b', null, 'Waiting: ' + s.name + (s.role ? ' / ' + s.role : '')),
        mk('p', null, s.text),
        y,
        n,
      );
      const done = () => db.doc('recSubmissions/' + s._id).delete();
      y.onclick = async () => {
        y.disabled = true;
        try {
          await db.doc('items/' + Date.now()).set({
            sec: 'recommendations',
            title: s.name,
            venue: s.role || '',
            text: s.text,
            at: Date.now(),
          });
          await done();
          pending = pending.filter((o) => o._id !== s._id);
          editor();
        } catch (e) {
          note.textContent = 'Could not save.';
          y.disabled = false;
        }
      };
      n.onclick = () =>
        done()
          .then(() => r.remove())
          .catch(() => {
            note.textContent = 'Could not remove it.';
          });
      form.append(r);
    });
  }
  const clean = (v) => v.replace(/[|\n]+/g, ' ').trim();
  more.append(writeLink('+ Write a recommendation'));
  const persist = async () => {
    try {
      await save();
      note.textContent = 'Saved.';
    } catch (e) {
      note.textContent = 'Could not save.';
    }
    show();
    suggest();
  };
  const setMeta = (name, o) =>
    (data.meta = { ...data.meta, [name]: { ...(data.meta || {})[name], ...o } });
  /* photo button and verified tick for whoever getName() returns */
  function extras(getName, logo) {
    const box = mk('div', 'aperson'),
      up = mk('label', 'afile', 'Add photo'),
      file = mk('input'),
      lab = mk('label', 'averify'),
      tick = mk('input');
    file.type = 'file';
    file.accept = 'image/*';
    tick.type = 'checkbox';
    tick.checked = !!(data.meta || {})[getName()]?.v;
    up.append(file);
    lab.append(tick, ' Verified');
    box.append(up);
    if (!logo) box.append(lab);
    tick.onchange = () => {
      const n = getName();
      if (!n) {
        tick.checked = false;
        note.textContent = 'Add a name first.';
        return;
      }
      setMeta(n, { v: tick.checked });
      persist();
    };
    file.onchange = async () => {
      const n = getName(),
        pic = file.files[0];
      file.value = '';
      if (!pic || !assets) return;
      if (!n) {
        note.textContent = 'Add a name first.';
        return;
      }
      note.textContent = 'Uploading\u2026';
      try {
        setMeta(n, { img: await photo(pic, logo) });
        await persist();
      } catch (e) {
        note.textContent = 'Could not upload.';
      }
    };
    return box;
  }
  /* one small form per entry; saves as you go */
  function group(title, key, labels, value, person) {
    const pre = key === 'orgs' ? 'o:' : key === 'tools' ? 't:' : '',
      pic = person || !!pre,
      id = (v) => (v ? pre + v : '');
    const wrap = mk('div', 'agroup'),
      holder = mk('div', 'agroup'),
      add = mk('button', null, '+ Add');
    add.type = 'button';
    const collect = () => {
      data[key] = [...holder.children]
        .map((r) => [...r.querySelectorAll('.afield')].map((i) => clean(i.value)))
        .filter((v) => v[0])
        .map((v) => v.join(' | '))
        .join('\n');
    };
    const entry = (vals) => {
      const r = mk('div', 'aentry'),
        x = mk('button', 'adel', 'Remove');
      x.type = 'button';
      x.onclick = () => {
        r.remove();
        collect();
        persist();
      };
      const inputs = labels.map((l, i) => {
        const t = mk(l === 'Answer' || l === 'Recommendation' ? 'textarea' : 'input', 'afield');
        t.placeholder = l;
        t.setAttribute('aria-label', l);
        t.value = vals[i] || '';
        r.append(t);
        return t;
      });
      let old = clean(inputs[0].value);
      inputs.forEach(
        (t) =>
          (t.onchange = () => {
            const n = clean(inputs[0].value);
            if (pic && n !== old && data.meta?.[id(old)]) setMeta(id(n), data.meta[id(old)]);
            old = n;
            collect();
            persist();
          }),
      );
      if (pic) r.append(extras(() => id(clean(inputs[0].value)), !!pre));
      r.append(x);
      holder.append(r);
    };
    rows(value).forEach(entry);
    add.onclick = () => entry([]);
    wrap.append(mk('b', null, title), holder, add);
    form.append(wrap);
  }
  function editor() {
    form.replaceChildren();
    if (!editing()) return;
    note = mk('small');
    if (tab === 0) {
      review();
      group('Recommendations you add', 'recs', ['Name', 'Role', 'Recommendation'], data.recs, true);
      items
        .filter((i) => i.sec === 'recommendations')
        .forEach((i) => {
          const r = mk('div', 'aentry'),
            x = mk('button', 'adel', 'Delete');
          x.type = 'button';
          r.append(
            mk('b', null, i.title),
            mk('p', null, i.text),
            extras(() => i.title),
            x,
          );
          /* two clicks, so one slip does not erase it */
          x.onclick = async () => {
            if (!x.dataset.sure) {
              x.dataset.sure = 1;
              x.textContent = 'Click again to delete';
              return;
            }
            x.disabled = true;
            try {
              await db.doc('items/' + i._id).delete();
              items = items.filter((o) => o._id !== i._id);
              r.remove();
              show();
              note.textContent = 'Deleted.';
            } catch (e) {
              note.textContent = 'Could not delete.';
              x.disabled = false;
            }
          };
          form.append(r);
        });
    } else if (tab === 1) group('Organizations', 'orgs', ['Organization', 'Role', 'Year'], orgs());
    else group('Tools', 'tools', ['Tool'], tools());
    group('Suggested questions', 'qa', ['Question'], data.qa);
    form.append(note);
  }
  ['Recommendations', 'Organizations', 'Tools'].forEach((n, i) => {
    const b = mk('button', null, n);
    b.type = 'button';
    b.onclick = () => {
      tab = i;
      pos = 0;
      show();
      list.scrollTop = 0;
      editor();
    };
    tabs.append(b);
  });
  face.innerHTML = '<i></i><i></i>';
  inp.placeholder = 'Ask about me';
  inp.maxLength = 80;
  inp.setAttribute('aria-label', 'Ask about me');
  go.type = 'button';
  go.setAttribute('aria-label', 'Ask');
  ask.append(face, inp, go);
  /* ask the robot: an LLM answers through your server route (SITE.chatApi); no key in the browser */
  const MOOD = {
    calm: 'happy',
    curious: 'think',
    playful: 'wink',
    empathetic: 'love',
    excited: 'wow',
  };
  let M = SITE.email;
  addEventListener('sitechange', () => (M = SITE.email));
  let chat = { history: [], memory: '' },
    asking = false;
  function chipsFor(list) {
    chips.replaceChildren(
      ...list.map((q) => {
        const b = mk('button', null, q);
        b.type = 'button';
        b.onclick = () => reply(q);
        return b;
      }),
    );
  }
  function suggest() {
    chipsFor(
      rows(data.qa)
        .map((x) => x[0])
        .slice(0, 3),
    );
  }
  function linkify(t) {
    const at = t.indexOf(M);
    if (at < 0) return;
    const a = mk('a', null, M);
    a.href = 'mailto:' + M;
    ans.replaceChildren(t.slice(0, at), a, t.slice(at + M.length));
  }
  async function post(body) {
    if (!SITE.chatApi)
      throw new Error('My brain isn\u2019t connected yet. Email Floyd at ' + M + '.');
    const res = await fetch(SITE.chatApi, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + window.SUPABASE_CONFIG?.key,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    }).catch(() => {
      throw new Error('I lost the connection. Try again?');
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.reply) throw new Error(out.error || 'My circuits hiccuped. Try again?');
    return out;
  }
  async function reply(q) {
    q = q.trim();
    if (asking) return;
    clearTimeout(ans._l);
    clearInterval(ans._t);
    ans.classList.remove('thinking');
    ans.textContent = '';
    if (!q) {
      face.className = 'face happy';
      return;
    }
    asking = true;
    inp.value = q;
    face.className = 'face think busy';
    ans.classList.add('thinking');
    ans.textContent = 'Turning it over';
    try {
      const out = await (window.CHAT_SEND || post)({ message: q.slice(0, 500), ...chat });
      chat = { history: out.history, memory: out.memory };
      ans.classList.remove('thinking');
      face.className = 'face ' + (MOOD[out.mood] || 'happy');
      typeInto(ans, out.reply);
      ans._l = setTimeout(() => linkify(out.reply), out.reply.length * 29 + 150);
      inp.value = '';
    } catch (e) {
      ans.classList.remove('thinking');
      face.className = 'face wink';
      ans.textContent = e.message;
    }
    asking = false;
  }
  go.onclick = () => reply(inp.value);
  inp.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) reply(inp.value);
  };
  inp.oninput = () => {
    if (!inp.value) reply('');
  };
  right.append(tabs, list, more, form, ask, ans, chips);
  /* the list scrolls by itself (first to last) and can be dragged up or down */
  document.head.append(
    Object.assign(document.createElement('style'), {
      textContent:
        'body .amore .atrack{animation:none}body .amore .alist{overflow-y:auto;scrollbar-width:none;cursor:grab;touch-action:none;user-select:none}body .amore .alist.grabbing{cursor:grabbing}body .amore .aempty{margin:0;padding:0 26px;line-height:1.4;text-align:center;text-wrap:balance}body .amore .atrack:has(>.aempty){height:100%;display:flex;flex-direction:column;justify-content:center}body .amore [contenteditable=plaintext-only]{white-space:pre-wrap}body .amore .alines{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:8px 12px;font:400 18px/1.6 Outfit,system-ui,sans-serif;color:var(--ink);background:none;border:1px dashed #0059ff;border-radius:8px;resize:none;overflow:hidden}body .amore .alines[hidden],body .amore ul[hidden]{display:none}body .amore .awrite{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;min-height:0}body .amore .amoreadd{margin:4px 0 12px;font-size:14px}body .amore .amoreadd[hidden]{display:none}body .amore .amoreadd .awrite{padding:10px 4px}',
    }),
  );
  let pos = 0,
    hold = null,
    hover = false,
    prev = 0;
  const loop = (v) => {
    const k = list.firstChild && list.firstChild.children;
    if (!k || !list.dataset.loop) return v;
    const h = k.length > 1 ? k[k.length / 2].offsetTop - k[0].offsetTop : 0;
    return h ? ((v % h) + h) % h : v;
  };
  list.addEventListener('pointerdown', (e) => {
    if (e.button || editing() || e.target.closest('button')) return;
    hold = { y: e.clientY, top: list.scrollTop };
    list.setPointerCapture(e.pointerId);
    list.classList.add('grabbing');
    e.preventDefault();
  });
  list.addEventListener('pointermove', (e) => {
    if (hold) list.scrollTop = pos = loop(hold.top - (e.clientY - hold.y));
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) =>
    list.addEventListener(n, () => {
      hold = null;
      list.classList.remove('grabbing');
    }),
  );
  list.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') hover = true;
  });
  list.addEventListener('pointerleave', () => {
    hover = false;
  });
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  requestAnimationFrame(function roll(t) {
    const dt = prev ? Math.min(50, t - prev) : 0;
    prev = t;
    if (document.body.dataset.page === 'about' && list.offsetParent && !editing() && !hold) {
      if (hover || still || !list.dataset.loop) pos = list.scrollTop;
      else list.scrollTop = pos = loop(pos + dt * 0.014);
    }
    requestAnimationFrame(roll);
  });
  /* owner editing */
  const fields = [
    [h, 'h'],
    [p, 'p'],
    [r, 'r'],
  ];
  /* the list is edited in a real text box: one line per item, saved while you type */
  const area = mk('textarea', 'alines');
  area.rows = 1;
  area.placeholder = 'One item per line';
  area.setAttribute('aria-label', 'Outside class list, one item per line');
  area.hidden = true;
  ul.after(area);
  const grow = () => {
    area.style.height = 'auto';
    area.style.height = area.scrollHeight + 2 + 'px';
  };
  let later;
  const keep = () => {
    clearTimeout(later);
    const v = area.value
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean)
      .join('\n');
    if (!v || v === data.l) return;
    data.l = v;
    db.doc('site/about2')
      .set(data)
      .catch(() => {});
  };
  area.oninput = () => {
    grow();
    clearTimeout(later);
    later = setTimeout(keep, 800);
  };
  area.onblur = keep;
  function text() {
    const on = editing();
    ul.hidden = on;
    area.hidden = !on;
    ul.replaceChildren(
      ...data.l
        .split('\n')
        .filter(Boolean)
        .map((t) => mk('li', null, t)),
    );
    if (on) {
      area.value = data.l;
      grow();
    }
    fields.forEach(([e, k]) => {
      e.contentEditable = on ? 'plaintext-only' : 'false';
      e.spellcheck = false;
      if (e === h && !on)
        h.replaceChildren(
          ...data.h.split(/(student)/i).map((t, i) => (i % 2 ? mk('span', null, t) : t)),
        );
      else e.textContent = data[k];
    });
  }
  fields.forEach(([e, k]) =>
    e.addEventListener('blur', () => {
      const v = e.innerText.trim();
      if (editing() && v) {
        data[k] = v;
        db.doc('site/about2')
          .set(data)
          .catch(() => {});
      }
    }),
  );
  text();
  show();
  suggest();
  window.lucide && lucide.createIcons();
  try {
    db = window.claude && (await claude.use('db'));
    assets = window.claude && (await claude.use('assets'));
    const u = window.claude && (await claude.use('user'));
    owner = !!(u && (await u.isOwner()));
  } catch (e) {}
  if (!db) return;
  show();
  if (owner)
    db.collection('recSubmissions')
      .orderBy('at', 'asc')
      .limit(100)
      .onSnapshot(
        (s) => {
          pending = s.docs.map((d) => ({ ...d.data(), _id: d.id }));
          if (!form.contains(document.activeElement)) editor();
        },
        () => {},
      );
  db.doc('site/about2').onSnapshot(
    (s) => {
      if (s.exists) {
        const d = s.data();
        data = { ...data, ...d, meta: { ...data.meta, ...d.meta } };
      }
      /* keep built-in logos that the saved copy doesn't know yet */ if (
        !left.contains(document.activeElement)
      )
        text();
      show();
      suggest();
      if (!form.contains(document.activeElement)) editor();
    },
    () => {},
  );
  db.collection('items')
    .orderBy('at', 'asc')
    .limit(300)
    .onSnapshot(
      (s) => {
        items = s.docs.map((d) => ({ ...d.data(), _id: d.id }));
        show();
      },
      () => {},
    );
  new MutationObserver(() => {
    if (editing() !== was) {
      was = editing();
      text();
      show();
      editor();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
