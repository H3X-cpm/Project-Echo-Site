/* ===== Year in footer ===== */
document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());

/* ===== Nav scroll effect ===== */
const nav = document.getElementById('nav');
let lastScroll = 0;
window.addEventListener('scroll', () => {
  if (window.scrollY > 20) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
}, { passive: true });

/* ===== Mobile menu ===== */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ===== Cursor glow (desktop only) ===== */
const cursorGlow = document.getElementById('cursorGlow');
if (cursorGlow && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let cx = 0, cy = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
  });
  function animateCursor() {
    cx += (tx - cx) * 0.15;
    cy += (ty - cy) * 0.15;
    cursorGlow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
}

/* ===== Reveal on scroll ===== */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealEls.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

/* ===== Parallax orbs on hero ===== */
const heroOrbs = document.querySelectorAll('.hero-orbs span');
if (heroOrbs.length) {
  window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    heroOrbs.forEach((orb, i) => {
      const depth = (i + 1) * 0.4;
      orb.style.transform += '';
      orb.style.setProperty('--px', `${x * depth}px`);
      orb.style.setProperty('--py', `${y * depth}px`);
    });
  });
}

/* ===== Notify form ===== */
const notifyForm = document.getElementById('notifyForm');
if (notifyForm) {
  notifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('email');
    const msg = document.getElementById('formMessage');
    const email = emailInput.value.trim();

    msg.className = 'form-message';
    msg.textContent = '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = 'Please enter a valid email address.';
      msg.classList.add('show', 'error');
      return;
    }

    // If using Netlify Forms, this will POST correctly.
    // Otherwise it saves to localStorage as a graceful fallback.
    const isNetlify = notifyForm.hasAttribute('data-netlify');

    try {
      if (isNetlify) {
        const formData = new FormData(notifyForm);
        await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(formData).toString()
        });
      } else {
        // Local fallback — store in localStorage so it "works" during dev
        const saved = JSON.parse(localStorage.getItem('echo_notify') || '[]');
        saved.push({ email, at: Date.now() });
        localStorage.setItem('echo_notify', JSON.stringify(saved));
      }
      msg.textContent = "You're on the list! We'll email you when Echo drops. 🎮";
      msg.classList.add('show', 'success');
      emailInput.value = '';
    } catch (err) {
      msg.textContent = 'Something went wrong. Try again.';
      msg.classList.add('show', 'error');
    }
  });
}

/* ===== Games catalog (populates #gamesGrid) ===== */
const GAMES = [
  {
    id: 'echo-001',
    title: 'NEON DRIFT',
    category: 'Racing',
    cover: 'assets/images/game-echo001.jpg',
    status: 'In Dev'
  },
  {
    id: 'echo-002',
    title: 'DUNGEON LOOP',
    category: 'Roguelike',
    cover: 'assets/images/game-echo002.jpg',
    status: 'In Dev'
  },
  {
    id: 'echo-003',
    title: 'STARFALL',
    category: 'Adventure',
    cover: 'assets/images/game-echo003.jpg',
    status: 'In Dev'
  },
  {
    id: 'echo-004',
    title: 'VOID RUNNER',
    category: 'Action',
    cover: 'assets/images/game-echo004.jpg',
    status: 'In Dev'
  },
  {
    id: 'echo-005',
    title: 'PIXEL HAVEN',
    category: 'Indie',
    cover: 'assets/images/game-echo005.jpg',
    status: 'In Dev'
  },
  {
    id: 'echo-006',
    title: 'MECH ARENA',
    category: 'Fighting',
    cover: 'assets/images/game-echo006.jpg',
    status: 'In Dev'
  }
];

const gamesGrid = document.getElementById('gamesGrid');
if (gamesGrid) {
  gamesGrid.innerHTML = GAMES.map(game => `
    <article class="game-card reveal" data-category="${game.category}">
      <div class="game-cover" style="background-image:url('${game.cover}')">
        <span class="game-status-badge">${game.status}</span>
      </div>
      <div class="game-info">
        <h3>${game.title}</h3>
        <p class="game-cat">${game.category}</p>
        <button class="game-btn" disabled>Coming Soon</button>
      </div>
    </article>
  `).join('');

  // Re-observe new reveal elements
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    gamesGrid.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    gamesGrid.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  }
}

/* ===== Smooth anchor scrolling for in-page links ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

/* ===== Console signature ===== */
console.log('%cPROJECT ECHO', 'font-size:24px;font-weight:900;background:linear-gradient(90deg,#ff2d95,#ffd166);-webkit-background-clip:text;color:transparent;');
console.log('%cIn development. Not out yet.', 'color:#b8a8d1;font-size:12px;');
