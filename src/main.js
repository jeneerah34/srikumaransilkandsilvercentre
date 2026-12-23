import './style.css';
import { translations } from './i18n.js';

const WHATSAPP_NUMBER = '918122551709';

let currentLang = 'en';
let selectedCityIndex = 0;

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function renderList(containerId, items) {
  const el = document.getElementById(containerId);
  if (!el || !Array.isArray(items)) return;
  el.innerHTML = '';
  items.forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    el.appendChild(li);
  });
}

function renderSteps(steps) {
  const grid = document.getElementById('stepsGrid');
  if (!grid) return;
  const cards = grid.querySelectorAll('.thread-step');
  steps.forEach((step, index) => {
    const card = cards[index];
    if (!card) return;
    const badge = card.querySelector('.thread-node');
    const title = card.querySelector('.step-title');
    const desc = card.querySelector('.step-desc');
    if (badge) badge.textContent = step.num;
    if (title) title.textContent = step.title;
    if (desc) desc.textContent = step.desc;
  });
}

function renderPillars(pillars) {
  const grid = document.getElementById('pillarsGrid');
  if (!grid) return;
  const cards = grid.querySelectorAll('.trust-point-item');
  pillars.forEach((pillar, index) => {
    const card = cards[index];
    if (!card) return;
    const title = card.querySelector('.pillar-title');
    const desc = card.querySelector('.pillar-desc');
    if (title) title.textContent = pillar.title;
    if (desc) desc.textContent = pillar.desc;
  });
}

function updateCityPickupAction(t) {
  const cities = t.pickup.cities;
  const cityName = cities[selectedCityIndex] || cities[0];
  const btn = document.getElementById('cityPickupBtn');
  const btnText = document.getElementById('cityPickupBtnText');
  if (btnText) {
    btnText.textContent = `${t.pickup.cityCta} ${cityName}`;
  }
  if (btn) {
    btn.href = buildWhatsAppUrl(`${t.pickup.cityWaPrefix} ${cityName}.`);
  }
}

function renderCities(t) {
  const container = document.getElementById('cityChips');
  if (!container) return;
  container.innerHTML = '';

  t.pickup.cities.forEach((city, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `city-chip${idx === selectedCityIndex ? ' active' : ''}`;
    btn.textContent = city;
    btn.setAttribute('aria-pressed', idx === selectedCityIndex ? 'true' : 'false');
    btn.addEventListener('click', () => {
      selectedCityIndex = idx;
      renderCities(translations[currentLang]);
      updateCityPickupAction(translations[currentLang]);
    });
    container.appendChild(btn);
  });

  updateCityPickupAction(t);
}

function applyLanguage(lang) {
  currentLang = translations[lang] ? lang : 'en';
  const t = translations[currentLang];

  document.documentElement.lang = currentLang;

  // Update all [data-i18n] elements
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = getNestedValue(t, key);
    if (typeof val === 'string') {
      el.textContent = val;
    }
  });

  // Update category bullet lists
  renderList('sareeItemsList', t.categories.saree.items);
  renderList('silverItemsList', t.categories.silver.items);

  // Update steps & why-us pillars
  renderSteps(t.steps.list);
  renderPillars(t.whyUs.pillars);

  // Update interactive city chips & pickup CTA
  renderCities(t);

  // Update dedicated WhatsApp enquiry links for Sarees & Silver
  const sareeWaUrl = buildWhatsAppUrl(t.categories.saree.waMsg);
  const silverWaUrl = buildWhatsAppUrl(t.categories.silver.waMsg);

  document.querySelectorAll('.wa-saree-link').forEach((link) => {
    link.href = sareeWaUrl;
  });
  document.querySelectorAll('.wa-silver-link').forEach((link) => {
    link.href = silverWaUrl;
  });

  // Update toggle button states
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const isActive = btn.getAttribute('data-lang') === currentLang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  try {
    localStorage.setItem('sk_lang', currentLang);
  } catch {
    // Ignore storage restriction
  }
}

function initLanguageSwitcher() {
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLang = btn.getAttribute('data-lang');
      if (targetLang && targetLang !== currentLang) {
        applyLanguage(targetLang);
      }
    });
  });

  let savedLang = 'en';
  try {
    const stored = localStorage.getItem('sk_lang');
    if (stored === 'ta' || stored === 'en') {
      savedLang = stored;
    }
  } catch {
    // Ignore
  }
  applyLanguage(savedLang);
}

function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mobileNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    nav.hidden = isOpen;
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      nav.hidden = true;
    });
  });
}

function initHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function init3DTilt() {
  const scene = document.getElementById('hero3dScene');
  const card = document.getElementById('hero3dCard');
  const sheen = document.getElementById('zariSheen');
  if (!scene || !card) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const applyTilt = (clientX, clientY) => {
    const rect = scene.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const rotateY = (nx - 0.5) * 9;
    const rotateX = -(ny - 0.5) * 7;

    card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    if (sheen) {
      sheen.style.setProperty('--sheen-x', `${(nx * 100).toFixed(1)}%`);
      sheen.style.setProperty('--sheen-y', `${(ny * 100).toFixed(1)}%`);
    }
  };

  const resetTilt = () => {
    scene.classList.remove('is-tilting');
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  };

  scene.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    scene.classList.add('is-tilting');
    applyTilt(e.clientX, e.clientY);
  });

  scene.addEventListener('pointerleave', resetTilt);

  // Follow finger drag gently on mobile touchscreens
  scene.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) {
        scene.classList.add('is-tilting');
        applyTilt(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  scene.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length === 1) {
        applyTilt(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  scene.addEventListener('touchend', resetTilt, { passive: true });
}

function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

function initScrollEffects() {
  const timeline = document.getElementById('stepsGrid');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    // 1. Dynamic Temple Gold thread progress on scroll
    if (timeline) {
      const rect = timeline.getBoundingClientRect();
      const viewH = window.innerHeight || 800;
      const start = viewH * 0.78;
      const total = rect.height + viewH * 0.25;
      const progress = Math.max(0.08, Math.min(1, (start - rect.top) / total));
      timeline.style.setProperty('--thread-progress', progress.toFixed(3));
    }

    // 2. Scroll-spy active nav underline
    const scrollPos = window.scrollY + 140;
    let activeId = '';
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        activeId = `#${sec.id}`;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === activeId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initPhotoModal() {
  const modal = document.getElementById('photoModal');
  const backdrop = document.getElementById('photoModalBackdrop');
  const closeBtn = document.getElementById('photoModalClose');
  const modalImg = document.getElementById('photoModalImg');
  const modalTitle = document.getElementById('photoModalTitle');
  const modalWaBtn = document.getElementById('photoModalWaBtn');
  if (!modal || !modalImg || !modalTitle || !modalWaBtn) return;

  const openModal = (src, title, type) => {
    modalImg.src = src;
    modalImg.alt = title;
    modalTitle.textContent = title;
    const t = translations[currentLang];
    const prefix =
      currentLang === 'ta'
        ? `வணக்கம் ஸ்ரீ குமரன் சில்க் அண்ட் சில்வர் சென்டர்! (${title}) விற்க விரும்புகிறேன். விலை மதிப்பீடு தெரிவிக்கவும்.`
        : `Vanakkam Sri Kumaran Silk and Silver Centre! I would like to sell: ${title}. Please guide me with the evaluation.`;
    modalWaBtn.href = buildWhatsAppUrl(prefix || (type === 'silver' ? t.categories.silver.waMsg : t.categories.saree.waMsg));
    modalWaBtn.textContent =
      currentLang === 'ta' ? 'வாட்ஸ்அப்பில் விலை அறியவும்' : 'Enquire on WhatsApp';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-preview-title]').forEach((el) => {
    el.addEventListener('click', () => {
      const img = el.querySelector('img');
      if (!img) return;
      openModal(
        img.getAttribute('src'),
        el.getAttribute('data-preview-title') || '',
        el.getAttribute('data-preview-type') || 'saree'
      );
    });
  });

  if (backdrop) backdrop.addEventListener('click', closeModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}

async function initReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;

  try {
    const res = await fetch('./data/reviews.json');
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data.reviews) ? data.reviews : [];

    grid.innerHTML = '';
    list.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'review-card';

      const stars = document.createElement('div');
      stars.className = 'review-stars';
      const count = Math.max(1, Math.min(5, Number(item.rating) || 5));
      stars.textContent = '★'.repeat(count) + '☆'.repeat(5 - count);
      stars.setAttribute('aria-label', `${count} out of 5 stars`);
      card.appendChild(stars);

      const comment = document.createElement('p');
      comment.className = 'review-comment';
      comment.textContent = `“${item.comment || ''}”`;
      card.appendChild(comment);

      if (item.photo) {
        const img = document.createElement('img');
        img.className = 'review-photo';
        img.src = item.photo.startsWith('/') ? `.${item.photo}` : item.photo;
        img.alt = `${item.name || 'Customer'} item photo`;
        img.loading = 'lazy';
        card.appendChild(img);
      }

      const author = document.createElement('div');
      author.className = 'review-author';
      const strong = document.createElement('strong');
      strong.textContent = item.name || '';
      const city = document.createElement('span');
      city.textContent = item.city || '';
      author.appendChild(strong);
      author.appendChild(city);
      card.appendChild(author);

      grid.appendChild(card);
    });
  } catch {
    // Keep silent if offline/unavailable
  }
}

function initNetlifyIdentity() {
  if (window.netlifyIdentity) {
    window.netlifyIdentity.on('init', (user) => {
      if (!user) {
        window.netlifyIdentity.on('login', () => {
          document.location.href = '/admin/';
        });
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  initLanguageSwitcher();
  initMobileMenu();
  initHeaderScroll();
  init3DTilt();
  initScrollReveal();
  initScrollEffects();
  initPhotoModal();
  initReviews();
  initNetlifyIdentity();
});
