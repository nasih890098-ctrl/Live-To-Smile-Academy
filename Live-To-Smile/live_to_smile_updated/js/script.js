(() => {
  document.documentElement.classList.add('js-motion');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (menuButton && nav) {
    const closeMenu = () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      menuButton.classList.remove('is-open');
    };
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      menuButton.classList.toggle('is-open', open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Reveal sections only when motion is allowed and the browser supports IntersectionObserver.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  const form = document.querySelector('#appointment-form');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      const subject = encodeURIComponent('Counselling appointment enquiry — ' + (data.get('name') || 'Website enquiry'));
      const body = encodeURIComponent(
        'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') +
        '\nPhone: ' + data.get('phone') + '\nPreferred appointment: ' + data.get('mode') +
        '\nMessage: ' + (data.get('message') || 'Not provided')
      );
      const status = document.querySelector('#form-status');
      if (status) status.textContent = 'Your email app will open with the enquiry prepared. Please review and send it to complete your request.';
      window.location.href = 'mailto:livetosmile2020@gmail.com?subject=' + subject + '&body=' + body;
    });
  }

  document.querySelectorAll('.leader-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.leader-card');
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const open = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!open));
      if (panel) panel.hidden = open;
      if (card) card.classList.toggle('expanded', !open);
    });
  });

  // Accessible image viewer for the local Stories gallery.
  const lightbox = document.querySelector('#lightbox');
  const galleryButtons = [...document.querySelectorAll('[data-lightbox]')];
  if (lightbox && galleryButtons.length) {
    const image = lightbox.querySelector('figure img');
    const caption = lightbox.querySelector('figcaption');
    let active = 0;
    let previousFocus = null;
    const show = index => {
      active = (index + galleryButtons.length) % galleryButtons.length;
      const card = galleryButtons[active];
      image.src = card.dataset.lightbox;
      image.alt = card.querySelector('img')?.alt || 'Live to Smile gallery photograph';
      caption.textContent = card.dataset.caption || '';
    };
    const open = index => {
      previousFocus = document.activeElement;
      show(index);
      lightbox.hidden = false;
      document.body.classList.add('lightbox-open');
      lightbox.querySelector('.lightbox-close').focus();
    };
    const close = () => {
      lightbox.hidden = true;
      image.removeAttribute('src');
      document.body.classList.remove('lightbox-open');
      if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
    galleryButtons.forEach((button, index) => button.addEventListener('click', () => open(index)));
    lightbox.querySelector('.lightbox-close').addEventListener('click', close);
    lightbox.querySelector('.lightbox-prev').addEventListener('click', () => show(active - 1));
    lightbox.querySelector('.lightbox-next').addEventListener('click', () => show(active + 1));
    lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
    document.addEventListener('keydown', event => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') show(active - 1);
      if (event.key === 'ArrowRight') show(active + 1);
    });
  }

  // Reading progress under the header
  const progress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.querySelector('.site-header')?.style.setProperty('--scroll', max > 0 ? scrollY / max : 0);
  };
  addEventListener('scroll', progress, { passive: true });
  progress();

  // Seamless ticker: two identical halves, moved by exactly one half
  const track = document.querySelector('.ticker-line > div');
  if (track) {
    const unique = [...track.children].slice(0, 8);
    track.replaceChildren(...unique, ...unique.map(el => el.cloneNode(true)));
  }

  // Gallery photos "develop" as they come into view
  if ('IntersectionObserver' in window) {
    const developer = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('developed'); developer.unobserve(e.target); }
    }), { threshold: 0.2 });
    galleryButtons.forEach(b => developer.observe(b));
  } else galleryButtons.forEach(b => b.classList.add('developed'));

  // Keep keyboard focus inside the open photo viewer
  lightbox?.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...lightbox.querySelectorAll('button')];
    const i = controls.indexOf(document.activeElement);
    event.preventDefault();
    controls[(i + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
  });

  // Close the mobile menu when tapping outside it
  document.addEventListener('click', event => {
    if (nav?.classList.contains('open') && !event.target.closest('.site-header')) menuButton.click();
  });
})();

// Home convocation slideshow
(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const dots = document.querySelector('.dots');
  if (!slides.length || !dots) return;
  let now = 0, timer;
  const show = i => {
    now = i;
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === i));
  };
  const stop = () => clearInterval(timer);
  const play = () => {
    stop();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show((now + 1) % slides.length), 5000);
  };
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Show photo ${i + 1}`);
    b.addEventListener('click', () => { show(i); play(); });
    dots.append(b);
  });
  const box = dots.parentElement;
  box.addEventListener('pointerenter', stop);
  box.addEventListener('pointerleave', play);
  box.addEventListener('focusin', stop);
  show(0);
  play();
})();
