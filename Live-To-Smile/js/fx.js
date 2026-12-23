(() => {
  const all = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Photo framing: if a frame would crop more than 15% of a photo, show the whole photo
  const photos = all('main img').filter(i => !i.closest('.brand,.team-intro-stamp,.hero-float,#lightbox,.hero-show,.service-photo-banner'));
  const fit = img => {
    const w = img.clientWidth, h = img.clientHeight;
    if (!img.naturalWidth || !w || !h) return;
    const a = img.naturalWidth / img.naturalHeight, b = w / h;
    const whole = 1 - Math.min(a, b) / Math.max(a, b) > 0.15;
    img.classList.toggle('fit-whole', whole);
    img.parentElement.classList.toggle('fit-frame', whole);
    if (whole) img.parentElement.style.setProperty('--photo', `url("${img.currentSrc || img.src}")`);
  };
  const sizes = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  photos.forEach(i => { sizes.observe(i); i.addEventListener('load', () => fit(i)); });

  // Click a photo to see it full size (links and buttons keep their own action)
  const zoom = document.createElement('dialog');
  zoom.className = 'zoom';
  zoom.innerHTML = '<button aria-label="Close photo">×</button><img alt="">';
  document.body.append(zoom);
  zoom.addEventListener('click', () => zoom.close());
  photos.filter(i => !i.closest('a,button')).forEach(i => {
    i.classList.add('zoomable');
    i.tabIndex = 0;
    const open = () => { const big = zoom.querySelector('img'); big.src = i.src; big.alt = i.alt; zoom.showModal(); };
    i.addEventListener('click', open);
    i.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
  });

  const header = document.querySelector('.site-header');
  addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 20), { passive: true });
  if (calm) return;
  document.documentElement.classList.add('fx-on');

  // Headline words rise one by one
  let n = 0;
  const split = node => [...node.childNodes].forEach(c => {
    if (c.nodeType === 1) return split(c);
    if (c.nodeType !== 3) return;
    c.replaceWith(...c.textContent.split(/(\s+)/).map(t => {
      if (!t.trim()) return document.createTextNode(t);
      const s = document.createElement('span');
      s.className = 'word'; s.textContent = t; s.style.setProperty('--w', n++);
      return s;
    }));
  });
  all('main h1').forEach(split);

  const items = all('main h2,main section p,.pillar-card,.service-row,.about-pillars>div,.audience-grid>div,.contact-detail,.leader-card,.timeline-list article,.foundation-timeline-items article,.academy-level-card,.foundation-v6-program,.service-extra-grid article,.contact-route-links a,.stories-more-links a,.foundation-areas span,.contact-form label');
  const photosIn = all('.hero-main-photo,.home-academy-image,.home-community-image,.about-portrait,.motivation-image,.counselling-quiet-image,.foundation-v6-photo,.foundation-v6-image,.stories-hero-art,.service-photo-banner>img');
  photosIn.forEach(el => el.classList.add('wipe'));

  // On screen at load: play right away. Below the fold: progress is tied to scroll position.
  let below = [];
  [...items, ...photosIn].forEach(el => {
    const col = [...el.parentElement.children].indexOf(el) % 4;
    if (el.getBoundingClientRect().top < innerHeight) {
      el.style.setProperty('--d', `${col * 70}ms`);
      el.classList.add('enter');
      el.addEventListener('animationend', e => { if (e.target === el) el.classList.remove('enter', 'wipe'); });
    } else below.push({ el, col, wipe: el.classList.contains('wipe') });
  });
  let queued = false;
  const paint = () => {
    queued = false;
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    below.forEach(({ el, col, wipe }) => {
      const top = el.getBoundingClientRect().top;
      let p = (innerHeight - top - col * 30) / (innerHeight * 0.28);
      p = Math.min(1, Math.max(0, p, 1 - left / 200));
      if (wipe) el.style.clipPath = p < 1 ? `inset(0 0 ${(1 - p) * 100}% 0)` : '';
      else {
        el.style.opacity = p < 1 ? p : '';
        el.style.translate = p < 1 ? `0 ${(1 - p) * 40}px` : '';
      }
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
  // keyboard users must never land on faded content
  addEventListener('focusin', e => {
    below = below.filter(({ el }) => {
      if (!el.contains(e.target)) return true;
      el.style.opacity = el.style.translate = el.style.clipPath = '';
      return false;
    });
  });
  paint();

  if (!matchMedia('(pointer: fine)').matches) return;
  all('.pillar-card,.leader-card,.academy-level-card,.contact-detail,.service-extra-grid article').forEach(el => {
    el.classList.add('tilt');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
      el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`);
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  });
  all('.page-hero,.team-intro,.academy-hero-v4').forEach(el => {
    el.classList.add('glow');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
})();
document.documentElement.classList.remove('boot');
