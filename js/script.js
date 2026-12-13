// ============================================================
// Noor Abuzinadah - Portfolio scripts
// 1) Dark/light mode toggle (remembers your choice)
// 2) Name scramble effect in the hero
// 3) Typewriter roles
// 4) Scroll reveal animations
// 5) Mobile menu
// ============================================================

document.documentElement.classList.add('js');

// ---- 1) Theme toggle ----
// localStorage can throw on file:// pages in some browsers (Safari),
// so every access is wrapped - the rest of the page must never break.
const themeToggle = document.getElementById('themeToggle');
let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
setTheme(savedTheme || (systemDark ? 'dark' : 'light'));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  if (!reducedMotion.matches) {
    // brief cross-fade of all colors so the switch itself feels smooth
    document.documentElement.classList.add('theme-anim');
    setTimeout(() => document.documentElement.classList.remove('theme-anim'), 650);
    // replay the entrance of whatever is on screen, so the new theme
    // gets the same transitions as a fresh scroll-through
    const onScreen = revealEls.filter(el => {
      const r = el.getBoundingClientRect();
      return el.classList.contains('visible') && r.bottom > 0 && r.top < window.innerHeight;
    });
    document.documentElement.classList.add('no-anim');
    onScreen.forEach(el => el.classList.remove('visible'));
    void document.documentElement.offsetWidth; // force reflow so the reset registers
    setTimeout(() => {
      document.documentElement.classList.remove('no-anim');
      onScreen.forEach(el => revealSection(el));
    }, 50);
  }
  setTheme(next);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀' : '☾';
}

// ---- 2) Name scramble ----
// Letters resolve one by one out of random symbols, then it replays
// every few seconds. Change data-text on the h1 to change the name.
const scrambleEl = document.getElementById('scramble');
const scrambleChars = '^]{+_*#@$%&/<>';
function scramble(target) {
  const finalText = target.dataset.text;
  let frame = 0;
  const total = 26;
  const timer = setInterval(() => {
    frame++;
    const settled = Math.floor((frame / total) * finalText.length);
    let out = '';
    for (let i = 0; i < finalText.length; i++) {
      out += finalText[i] === ' ' || i < settled ? finalText[i] : scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
    }
    target.textContent = out;
    if (frame >= total) clearInterval(timer);
  }, 45);
}
if (!reducedMotion.matches) {
  scramble(scrambleEl);
  setInterval(() => { if (!reducedMotion.matches) scramble(scrambleEl); }, 9000);
}

// ---- 3) Typewriter ----
// Edit this list to change the rotating roles.
const roles = [
  'an Aspiring AI Engineer',
  'a Computer Science Student',
  'a Data & AI Explorer',
  'a UI/UX Design Enthusiast'
];
const typeEl = document.getElementById('typewriter');
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
  const word = roles[roleIndex];
  charIndex += deleting ? -1 : 1;
  typeEl.textContent = word.slice(0, charIndex);
  let delay = deleting ? 45 : 85;
  if (!deleting && charIndex === word.length) { delay = 1700; deleting = true; }
  else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
  setTimeout(type, delay);
}
type();

// ---- 4) Scroll reveal ----
// Sections animate in as you scroll to them, with their inner items
// (cards, timeline entries, icons) following one by one. Uses a plain
// scroll check so it works the same in Chrome, Safari and Firefox.
// Delays are set inline per item and cleared right after, so hover
// effects stay instant afterwards. Animations play once per page load;
// switching dark/light mode does not replay them.
const revealEls = [...document.querySelectorAll('.reveal')];
const staggerSelector = '#projects .gallery .card, #education .education-grid .card, #experience .timeline article, #skills .icon-cloud img, #credentials .credential, #contact .btn';
function revealSection(sec) {
  sec.classList.add('visible');
  if (reducedMotion.matches) return;
  sec.querySelectorAll(staggerSelector).forEach((item, i) => {
    const delay = 120 + i * 70;
    item.style.transitionDelay = delay + 'ms';
    setTimeout(() => { item.style.transitionDelay = '0ms'; }, delay + 750);
  });
}
function checkReveal() {
  const trigger = window.innerHeight * 0.88;
  revealEls.forEach(el => {
    if (!el.classList.contains('visible') && el.getBoundingClientRect().top < trigger) {
      revealSection(el);
    }
  });
}
window.addEventListener('scroll', checkReveal, { passive: true });
window.addEventListener('resize', checkReveal);
checkReveal();

// ---- 5) Mobile menu ----
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = '☰';
}));

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Play the certificate entrance once; never hide the gallery if JS is off.
const certificateGallery = document.querySelector('.certificate-gallery');
if (certificateGallery && 'IntersectionObserver' in window && !reducedMotion.matches) {
  const galleryObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    certificateGallery.classList.add('gallery-entered');
    galleryObserver.disconnect();
  }, { threshold: 0.12 });
  galleryObserver.observe(certificateGallery);
}
