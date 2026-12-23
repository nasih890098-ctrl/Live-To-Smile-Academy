(() => {
  const all = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Photo framing: if a frame would crop more than 15% of a photo, show the whole photo
  const photos = all('main img').filter(i => !i.closest('.brand,.team-intro-stamp,.hero-float,#lightbox,.hero-show'));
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
  if (calm || !('IntersectionObserver' in window)) return;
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

  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); seen.unobserve(e.target);
    // hand transitions back to hover effects once the entrance is done
    setTimeout(() => e.target.classList.remove('anim', 'in'), 1600);
  }), { rootMargin: '0px 0px -40px' });
  all('main h2,main section p,.pillar-card,.service-row,.about-pillars>div,.audience-grid>div,.contact-detail,.leader-card,.timeline-list article,.foundation-timeline-items article,.academy-level-card,.foundation-v6-program,.service-extra-grid article,.contact-route-links a,.stories-more-links a,.foundation-areas span,.contact-form label')
    .forEach(el => {
      el.classList.add('anim');
      el.style.setProperty('--d', `${[...el.parentElement.children].indexOf(el) % 6 * 90}ms`);
      seen.observe(el);
    });

  // Photo frames wipe open. The parent is watched because a fully clipped box never "intersects".
  const wipes = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll(':scope>.wipe').forEach(w => {
      w.classList.add('in');
      setTimeout(() => w.classList.remove('wipe', 'in'), 1300);
    });
    wipes.unobserve(e.target);
  }));
  all('.hero-main-photo,.home-academy-image,.home-community-image,.about-portrait,.motivation-image,.counselling-quiet-image,.foundation-v6-photo,.foundation-v6-image,.stories-hero-art')
    .forEach(el => { el.classList.add('wipe'); wipes.observe(el.parentElement); });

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
