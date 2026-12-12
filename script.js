const progress = document.querySelector('.scroll-progress');
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Ouvrir le menu' : 'Fermer le menu');
  navigation.classList.toggle('is-open', !isOpen);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Ouvrir le menu');
  navigation.classList.remove('is-open');
}));

let soundEnabled = false;
const soundButton = document.querySelector('.sound-toggle');
const jazzTrack = document.querySelector('#jazz-track');
jazzTrack.volume = 0.38;
soundButton.addEventListener('click', () => {
  if (soundEnabled) {
    jazzTrack.pause();
  } else {
    soundButton.querySelector('.sound-label').textContent = 'JAZZ…';
    jazzTrack.play().catch(() => {
      soundButton.setAttribute('aria-pressed', 'false');
      soundButton.setAttribute('aria-label', 'Le lecteur jazz n’a pas pu démarrer');
      soundButton.querySelector('.sound-label').textContent = 'JAZZ OFF';
    });
  }
});
jazzTrack.addEventListener('play', () => {
  soundEnabled = true;
  soundButton.setAttribute('aria-pressed', 'true');
  soundButton.setAttribute('aria-label', 'Mettre le jazz en pause');
  soundButton.querySelector('.sound-label').textContent = 'JAZZ ON';
});
jazzTrack.addEventListener('pause', () => {
  soundEnabled = false;
  soundButton.setAttribute('aria-pressed', 'false');
  soundButton.setAttribute('aria-label', 'Lancer le jazz');
  soundButton.querySelector('.sound-label').textContent = 'JAZZ OFF';
});

const filters = document.querySelectorAll('.filter-chip');
const jobs = document.querySelectorAll('.timeline-item');
filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filters.forEach(filter => {
    const active = filter === button;
    filter.classList.toggle('is-active', active);
    filter.setAttribute('aria-pressed', String(active));
  });
  jobs.forEach(job => job.classList.toggle('is-hidden', category !== 'all' && job.dataset.category !== category));
}));

document.querySelectorAll('.skill-card').forEach(card => card.addEventListener('click', () => {
  const open = card.getAttribute('aria-expanded') === 'true';
  card.setAttribute('aria-expanded', String(!open));
}));

const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    entry.target.querySelectorAll('[data-count]').forEach(counter => {
      const end = Number(counter.dataset.count);
      const start = performance.now();
      const duration = 1000;
      const tick = now => {
        const ratio = Math.min(1, (now - start) / duration);
        counter.firstChild.textContent = Math.round(end * (1 - Math.pow(1 - ratio, 3)));
        if (ratio < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.1 }) : null;
document.querySelectorAll('[data-reveal]').forEach(section => {
  if (revealObserver) revealObserver.observe(section);
  else section.classList.add('is-visible');
});

const portrait = document.querySelector('.portrait-scene');
if (portrait && window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  portrait.addEventListener('pointermove', event => {
    const bounds = portrait.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portrait.style.setProperty('--tilt-x', `${x * 7}deg`);
    portrait.style.setProperty('--tilt-y', `${-y * 7}deg`);
  });
  portrait.addEventListener('pointerleave', () => {
    portrait.style.setProperty('--tilt-x', '0deg');
    portrait.style.setProperty('--tilt-y', '0deg');
  });
}

const form = document.querySelector('#contact-form');
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = `Prise de contact — ${data.get('name')}`;
  const body = `Bonjour Sébastien,\n\n${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`;
  window.location.href = `mailto:walter.eeepc@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
