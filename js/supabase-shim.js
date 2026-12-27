/* Connects the portfolio to Supabase when it is NOT running inside claude.ai.
   It gives the page the same three helpers it already uses: db, user and assets.
   Needs: window.SUPABASE_CONFIG = { url, key }  (the public "anon" key) and the supabase-js script loaded first. */
(function () {
  if (window.claude) return; // inside claude.ai: nothing to do
  const cfg = window.SUPABASE_CONFIG;
  if (!cfg || !cfg.url || !cfg.key || !window.supabase) return; // not configured: the page shows "chat not available"
  const sb = window.supabase.createClient(cfg.url, cfg.key);
  const INSERT_ONLY = ['chat', 'recSubmissions', 'comments', 'waves']; // visitors may only add rows to these

  function watch(col, fetchRows, cb, err) {
    // load once, then reload when the table changes
    let timer;
    const run = async () => {
      try {
        cb(await fetchRows());
      } catch (e) {
        if (err) err(e);
      }
    };
    const reload = () => {
      clearTimeout(timer);
      timer = setTimeout(run, 150);
    };
    run();
    const ch = sb
      .channel('w-' + col + '-' + Math.random().toString(36).slice(2))
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'docs', filter: 'col=eq.' + col },
        reload,
      )
      /* Supabase can't apply the col filter to deletes, so listen for deletes separately */
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'docs' }, reload)
      .subscribe();
    return () => sb.removeChannel(ch);
  }
  const wrap = (rows) => ({ docs: rows.map((r) => ({ id: r.id, data: () => r.data })) });

  const db = {
    collection(col) {
      let dir = 'asc',
        n = 100;
      const q = {
        orderBy(_field, d) {
          dir = d || 'asc';
          return q;
        },
        limit(x) {
          n = x;
          return q;
        },
        onSnapshot(cb, err) {
          return watch(
            col,
            async () => {
              const { data, error } = await sb
                .from('docs')
                .select('id,data')
                .eq('col', col)
                .order('at', { ascending: dir === 'asc' })
                .limit(n);
              if (error) throw error;
              return wrap(data);
            },
            cb,
            err,
          );
        },
      };
      return q;
    },
    /* reactions go through a database function that only lets you change your own */
    async react(target, emoji, secret) {
      const { error } = await sb.rpc('react', { target, emoji, secret });
      if (error) throw error;
    },
    doc(path) {
      const i = path.indexOf('/'),
        col = path.slice(0, i),
        id = path.slice(i + 1);
      return {
        onSnapshot(cb, err) {
          return watch(
            col,
            async () => {
              const { data, error } = await sb
                .from('docs')
                .select('id,data')
                .eq('col', col)
                .eq('id', id)
                .maybeSingle();
              if (error) throw error;
              return { exists: !!data, data: () => (data ? data.data : {}) };
            },
            cb,
            err,
          );
        },
        async set(obj) {
          const row = { col, id, data: obj, at: obj.at || Date.now() };
          const r = INSERT_ONLY.includes(col)
            ? await sb.from('docs').insert(row)
            : await sb.from('docs').upsert(row);
          if (r.error) throw r.error;
        },
        async delete() {
          const r = await sb.from('docs').delete().eq('col', col).eq('id', id).select();
          if (r.error) throw r.error;
          if (!r.data || !r.data.length) throw new Error('Not allowed'); // blocked by the rules, or already gone
        },
      };
    },
  };
  const user = {
    async isOwner() {
      const {
        data: { session },
      } = await sb.auth.getSession();
      if (!session) return false;
      const { data } = await sb.rpc('is_owner');
      return data === true;
    },
  };
  const assets = {
    async upload(file) {
      const ext = ((file.type || 'image/jpeg').split('/')[1] || 'jpg').replace('jpeg', 'jpg');
      const path = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      const { error } = await sb.storage
        .from('site')
        .upload(path, file, { contentType: file.type, cacheControl: '31536000' });
      if (error) throw error;
      return { id: path, url: sb.storage.from('site').getPublicUrl(path).data.publicUrl };
    },
  };
  window.claude = { use: async (name) => ({ db, user, assets })[name] };

  /* Step two of the owner login: the 6-digit code from an authenticator app.
     The database also checks for it (see is_owner), so skipping this window gives no access. */
  async function twoFactor() {
    const { data: list, error: listError } = await sb.auth.mfa.listFactors();
    if (listError) return;
    let id = list.totp[0] && list.totp[0].id,
      setup = null;
    if (!id) {
      // first time: set up the app
      for (const f of list.all) await sb.auth.mfa.unenroll({ factorId: f.id }); // clear half-finished tries
      const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp' });
      if (error) return;
      id = data.id;
      setup = data.totp;
    }
    const ov = document.createElement('div'),
      box = document.createElement('div');
    ov.className = 'ov';
    box.className = 'obox';
    ov.append(box);
    document.body.append(ov);
    const h = document.createElement('h2');
    h.textContent = setup ? 'Set up 2FA' : 'Enter your 2FA code';
    box.append(h);
    if (setup) {
      const tip = document.createElement('small');
      tip.textContent =
        'Scan this with your authenticator app, or type in this key: ' + setup.secret;
      const qr = document.createElement('img');
      qr.src = setup.qr_code;
      qr.alt = '2FA QR code';
      qr.style.cssText = 'width:180px;height:180px;background:#fff;padding:8px;align-self:center';
      box.append(qr, tip);
    }
    const input = document.createElement('input');
    input.inputMode = 'numeric';
    input.maxLength = 6;
    input.placeholder = '6-digit code';
    input.autocomplete = 'one-time-code';
    const go = document.createElement('button');
    go.className = 'yes';
    go.textContent = 'Verify';
    const note = document.createElement('small');
    go.onclick = async () => {
      go.disabled = true;
      const { error } = await sb.auth.mfa.challengeAndVerify({
        factorId: id,
        code: input.value.trim(),
      });
      if (!error) {
        location.reload();
        return;
      }
      note.textContent = 'That code did not work. Try the newest one.';
      go.disabled = false;
    };
    input.onkeydown = (e) => {
      if (e.key === 'Enter') go.click();
    };
    box.append(input, go, note);
  }

  /* What the secret door (32-secret-door.js) needs: is the owner signed in, email a one-time link, sign out. */
  window.ownerAuth = {
    async signedIn() {
      const { data } = await sb.auth.getSession();
      return !!data.session;
    },
    async checkAnswers(first, second) {
      const { data, error } = await sb.rpc('check_owner_answers', { first, second });
      return error ? 'error' : data; // 'ok', 'no' or 'wait'
    },
    async sendLink(email) {
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname },
      });
      return !error;
    },
    async signOut() {
      await sb.auth.signOut();
      location.reload();
    },
  };
  addEventListener('load', async () => {
    if (!(await window.ownerAuth.signedIn())) return;
    const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (data && data.currentLevel !== 'aal2') twoFactor(); // signed in by email but no code yet
  });
})();
