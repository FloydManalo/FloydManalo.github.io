/* Page transition: a slow fade to black when switching pages, from the sidebar or from a button or link on a page. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    side = document.querySelector('aside');
  if (!side) return;
  const veil = document.createElement('div');
  veil.setAttribute('aria-hidden', 'true');
  veil.style.cssText =
    'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:50';
  document.body.append(veil);
  let busy = false;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('aside nav a[href^="#"],main a[href^="#"]');
    /* only links that open a page, and not while the owner is editing that button */
    if (!a || e.defaultPrevented || !pages.some((p) => '#' + p[0] === a.hash)) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || calm || !veil.animate) return;
    const now = location.hash || '#home';
    if (a.hash === now) return;
    e.preventDefault();
    if (busy) return;
    busy = true;
    side.classList.remove('open');
    window.pageSound && pageSound();
    veil.style.pointerEvents = 'auto';
    const inn = veil.animate(
      { opacity: [0, 1] },
      { duration: 450, easing: 'ease-in', fill: 'forwards' },
    );
    inn.onfinish = () => {
      location.hash = a.hash;
      /* draw the new page behind the black, wait for its images (4s at most), then reveal it */
      setTimeout(() => {
        const imgs = document.querySelectorAll(
          'main section:not([hidden]) img,main .stacks:not([hidden]) img',
        );
        (window.assetsReady ? assetsReady(imgs, 4000) : Promise.resolve()).then(() => {
          const out = veil.animate(
            { opacity: [1, 0] },
            { duration: 650, easing: 'ease-out', fill: 'forwards' },
          );
          inn.cancel();
          out.onfinish = () => {
            out.cancel();
            veil.style.pointerEvents = 'none';
            busy = false;
          };
        });
      }, 120);
    };
  });
})();
