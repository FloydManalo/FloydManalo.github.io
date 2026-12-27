/* The Certifications page: the fan of certificates with arrows, the large view, and the owner's edit form. */
(async () => {
  const $ = (s) => document.querySelector(s),
    mk = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  const safe = (u) =>
    /^(\/_blob\/[0-9a-f]{32}$|https:\/\/|assets\/[\w.\/-]+$)/.test(u || '') ? u : '';
  const editing = () => document.body.classList.contains('editing');
  const base = SITE.certificates.map((c) => ({ ...c }));
  let extra = [],
    front = 0,
    db = null,
    assets = null,
    owner = false;
  const all = () => [...base, ...extra];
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
  function zoom(c) {
    const ov = mk('div', 'ov'),
      b = mk('div', 'big'),
      im = mk('img');
    im.src = safe(c.image);
    im.alt = 'Certificate: ' + c.title;
    b.append(im);
    ov.append(b);
    ov.onclick = () => ov.remove();
    document.body.append(ov);
  }
  async function shrink(f) {
    const bmp = await createImageBitmap(f),
      s = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)),
      c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
    return new File([b], 'certificate.jpg', { type: 'image/jpeg' });
  }
  function editCert(it) {
    modal((box, close) => {
      box.append(mk('h2', null, it ? 'Edit certificate' : 'Add certificate'));
      const v = {},
        st = mk('small');
      [
        ['title', 'Certificate title', 120],
        ['kind', 'Type (for example Certificate of Achievement)', 80],
        ['issuer', 'Issued by', 80],
        ['date', 'Date', 30],
        ['verify', 'Verify link (optional, https://...)', 200],
      ].forEach(([k, l, m]) => {
        const lab = mk('label', null, l),
          i = mk('input');
        i.maxLength = m;
        i.value = it?.[k] || '';
        v[k] = i;
        lab.append(i);
        box.append(lab);
      });
      const fl = mk('label', null, 'Certificate image (JPG or PNG)'),
        file = mk('input');
      file.type = 'file';
      file.accept = 'image/*';
      fl.append(file);
      box.append(fl);
      const save = mk('button', 'yes', 'Save'),
        acts = mk('div', 'acts');
      acts.append(save);
      save.onclick = async () => {
        const o = {};
        for (const k in v) o[k] = v[k].value.trim();
        if (!o.title) {
          st.textContent = 'Add a title first.';
          return;
        }
        if (o.verify && !/^https:\/\//i.test(o.verify)) {
          st.textContent = 'The link must start with https://';
          return;
        }
        save.disabled = true;
        try {
          let image = it?.image || '';
          if (file.files[0]) {
            if (!assets) {
              st.textContent = 'Image uploads are not available here.';
              save.disabled = false;
              return;
            }
            image = (await assets.upload(await shrink(file.files[0]))).url;
          }
          if (!image) {
            st.textContent = 'Please choose the certificate image.';
            save.disabled = false;
            return;
          }
          await db.doc('items/' + (it?._id || Date.now())).set({
            sec: 'certificates',
            title: o.title,
            kind: o.kind,
            venue: o.issuer,
            date: o.date,
            url: o.verify,
            image,
            at: it?._at || Date.now(),
          });
          close();
        } catch (e) {
          st.textContent = 'Could not save. Please try again.';
          save.disabled = false;
        }
      };
      if (it) {
        const d = mk('button', null, 'Delete');
        d.onclick = () => {
          if (d.dataset.s)
            (window.SAVED ? SAVED.remove(db, it._id) : db.doc('items/' + it._id).delete())
              .then(close)
              .catch(() => {
                st.textContent = 'Could not delete.';
              });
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
  function render() {
    const sec = $('#certifications');
    if (!sec) return;
    sec.querySelectorAll('.three,.cfan,.ccap,.addcert').forEach((e) => e.remove());
    if (!sec.querySelector('.csub'))
      sec
        .querySelector('.sh')
        .after(mk('p', 'csub', 'Courses I have finished and events I have joined.'));
    const list = all(),
      N = list.length;
    front = Math.min(front, Math.max(0, N - 1));
    if (owner && editing()) {
      const b = mk('button', 'addbtn addcert', '+ Add certificate');
      b.onclick = () => editCert(null);
      sec.append(b);
    }
    const fan = mk('div', 'cfan'),
      cap = mk('div', 'ccap');
    fan.tabIndex = 0;
    fan.setAttribute('aria-label', 'Certificates. Use the arrow keys to browse.');
    const pos = (i) => {
      const r = (((i - front) % N) + N) % N;
      return r === 0 ? '0' : r === 1 ? '1' : r === N - 1 ? '-1' : 'x';
    };
    const cards = list.map((c, i) => {
      const f = mk('figure', 'cc' + (c._id ? ' mine' : '')),
        im = mk('img');
      im.src = safe(c.image);
      im.alt = 'Certificate: ' + c.title;
      im.loading = 'lazy';
      f.append(im);
      /* missing picture: show the title instead of a broken image */ im.onerror = () => {
        const d = mk('div', null, c.title + ' \u00b7 picture coming soon');
        d.style.cssText =
          'aspect-ratio:1.41;display:grid;place-items:center;padding:24px;box-sizing:border-box;text-align:center;font-weight:700;background:#0d1b3d;color:#fffffc';
        im.replaceWith(d);
      };
      f.onclick = () => {
        if (i === front) {
          if (owner && editing() && c._id) editCert(c);
          else zoom(c);
        } else {
          front = i;
          sync();
        }
      };
      fan.append(f);
      return f;
    });
    const prev = mk('button', null, '\u2190'),
      next = mk('button', null, '\u2192'),
      info = mk('div');
    prev.setAttribute('aria-label', 'Previous certificate');
    next.setAttribute('aria-label', 'Next certificate');
    prev.onclick = () => {
      front = (front - 1 + N) % N;
      sync();
    };
    next.onclick = () => {
      front = (front + 1) % N;
      sync();
    };
    cap.append(prev, info, next);
    fan.onkeydown = (e) => {
      if (e.key === 'ArrowRight') next.click();
      if (e.key === 'ArrowLeft') prev.click();
      if (e.key === 'Enter') cards[front].click();
    };
    /* phones: swipe left or right to change the certificate */
    let sx = null,
      sy = 0;
    fan.addEventListener(
      'touchstart',
      (e) => {
        sx = e.touches.length === 1 ? e.touches[0].clientX : null;
        sy = e.touches[0].clientY;
      },
      { passive: true },
    );
    fan.addEventListener('touchend', (e) => {
      if (sx === null || N < 2) return;
      const dx = e.changedTouches[0].clientX - sx,
        dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      if (e.cancelable) e.preventDefault(); /* a swipe is not a tap, so do not open the big view */
      (dx < 0 ? next : prev).click();
    });
    function sync() {
      cards.forEach((c, i) => (c.dataset.pos = pos(i)));
      const c = list[front];
      info.replaceChildren(
        mk('b', null, c.title || ''),
        mk('small', null, [c.kind, c.issuer, c.date].filter(Boolean).join(' \u00b7 ')),
      );
      if (safe(c.verify) && /^https:/.test(c.verify)) {
        const a = mk('a', null, 'Verify \u2197');
        a.href = c.verify;
        a.target = '_blank';
        a.rel = 'noopener';
        info.append(a);
      }
      prev.hidden = next.hidden = N < 2;
    }
    sec.append(fan, cap);
    sync();
  }
  render();
  try {
    db = window.claude && (await claude.use('db'));
    assets = window.claude && (await claude.use('assets'));
    const u = window.claude && (await claude.use('user'));
    owner = !!(u && (await u.isOwner()));
  } catch (e) {}
  if (!db) return;
  render();
  db.collection('items')
    .orderBy('at', 'asc')
    .limit(300)
    .onSnapshot(
      (s) => {
        extra = (window.SAVED ? SAVED.entries(s.docs) : s.docs)
          .map((d) => ({
            id: d.id,
            _id: d.id,
            _at: d.data().at,
            ...d.data(),
            issuer: d.data().venue,
            verify: d.data().url,
          }))
          .filter((i) => i.sec === 'certificates');
        if (window.SAVED) base.length = 0;
        render();
      },
      () => {},
    );
  let was = false;
  new MutationObserver(() => {
    if (editing() !== was) {
      was = editing();
      render();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
