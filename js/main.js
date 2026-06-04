/* ═══════════════════════════════════════════════════════════════
   NJI DURELL PORTFOLIO — MAIN JAVASCRIPT
   ═══════════════════════════════════════════════════════════════ */

const API_BASE = '/api';

/* ── Preloader ──────────────────────────────────────────────────── */
const preloader = document.getElementById('preloader');

window.addEventListener('load', () => {
  preloader.classList.add('is-done');
  // Remove from DOM after animation completes so it can't block clicks
  preloader.addEventListener('animationend', () => preloader.remove(), { once: true });
});

/* ── Footer year ────────────────────────────────────────────────── */
const footerYear = document.getElementById('footerYear');
if (footerYear) footerYear.textContent = new Date().getFullYear();

/* ── Navbar scroll behaviour ────────────────────────────────────── */
const navbar = document.getElementById('navbar');

const handleNavbarScroll = () => {
  navbar.classList.toggle('is-scrolled', window.scrollY > 60);
};

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll(); // set initial state

/* ── Mobile navigation ──────────────────────────────────────────── */
const hamburgerBtn  = document.getElementById('hamburgerBtn');
const mobileNav     = document.getElementById('mobileNav');
const mobileNavClose = document.getElementById('mobileNavClose');

const openMobileNav = () => {
  mobileNav.classList.add('is-open');
  mobileNav.setAttribute('aria-hidden', 'false');
  hamburgerBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
};

const closeMobileNav = () => {
  mobileNav.classList.remove('is-open');
  mobileNav.setAttribute('aria-hidden', 'true');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

hamburgerBtn.addEventListener('click', openMobileNav);
mobileNavClose.addEventListener('click', closeMobileNav);

// Close when a nav link is clicked
mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
  link.addEventListener('click', closeMobileNav);
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
    closeMobileNav();
    hamburgerBtn.focus();
  }
});

/* ── Scroll-reveal animations (IntersectionObserver) ────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target); // animate once only
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal, .reveal-scale').forEach(el => {
  revealObserver.observe(el);
});

/* ── Smooth scroll for anchor links ─────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ── Project cards ──────────────────────────────────────────────── */
const projectsGrid  = document.getElementById('projects-grid');
const projectsEmpty = document.getElementById('projectsEmpty');

const createProjectCard = (project) => {
  const card = document.createElement('article');
  card.className = 'project-card reveal-scale';

  // Preview image or placeholder
  const imgMarkup = project.previewImageUrl
    ? `<img
        class="project-card__preview"
        src="${escapeHtml(project.previewImageUrl)}"
        alt="${escapeHtml(project.title)} preview"
        loading="lazy"
        onerror="this.parentElement.innerHTML = placeholderMarkup()"
      />`
    : `<div class="project-card__preview project-card__preview--placeholder">
        ${placeholderSVG()}
      </div>`;

  // External link icon SVG
  const externalIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    <polyline points="15 3 21 3 21 9"/>
    <line x1="10" y1="14" x2="21" y2="3"/>
  </svg>`;

  card.innerHTML = `
    ${imgMarkup}
    <div class="project-card__body">
      <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
      ${project.description
        ? `<p class="project-card__desc">${escapeHtml(project.description)}</p>`
        : ''}
      <a
        class="project-card__link"
        href="${escapeHtml(project.url)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit ${escapeHtml(project.title)}"
      >
        Visit Site ${externalIcon}
      </a>
    </div>
  `;

  return card;
};

const loadProjects = async () => {
  try {
    const res  = await fetch(`${API_BASE}/projects`);
    const json = await res.json();

    // Remove skeleton loaders
    projectsGrid.querySelectorAll('.project-skeleton').forEach(s => s.remove());
    projectsGrid.setAttribute('aria-busy', 'false');

    if (!json.success || !json.data.length) {
      projectsEmpty.hidden = false;
      return;
    }

    const fragment = document.createDocumentFragment();
    json.data.forEach((project, i) => {
      const card = createProjectCard(project);
      // Stagger delay capped at 6 classes
      const delayClass = `delay-${Math.min(i + 1, 6)}`;
      card.classList.add(delayClass);
      fragment.appendChild(card);
    });

    projectsGrid.appendChild(fragment);

    // Observe the newly added cards
    projectsGrid.querySelectorAll('.reveal-scale').forEach(el => {
      revealObserver.observe(el);
    });
  } catch {
    // API unreachable — silently show empty state rather than crashing
    projectsGrid.querySelectorAll('.project-skeleton').forEach(s => s.remove());
    projectsEmpty.hidden = false;
  }
};

loadProjects();

/* ── Motion preference ──────────────────────────────────────────── */
const prefersReducedMotion =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Scroll progress bar ────────────────────────────────────────── */
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  const updateProgress = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    scrollProgress.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

/* ── Ambient cursor glow (desktop, pointer-fine only) ───────────── */
const cursorGlow = document.getElementById('cursorGlow');
if (cursorGlow && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  let gx = 0, gy = 0, cx = 0, cy = 0, raf = null;
  const render = () => {
    cx += (gx - cx) * 0.12;
    cy += (gy - cy) * 0.12;
    cursorGlow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    raf = Math.abs(gx - cx) > 0.5 || Math.abs(gy - cy) > 0.5 ? requestAnimationFrame(render) : null;
  };
  window.addEventListener('pointermove', (e) => {
    gx = e.clientX; gy = e.clientY;
    cursorGlow.style.opacity = '1';
    if (!raf) raf = requestAnimationFrame(render);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { cursorGlow.style.opacity = '0'; });
}

/* ── Hero role rotator (typewriter) ─────────────────────────────── */
const rotator = document.getElementById('roleRotator');
if (rotator) {
  const roles = [
    'scalable web systems',
    'secure REST APIs',
    'clean architectures',
    'seamless experiences',
  ];
  if (prefersReducedMotion) {
    // Static: just cycle text without typing animation
    let r = 0;
    setInterval(() => { r = (r + 1) % roles.length; rotator.textContent = roles[r]; }, 3000);
  } else {
    let roleIdx = 0, charIdx = 0, deleting = false;
    const tick = () => {
      const word = roles[roleIdx];
      charIdx += deleting ? -1 : 1;
      rotator.textContent = word.slice(0, charIdx);
      let delay = deleting ? 45 : 95;
      if (!deleting && charIdx === word.length) { delay = 1800; deleting = true; }
      else if (deleting && charIdx === 0) { deleting = false; roleIdx = (roleIdx + 1) % roles.length; delay = 350; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 1200);
  }
}

/* ── Stat count-up (on first reveal) ────────────────────────────── */
const countEls = document.querySelectorAll('[data-count]');
if (countEls.length) {
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || '';
    if (prefersReducedMotion) { el.textContent = `${target}${suffix}`; return; }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { animateCount(entry.target); countObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  countEls.forEach((el) => countObserver.observe(el));
}

/* ── Skill-card spotlight (pointer-tracked glow) ────────────────── */
if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.skill-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

/* ── Magnetic buttons ───────────────────────────────────────────── */
if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = 0.32;
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * strength;
      const y = (e.clientY - rect.top - rect.height / 2) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ── Helpers ────────────────────────────────────────────────────── */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function placeholderSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>`;
}

function placeholderMarkup() {
  return `<div class="project-card__preview project-card__preview--placeholder">
    ${placeholderSVG()}
  </div>`;
}
