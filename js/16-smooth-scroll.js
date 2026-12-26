/* Ice-glide scrolling: the page eases toward where the wheel is pointing and keeps gliding for a moment after you stop. */
(function () {
  if (
    matchMedia('(prefers-reduced-motion:reduce)').matches ||
    !matchMedia('(pointer:fine)').matches
  )
    return;
  document.documentElement.style.scrollBehavior = 'auto';
  let target = 0,
    cur = 0,
    last = 0,
    run = false,
    t0 = 0;
  let limit = 0;
  function frame(now) {
    const dt = Math.min(64, now - t0 || 16.7);
    t0 = now;
    if (Math.abs(scrollY - last) > 1.5) {
      cur = target = scrollY;
    }
    const k = 1 - Math.pow(1 - 0.1, dt / 16.67);
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.4) cur = target;
    scrollTo({ top: cur, behavior: 'instant' });
    last = scrollY;
    if (cur !== target) requestAnimationFrame(frame);
    else run = window.gliding = false;
  }
  function inner(el, dy) {
    while (el && el !== document.body && el !== document.documentElement) {
      if (
        el.scrollHeight > el.clientHeight + 1 &&
        /(auto|scroll)/.test(getComputedStyle(el).overflowY) &&
        ((dy < 0 && el.scrollTop > 0) ||
          (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1))
      )
        return true;
      el = el.parentElement;
    }
    return false;
  }
  addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.defaultPrevented || document.querySelector('.ov,#chatov.open,#guide'))
        return;
      let dy = e.deltaY;
      if (Math.abs(e.deltaX) > Math.abs(dy)) return;
      if (e.deltaMode === 1) dy *= 32;
      else if (e.deltaMode === 2) dy *= innerHeight;
      if (inner(e.target, dy)) return;
      e.preventDefault();
      if (!run) {
        cur = target = scrollY;
        last = scrollY;
        limit = document.documentElement.scrollHeight - innerHeight;
      }
      const notch = e.wheelDeltaY && e.wheelDeltaY % 120 === 0;
      target = Math.max(0, Math.min(limit, target + dy * (notch ? 2.2 : 1.1)));
      if (!run) {
        run = window.gliding = true;
        t0 = performance.now();
        requestAnimationFrame(frame);
      }
    },
    { passive: false },
  );
})();
