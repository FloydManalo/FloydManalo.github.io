/* Reactions for the community chat, the blog comments and the blog posts: like, love, care, haha, wow, sad, angry.
   One reaction per person per message. Press the same one again to take it back.
   Loaded before the chat and the blog, which call fillReacts() after drawing their messages. */
(function () {
  const KINDS = [
    ['like', '\u{1F44D}', 'Like'],
    ['love', '\u2764\uFE0F', 'Love'],
    ['care', '\u{1F970}', 'Care'],
    ['haha', '\u{1F606}', 'Haha'],
    ['wow', '\u{1F62E}', 'Wow'],
    ['sad', '\u{1F622}', 'Sad'],
    ['angry', '\u{1F621}', 'Angry'],
  ];
  const face = (k) => KINDS.find((x) => x[0] === k),
    mk = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  const SMILE =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>';
  document.head.append(
    Object.assign(mk('style'), {
      textContent: `
.rcline{display:flex;align-items:center;gap:6px}
.rcbtn{flex:none;display:inline-grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:none;color:var(--mute);opacity:.6}
.rcbtn:hover,.rcbtn:focus-visible,.rcbtn[aria-expanded=true]{opacity:1;background:var(--line);color:var(--ink)}
.rcchip{display:inline-flex;align-items:center;gap:4px;margin:-6px 0 2px 10px;padding:2px 8px;position:relative;border:1px solid #ffffff2e;border-radius:99px;background:#17191f;color:var(--ink);font-size:12.5px;line-height:1.5}
.rcchip.mine{border-color:#5b8cff}
#chatbox .rcchip,.engage .rcchip{min-height:0;min-width:0}
.msg:has(.rcchip:not([hidden])) .av{margin-bottom:26px}
.rcchip[hidden],.rcbtn[hidden],.rctext[hidden]{display:none}
.rcrow{display:flex;align-items:center;gap:10px;margin-top:4px}
.rcrow .rcchip{margin:0}
.rctext{padding:4px 0;border:0;background:none;color:var(--mute);font-size:13px;font-weight:500}
.rctext:hover,.rctext.mine{color:var(--ink)}
.rcpost{display:flex;align-items:center;gap:12px;margin-top:32px}
.rcpost .rctext{padding:10px 20px;border:1px solid #ffffff3d;border-radius:99px;font-size:15px;color:var(--ink)}
.rcpost .rctext:hover,.rcpost .rctext.mine{border-color:#5b8cff}
.rcpost .rcchip{margin:0;padding:5px 12px;font-size:14px}
.rcpick{position:fixed;z-index:9;display:flex;gap:2px;padding:5px 7px;border:1px solid #ffffff2e;border-radius:99px;background:#17191f;box-shadow:0 10px 30px #000a}
.rcpick button{width:38px;height:38px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:none;font-size:23px;line-height:1}
.rcpick button:hover,.rcpick button:focus-visible{background:#ffffff1f}
.rcpick button[aria-checked=true]{background:#0059ff}
@media(pointer:coarse){.rcbtn{width:40px;height:40px}.rctext{padding:12px 0}.rcpick button{width:42px;height:42px;font-size:25px}.rcchip{padding:4px 10px}}
@media(max-width:350px){.rcpick button{width:38px}}`,
    }),
  );

  /* each browser keeps a private key. Only a scrambled version of it is ever stored with a reaction,
     so nobody can change or remove yours. */
  let key = '',
    me = '';
  try {
    key = localStorage.getItem('reactkey') || '';
  } catch (e) {}
  if (key.length < 24) {
    key = [...crypto.getRandomValues(new Uint8Array(24))]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    try {
      localStorage.setItem('reactkey', key);
    } catch (e) {}
  }

  let db = null,
    all = {} /* message -> { person: reaction } */,
    pending = {}; /* my own choices that are still being saved */
  const spots = new Set();

  function draw(s) {
    const map = { ...(all[s.target] || {}) };
    if (s.target in pending) {
      delete map[me];
      if (pending[s.target]) map[me] = pending[s.target];
    }
    const count = {};
    Object.values(map).forEach((k) => face(k) && (count[k] = (count[k] || 0) + 1));
    const top = Object.keys(count).sort((a, b) => count[b] - count[a]),
      total = top.reduce((n, k) => n + count[k], 0),
      mine = map[me];
    s.mine = mine || '';
    s.chip.hidden = !total;
    s.chip.classList.toggle('mine', !!mine);
    s.chip.textContent = total
      ? top
          .slice(0, 3)
          .map((k) => face(k)[1])
          .join('') +
        ' ' +
        total
      : '';
    const words = top.map((k) => count[k] + ' ' + face(k)[2]).join(', ');
    s.chip.title = words;
    s.chip.setAttribute('aria-label', 'Reactions: ' + words);
    s.btn.hidden = !db;
    if (s.word) {
      s.btn.textContent = mine ? face(mine)[1] + ' ' + face(mine)[2] : 'React';
      s.btn.classList.toggle('mine', !!mine);
    }
  }
  const drawAll = () =>
    spots.forEach((s) => {
      if (s.seen && !s.chip.isConnected) spots.delete(s);
      else draw(s);
    });

  /* the row of seven reactions */
  let picker = null;
  function closePicker() {
    if (!picker) return;
    picker.box.remove();
    picker.from.setAttribute('aria-expanded', 'false');
    picker = null;
  }
  function openPicker(s, from) {
    const again = picker && picker.from === from;
    closePicker();
    if (again || !db) return;
    const box = mk('div', 'rcpick');
    box.setAttribute('role', 'menu');
    box.setAttribute('aria-label', 'Choose a reaction');
    KINDS.forEach(([k, emoji, name]) => {
      const b = mk('button', null, emoji);
      b.type = 'button';
      b.title = name;
      b.setAttribute('role', 'menuitemradio');
      b.setAttribute('aria-label', name);
      b.setAttribute('aria-checked', String(s.mine === k));
      b.onclick = () => {
        closePicker();
        from.focus({ preventScroll: true });
        send(s.target, s.mine === k ? '' : k);
      };
      box.append(b);
    });
    document.body.append(box);
    const r = from.getBoundingClientRect(),
      w = box.offsetWidth,
      h = box.offsetHeight;
    box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    box.style.top = (r.top - h - 6 > 8 ? r.top - h - 6 : r.bottom + 6) + 'px';
    from.setAttribute('aria-expanded', 'true');
    picker = { box, from };
    box.querySelector('[aria-checked=true],button').focus({ preventScroll: true });
  }
  addEventListener(
    'pointerdown',
    (e) => {
      if (picker && !picker.box.contains(e.target) && !picker.from.contains(e.target))
        closePicker();
    },
    true,
  );
  addEventListener('scroll', closePicker, true);
  addEventListener('resize', closePicker);
  addEventListener(
    'keydown',
    (e) => {
      if (!picker) return;
      if (e.key === 'Escape') {
        e.stopImmediatePropagation(); /* close only the reactions, not the whole chat */
        const f = picker.from;
        closePicker();
        f.focus({ preventScroll: true });
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const b = [...picker.box.children],
          i = b.indexOf(document.activeElement) + (e.key === 'ArrowRight' ? 1 : -1);
        b[(i + b.length) % b.length].focus();
      }
    },
    true,
  );

  async function send(target, kind) {
    pending[target] = kind;
    drawAll();
    try {
      if (db.react) await db.react(target, kind, key);
      else {
        const ref = db.doc('reactions/' + target.replace('/', '_') + '~' + me);
        if (kind) await ref.set({ t: target, e: kind, w: me, at: Date.now() });
        else await ref.delete();
      }
      all[target] = { ...(all[target] || {}) };
      if (kind) all[target][me] = kind;
      else delete all[target][me];
    } catch (e) {}
    /* if it could not be saved, this shows the old reaction again */
    if (pending[target] === kind) delete pending[target];
    drawAll();
  }

  /* find new messages marked with data-react and give them a button and a counter */
  window.fillReacts = (root) => {
    root.querySelectorAll('[data-react]').forEach((el) => {
      const target = el.dataset.react,
        post = el.classList.contains('rcpost') /* a whole blog post */,
        word = post || el.tagName === 'P',
        btn = mk('button', word ? 'rctext' : 'rcbtn', word ? 'React' : null),
        chip = mk('button', 'rcchip'),
        s = { target, btn, chip, word, mine: '' };
      el.removeAttribute('data-react');
      btn.type = chip.type = 'button';
      btn.setAttribute('aria-haspopup', 'menu');
      if (post) el.append(btn, chip);
      else if (word) {
        const row = mk('div', 'rcrow');
        row.append(btn, chip);
        el.after(row);
      } else {
        btn.innerHTML = SMILE;
        btn.title = 'React';
        btn.setAttribute('aria-label', 'React to this message');
        const line = mk('div', 'rcline');
        el.replaceWith(line);
        line.append(el, btn);
        line.after(chip);
      }
      btn.onclick = () => openPicker(s, btn);
      chip.onclick = () => openPicker(s, chip);
      spots.add(s);
      draw(s);
      setTimeout(() => (s.seen = true), 0);
    });
  };

  (async () => {
    try {
      const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
      me = [...new Uint8Array(h)]
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 20);
      db = window.claude && (await claude.use('db'));
    } catch (e) {}
    if (!db || !me) return (db = null);
    drawAll();
    db.collection('reactions')
      .orderBy('at', 'desc')
      .limit(1000)
      .onSnapshot(
        (snap) => {
          all = {};
          snap.docs.forEach((d) => {
            const r = d.data();
            if (r && r.t && r.w && face(r.e)) (all[r.t] = all[r.t] || {})[r.w] = r.e;
          });
          drawAll();
        },
        () => {},
      );
  })();
})();
