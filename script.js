const progress = document.querySelector('.scroll-progress');
const reduceMotion = () => document.documentElement.dataset.motion === 'reduced';
const finePointer = window.matchMedia('(pointer: fine)').matches;
const motionToggle = document.querySelector('.motion-toggle');
const syncMotionToggle = () => {
  const enabled = !reduceMotion();
  motionToggle.setAttribute('aria-pressed', String(enabled));
  motionToggle.setAttribute('aria-label', enabled ? 'Désactiver les animations' : 'Activer les animations');
  motionToggle.querySelector('.motion-label').textContent = enabled ? 'ANIMATIONS ON' : 'ANIMATIONS OFF';
};
syncMotionToggle();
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
const journey = document.querySelector('.journey');
const timeline = document.querySelector('.timeline');
const storyPrev = document.querySelector('.story-prev');
const storyNext = document.querySelector('.story-next');
const storyPause = document.querySelector('.story-pause');
const storyViewToggle = document.querySelector('.story-view-toggle');
const storyCurrent = document.querySelector('.story-current');
const storyTotal = document.querySelector('.story-total');
const storyTrackFill = document.querySelector('.story-track-fill');
const storyStatus = document.querySelector('.story-status');
let activeStoryIndex = 0;
let storyAutoTimer = null;
let storyInView = false;
let storyPausedByUser = false;

const visibleStories = () => Array.from(jobs).filter(job => !job.classList.contains('is-hidden'));
const resetStoryTimer = () => {
  window.clearTimeout(storyAutoTimer);
  if (reduceMotion() || !finePointer || !window.matchMedia('(min-width: 721px)').matches || !storyInView || storyPausedByUser || !journey.classList.contains('is-carousel') || document.hidden) return;
  storyAutoTimer = window.setTimeout(() => {
    setActiveStory(activeStoryIndex + 1);
    resetStoryTimer();
  }, 6200);
};

motionToggle.addEventListener('click', () => {
  document.documentElement.dataset.motion = reduceMotion() ? 'full' : 'reduced';
  try { localStorage.setItem('sw-motion', document.documentElement.dataset.motion); } catch {}
  syncMotionToggle();
  resetStoryTimer();
});

function setActiveStory(nextIndex) {
  const stories = visibleStories();
  if (!stories.length) return;
  activeStoryIndex = (nextIndex + stories.length) % stories.length;

  jobs.forEach(job => {
    job.classList.remove('is-current', 'is-before', 'is-after', 'is-away');
    const position = stories.indexOf(job);
    if (position === -1) {
      job.setAttribute('aria-hidden', 'true');
      job.setAttribute('inert', '');
      return;
    }
    if (!journey.classList.contains('is-carousel')) {
      job.removeAttribute('aria-hidden');
      job.removeAttribute('inert');
      return;
    }

    let offset = position - activeStoryIndex;
    if (offset > stories.length / 2) offset -= stories.length;
    if (offset < -stories.length / 2) offset += stories.length;
    const state = offset === 0 ? 'is-current' : offset === -1 ? 'is-before' : offset === 1 ? 'is-after' : 'is-away';
    job.classList.add(state);
    job.setAttribute('aria-hidden', String(offset !== 0));
    if (offset === 0) job.removeAttribute('inert');
    else job.setAttribute('inert', '');
  });

  storyCurrent.textContent = String(activeStoryIndex + 1).padStart(2, '0');
  storyTotal.textContent = String(stories.length).padStart(2, '0');
  storyTrackFill.style.setProperty('--story-progress', String((activeStoryIndex + 1) / stories.length));
  const currentTitle = stories[activeStoryIndex].querySelector('h3')?.textContent?.trim();
  storyStatus.textContent = `Expérience ${activeStoryIndex + 1} sur ${stories.length} : ${currentTitle || ''}`;
}

filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filters.forEach(filter => {
    const active = filter === button;
    filter.classList.toggle('is-active', active);
    filter.setAttribute('aria-pressed', String(active));
  });
  jobs.forEach(job => job.classList.toggle('is-hidden', category !== 'all' && job.dataset.category !== category));
  setActiveStory(0);
  resetStoryTimer();
}));

storyPrev.addEventListener('click', () => { setActiveStory(activeStoryIndex - 1); resetStoryTimer(); });
storyNext.addEventListener('click', () => { setActiveStory(activeStoryIndex + 1); resetStoryTimer(); });
storyViewToggle.addEventListener('click', () => {
  const carouselEnabled = journey.classList.toggle('is-carousel');
  storyViewToggle.setAttribute('aria-pressed', String(carouselEnabled));
  storyViewToggle.innerHTML = carouselEnabled
    ? 'Voir le parcours en liste <span aria-hidden="true">↘</span>'
    : 'Revenir au carrousel 3D <span aria-hidden="true">↗</span>';
  timeline.setAttribute('aria-roledescription', carouselEnabled ? 'carrousel' : 'liste');
  setActiveStory(activeStoryIndex);
  resetStoryTimer();
});

storyPause.addEventListener('click', () => {
  storyPausedByUser = !storyPausedByUser;
  storyPause.setAttribute('aria-pressed', String(storyPausedByUser));
  storyPause.setAttribute('aria-label', storyPausedByUser ? 'Reprendre le carrousel' : 'Mettre le carrousel en pause');
  storyPause.textContent = storyPausedByUser ? '▶' : 'Ⅱ';
  resetStoryTimer();
});

timeline.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); setActiveStory(activeStoryIndex - 1); resetStoryTimer(); }
  if (event.key === 'ArrowRight') { event.preventDefault(); setActiveStory(activeStoryIndex + 1); resetStoryTimer(); }
});

let storyPointerStart = null;
timeline.addEventListener('pointerdown', event => { storyPointerStart = event.clientX; });
timeline.addEventListener('pointerup', event => {
  if (storyPointerStart === null) return;
  const delta = event.clientX - storyPointerStart;
  storyPointerStart = null;
  if (Math.abs(delta) < 48) return;
  setActiveStory(activeStoryIndex + (delta < 0 ? 1 : -1));
  resetStoryTimer();
});
timeline.addEventListener('pointercancel', () => { storyPointerStart = null; });

setActiveStory(0);
if ('IntersectionObserver' in window) {
  const storyVisibilityObserver = new IntersectionObserver(entries => {
    storyInView = entries[0].isIntersecting;
    resetStoryTimer();
  }, { threshold: .35 });
  storyVisibilityObserver.observe(journey);
} else {
  storyInView = true;
  resetStoryTimer();
}
document.addEventListener('visibilitychange', resetStoryTimer);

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
      if (reduceMotion()) {
        counter.firstChild.textContent = end;
        return;
      }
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
if (portrait && finePointer) {
  portrait.addEventListener('pointermove', event => {
    if (reduceMotion()) return;
    const bounds = portrait.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portrait.style.setProperty('--tilt-x', `${x * 11}deg`);
    portrait.style.setProperty('--tilt-y', `${-y * 11}deg`);
    portrait.style.setProperty('--pointer-x', `${(x + 0.5) * 100}%`);
    portrait.style.setProperty('--pointer-y', `${(y + 0.5) * 100}%`);
    portrait.style.setProperty('--tag-x', `${x * 13}px`);
    portrait.style.setProperty('--tag-y', `${y * 10}px`);
    portrait.style.setProperty('--note-x', `${x * -7}px`);
    portrait.style.setProperty('--note-y', `${y * -5}px`);
    portrait.style.setProperty('--spark-x', `${x * -12}px`);
    portrait.style.setProperty('--spark-y', `${y * -12}px`);
  });
  portrait.addEventListener('pointerleave', () => {
    portrait.style.setProperty('--tilt-x', '0deg');
    portrait.style.setProperty('--tilt-y', '0deg');
  });
}

const hero = document.querySelector('.hero');
if (hero && finePointer) {
  hero.addEventListener('pointermove', event => {
    if (reduceMotion()) return;
    const bounds = hero.getBoundingClientRect();
    hero.style.setProperty('--hero-glow-x', `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
    hero.style.setProperty('--hero-glow-y', `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--hero-glow-x', '50%');
    hero.style.setProperty('--hero-glow-y', '45%');
  });
}

if (hero) {
  let heroScrollFrame = 0;
  const updateHeroDepth = () => {
    heroScrollFrame = 0;
    if (reduceMotion()) return;
    const bounds = hero.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -bounds.top / bounds.height));
    hero.style.setProperty('--hero-drift', `${progress * 28}px`);
    hero.style.setProperty('--hero-scale', String(1 - progress * .045));
  };
  window.addEventListener('scroll', () => {
    if (heroScrollFrame) return;
    heroScrollFrame = requestAnimationFrame(updateHeroDepth);
  }, { passive: true });
}

if ('IntersectionObserver' in window) {
  const entranceObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('motion-visible');
      entranceObserver.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -5% 0px' });
  const entranceTargets = document.querySelectorAll(
    '.intro-content > *, .stat-row > div, .timeline-item, .highlight-card, .skill-card, .quality-cloud span, .education-item, .education-certs, .contact-top, .contact h2, .contact-grid > *'
  );
  entranceTargets.forEach((element, index) => {
    element.classList.add('motion-reveal');
    element.style.setProperty('--motion-delay', `${(index % 5) * 75}ms`);
    entranceObserver.observe(element);
  });
}

if (finePointer) {
  document.querySelectorAll('.highlight-card, .skill-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (reduceMotion()) return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty('--spot-x', `${(x + 0.5) * 100}%`);
      card.style.setProperty('--spot-y', `${(y + 0.5) * 100}%`);
      card.style.setProperty('--tilt-x', `${-y * 3.2}deg`);
      card.style.setProperty('--tilt-y', `${x * 3.2}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  document.querySelectorAll('.magnetic-button').forEach(button => {
    button.addEventListener('pointermove', event => {
      if (reduceMotion()) return;
      const bounds = button.getBoundingClientRect();
      button.style.setProperty('--mag-x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 7}px`);
      button.style.setProperty('--mag-y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * 7}px`);
    });
    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--mag-x', '0px');
      button.style.setProperty('--mag-y', '0px');
    });
  });
}

const form = document.querySelector('#contact-form');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton.querySelector('.form-submit-label');
  const status = document.querySelector('#form-status');
  const payload = Object.fromEntries(new FormData(form).entries());
  payload._subject = `Message portfolio — ${payload.name}`;
  payload._replyto = payload.email;

  submitButton.disabled = true;
  submitLabel.textContent = 'Envoi en cours…';
  status.textContent = 'Envoi en cours…';

  try {
    const response = await fetch('https://formsubmit.co/ajax/walter.eeepc@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || String(result.success).toLowerCase() !== 'true') {
      throw new Error('La soumission a échoué.');
    }
    form.reset();
    status.textContent = 'Message envoyé, merci ! Sébastien pourra vous répondre à l’adresse indiquée.';
  } catch {
    status.textContent = 'L’envoi n’a pas abouti. Réessayez ou écrivez directement à walter.eeepc@gmail.com.';
  } finally {
    submitButton.disabled = false;
    submitLabel.textContent = 'Envoyer mon message';
  }
});
