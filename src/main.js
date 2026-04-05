/* ═══════════════════════════════════════════════════════════════
   HURLY BURLY — main.js
   Nav · Scroll animations · Audio player · Video · Lightbox
══════════════════════════════════════════════════════════════════ */

import './style.css';

/* ─── Nav: sticky + mobile ────────────────────────────────────── */
const nav      = document.getElementById('site-nav');
const burger   = document.getElementById('navBurger');
const navLinks = document.getElementById('navLinks');
const allLinks = navLinks.querySelectorAll('.nav__link');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
  updateActiveLink();
}, { passive: true });

burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

navLinks.addEventListener('click', e => {
  if (e.target.closest('.nav__link')) {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  }
});

function updateActiveLink() {
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  allLinks.forEach(a => {
    const href = a.getAttribute('href');
    a.classList.toggle('active', href === `#${current}`);
  });
}

/* ─── Reveal on scroll (Intersection Observer) ────────────────── */
const revealEls = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

revealEls.forEach(el => observer.observe(el));

/* ─── Audio Player ────────────────────────────────────────────── */
const audio       = document.getElementById('audioEl');
const playBtn     = document.getElementById('playBtn');
const playIcon    = document.getElementById('playIcon');
const pauseIcon   = document.getElementById('pauseIcon');
const prevBtn     = document.getElementById('prevBtn');
const nextBtn     = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const progressFill= document.getElementById('progressFill');
const currentTimeEl = document.getElementById('currentTime');
const durationEl    = document.getElementById('duration');
const playerTitle   = document.getElementById('playerTitle');
const trackRows     = document.querySelectorAll('.track-row');

let currentIndex = -1;

function formatTime(sec) {
  if (isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function loadTrack(idx) {
  const row = trackRows[idx];
  if (!row) return;
  const src   = row.dataset.src;
  const title = row.dataset.title;

  // Remove playing class from all rows
  trackRows.forEach(r => r.classList.remove('playing'));
  row.classList.add('playing');

  currentIndex = idx;
  playerTitle.textContent = title;

  if (src) {
    audio.src = src;
    audio.play().catch(() => {});
    setPlaying(true);
  } else {
    // No direct audio src — show track selected but can't play
    playerTitle.textContent = `${title} — play on YouTube`;
    progressFill.style.width = '0%';
    currentTimeEl.textContent = '0:00';
    durationEl.textContent = '0:00';
    setPlaying(false);
  }
}

function setPlaying(state) {
  playIcon.style.display  = state ? 'none'  : 'block';
  pauseIcon.style.display = state ? 'block' : 'none';
}

playBtn.addEventListener('click', () => {
  if (currentIndex === -1) { loadTrack(0); return; }
  if (audio.paused) { audio.play(); setPlaying(true); }
  else              { audio.pause(); setPlaying(false); }
});

prevBtn.addEventListener('click', () => {
  const next = currentIndex <= 0 ? trackRows.length - 1 : currentIndex - 1;
  loadTrack(next);
});

nextBtn.addEventListener('click', () => {
  const next = (currentIndex + 1) % trackRows.length;
  loadTrack(next);
});

trackRows.forEach((row, idx) => {
  row.addEventListener('click', () => loadTrack(idx));
  row.querySelector('.track-row__play').addEventListener('click', e => {
    e.stopPropagation();
    loadTrack(idx);
  });
});

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = `${pct}%`;
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  const next = (currentIndex + 1) % trackRows.length;
  loadTrack(next);
});

audio.addEventListener('pause', () => setPlaying(false));
audio.addEventListener('play',  () => setPlaying(true));

progressBar.addEventListener('click', e => {
  if (!audio.duration) return;
  const rect = progressBar.getBoundingClientRect();
  const pct  = (e.clientX - rect.left) / rect.width;
  audio.currentTime = pct * audio.duration;
});

/* ─── Video overlay ───────────────────────────────────────────── */
const videoOverlay = document.getElementById('videoOverlay');
const videoPlayBtn = document.getElementById('videoPlayBtn');
const youtubeFrame = document.getElementById('youtubeFrame');

if (videoPlayBtn) {
  videoPlayBtn.addEventListener('click', () => {
    youtubeFrame.src = youtubeFrame.dataset.src;
    youtubeFrame.style.display = 'block';
    videoOverlay.classList.add('hidden');
  });
}

/* ─── Gallery Lightbox ────────────────────────────────────────── */
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const photoItems    = document.querySelectorAll('.photo-item');

photoItems.forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

/* ─── Newsletter form (client-side) ───────────────────────────── */
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input[type="email"]');
    const btn   = newsletterForm.querySelector('button');
    btn.textContent = '✓ Subscribed!';
    btn.disabled = true;
    input.value = '';
    setTimeout(() => {
      btn.textContent = 'Subscribe';
      btn.disabled = false;
    }, 3000);
  });
}

/* ─── Booking form ────────────────────────────────────────────── */
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  bookingForm.addEventListener('submit', e => {
    // Let mailto: handle it, but also provide feedback
    const btn = document.getElementById('submitBtn');
    btn.textContent = '✓ Opening your email app…';
    setTimeout(() => { btn.textContent = 'Send Enquiry'; }, 3000);
  });
}
