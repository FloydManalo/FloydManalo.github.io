/* Reveal effect for the certificate pictures, kept from an earlier design. It only runs where that older layout is used. */
(function () {
  const looks = [
    'linear-gradient(150deg,#0b1f5c,#5b3fd1 50%,#ff6f91)',
    'linear-gradient(150deg,#06534a,#27b36a 50%,#ffd23f)',
    'linear-gradient(150deg,#6b1036,#e8503a 50%,#ffc233)',
  ];
  document.querySelectorAll('#certifications .box').forEach((box, i) => {
    const t = box.querySelector('.thumb'),
      img = t.querySelector('img');
    const art = img
      ? img.outerHTML
      : `<span style="font-size:34px">\u2726</span><b>${box.querySelector('h3').textContent}</b>`;
    const bg = `style="background:${looks[i % 3]}"`;
    t.innerHTML = `<div class="layer blue" ${bg}>${art}</div><div class="layer full" ${bg}>${art}</div>`;
    t.tabIndex = 0;
    const edge = [];
    for (let k = 0; k <= 20; k++) edge.push(`${k * 5}% ${Math.random() * 1.4}%`);
    for (let k = 1; k <= 20; k++) edge.push(`${100 - Math.random() * 1.8}% ${k * 5}%`);
    for (let k = 19; k >= 0; k--) edge.push(`${k * 5}% ${100 - Math.random() * 1.4}%`);
    for (let k = 19; k > 0; k--) edge.push(`${Math.random() * 1.8}% ${k * 5}%`);
    t.style.clipPath = `polygon(${edge.join(',')})`;
    t.onpointerenter = (e) => {
      const r = t.getBoundingClientRect(),
        f = t.lastChild;
      f.style.setProperty('--x', ((e.clientX - r.left) / r.width) * 100 + '%');
      f.style.setProperty('--y', ((e.clientY - r.top) / r.height) * 100 + '%');
    };
  });
})();
