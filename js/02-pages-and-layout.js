/* Builds the pages. It turns the information in 01-config.js into the sidebar menu and the page sections,
   and route() shows the right page for the address (for example #projects). */
const pages = [
  ['home', 'Home', 'house'],
  ['about', 'About', 'user'],
  ['blog', 'Blog', 'newspaper'],
  ['projects', 'Projects', 'folder-open'],
  ['experience', 'Experience', 'briefcase'],
  ['certifications', 'Certifications', 'award'],
  ['contact', 'Contact', 'mail'],
];
const link = ([id, name, icon]) => `<a href="#${id}"><i data-lucide="${icon}"></i>${name}</a>`;
document.querySelector('nav').innerHTML = pages.map(link).join('');
const head = (t, id, more) =>
  `<header class="sh"><h2>${t}</h2>${more ? `<a href="#${id}">${more} →</a>` : ''}</header>`;
const sec = (id, title, more, body) =>
  `<section class="snip" id="${id}">${head(title, id, more)}${body}</section>`;
const posts = SITE.blog
  .map(
    (b) =>
      `<article class="post"><h3>${esc(b.title)}<time>${esc(b.date)}</time></h3><p>${esc(b.summary)}</p></article>`,
  )
  .join('');
const proj = SITE.projects
  .map(
    (p, i) =>
      `<article class="card" data-i="${i}" tabindex="0"><small>${esc(p.tag)}</small><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p></article>`,
  )
  .join('');
const chips = SITE.stack.map((c) => `<span>${esc(c)}</span>`).join('');
const certs = SITE.certificates
  .map(
    (c) =>
      `<article class="box"><div class="thumb">${c.image ? `<img src="${esc(c.image)}" alt="">` : 'JPG'}</div><h3>${esc(c.title)}</h3><small>${esc(c.issuer)}</small>${c.verify ? `<small><a href="${esc(c.verify)}" target="_blank" rel="noopener">‹ VERIFY ›</a></small>` : '<small>‹ VERIFY ›</small>'}</article>`,
  )
  .join('');
const recs = SITE.recommendations
  .map(
    (r) =>
      `<article class="box rec"><b>”</b><p>${esc(r.quote)}</p><hr><h3>${esc(r.name)}</h3><small>${esc(r.role)}</small></article>`,
  )
  .join('');
const levels =
  '00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000021000000000000000000000000001113121111111213132111121121411111111211110';
const gh = `<div class="graph" role="img" aria-label="GitHub contributions in the last year">${[...levels].map((l) => `<i class="l${l}"></i>`).join('')}</div><p class="note">96 contributions in the year to Dec 19, 2026 · snapshot, not live · <a href="https://github.com/FloydManalo" target="_blank" rel="noopener">View profile ↗</a></p>`;
const extra = [
  ['experience', 'Experience', ''],
  [
    'contact',
    'Contact',
    `<p>Open to questions, collaborations and opportunities.</p><p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p><p><a href="https://github.com/${esc(SITE.github)}" target="_blank" rel="noopener">GitHub ↗</a></p>`,
  ],
];
document
  .querySelector('main')
  .insertAdjacentHTML(
    'beforeend',
    sec('blog', '<i data-lucide="newspaper"></i>Blog', 'All posts', posts) +
      sec(
        'projects',
        '<i data-lucide="folder-open"></i>Projects',
        'All projects',
        `<div class="fan">${proj}</div>`,
      ) +
      `<section class="snip" id="organizations"><header class="sh"><h2><i data-lucide="briefcase"></i>Experience</h2><a href="#experience">All experience →</a></header><h4>STACK</h4><div class="chips">${chips}</div></section>` +
      sec(
        'certifications',
        '<i data-lucide="award"></i>Certifications',
        'All certifications',
        `<div class="three">${certs}</div>`,
      ) +
      sec('github', '<i data-lucide="github"></i>GitHub', 'Full activity', gh) +
      extra
        .map(
          ([id, t, x]) =>
            `<section class="snip extra" id="${id}">${head(t, id)}<p>${x}</p></section>`,
        )
        .join('') +
      '<footer>© 2026 Floyd Manalo <span><a href="mailto:floyd.manalo.27@gmail.com">Email</a> <a href="https://github.com/FloydManalo" target="_blank" rel="noopener">GitHub</a></span></footer>',
  );
const cards = [...document.querySelectorAll('.card')];
function front(n) {
  cards.forEach((c, i) => (c.dataset.pos = (i - n + 3) % 3));
}
cards.forEach((c, i) => (c.onclick = c.onfocus = () => front(i)));
front(0);
const side = document.querySelector('aside');
document.getElementById('menu').onclick = () => side.classList.toggle('open');
side.addEventListener('click', (e) => {
  if (e.target.closest('a')) side.classList.remove('open');
});
document.documentElement.dataset.theme = 'dark'; // the site is dark only
function route() {
  const id = pages.some((p) => p[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  document
    .querySelectorAll('main section, main .stacks')
    .forEach((s) => (s.hidden = id === 'home' ? s.classList.contains('extra') : s.id !== id));
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.hash === '#' + id));
  scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', route);
route();
window.lucide && lucide.createIcons();
