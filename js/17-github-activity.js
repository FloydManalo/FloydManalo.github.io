/* GitHub: no sidebar page, home only. The squares are live: each visit asks a free public service for your
   contributions (it refreshes about once an hour). If that fails, github-activity.json is used instead. */
(function () {
  document.querySelector('nav a[href="#github"]')?.remove();
  const gi = pages.findIndex((p) => p[0] === 'github');
  if (gi > -1) pages.splice(gi, 1);
  const sec = document.getElementById('github');
  if (!sec) return;
  const url = 'https://github.com/' + SITE.github;
  const more = sec.querySelector('.sh a');
  if (more) {
    more.href = url;
    more.target = '_blank';
    more.rel = 'noopener';
    more.textContent = 'View on GitHub \u2197';
  }
  function show(levels, total, when) {
    const g = sec.querySelector('.graph'),
      n = sec.querySelector('.note');
    if (!g || !n) return;
    g.replaceChildren(
      ...[...levels].map((l) => {
        const i = document.createElement('i');
        i.className = 'l' + l;
        return i;
      }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'View profile \u2197';
    n.replaceChildren(total + ' contributions in the last year \u00b7 ' + when + ' \u00b7 ', a);
  }
  const json = (r) => (r.ok ? r.json() : Promise.reject());
  const live = () =>
    fetch(
      'https://github-contributions-api.jogruber.de/v4/' +
        encodeURIComponent(SITE.github) +
        '?y=last',
      { signal: AbortSignal.timeout(8000) },
    )
      .then(json)
      .then((d) => {
        let days = d.contributions;
        if (!Array.isArray(days) || days.length < 300) throw 0;
        /* each column is one week, so start on a Sunday */
        const first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
        if (first) days = days.slice(7 - first);
        const levels = days.map((x) => Math.max(0, Math.min(4, x.level | 0))).join('');
        const total = Number(d.total && d.total.lastYear);
        if (!Number.isFinite(total)) throw 0;
        show(levels, total, 'live from GitHub');
      });
  const saved = () =>
    fetch('github-activity.json', { cache: 'no-store' })
      .then(json)
      .then((d) => {
        if (!d || typeof d.levels !== 'string' || !/^[0-4]+$/.test(d.levels)) return;
        const day = { month: 'short', day: 'numeric', year: 'numeric' };
        show(
          d.levels,
          Number(d.total) || 0,
          'updated ' + new Date(d.updated).toLocaleDateString('en', day),
        );
      });
  live()
    .catch(saved)
    .catch(() => {});
})();
