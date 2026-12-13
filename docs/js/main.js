// vidashbyOS entry point: boot and welcome sequence, routing, and glue
// between the desktop, dock, windows and notifications.
import { h, env, bus, anim, wait } from './util.js';
import { session, seenKinds } from './prefs.js';
import { initWindowLayer, openApp as wmOpen, openKeys } from './wm.js';
import { initDock, showDock, replayDock } from './dock.js';
import { initDesktop, animateIconsIn } from './desktop.js';
import { initNotifications, notify, setGate, setReady } from './notify.js';
import { DATA } from './data.js';

const os = document.getElementById('os');
const windowsLayer = document.getElementById('windows');

// ------------------------------------------------------------------ routing
const DOC_FOLDERS = DATA.folders;

export function routeTarget(pathname) {
  let p = decodeURIComponent(pathname || '/').toLowerCase();
  p = p.replace(/\/index\.html?$/, '').replace(/\/+$/, '') || '/';
  if (p === '/') return null;
  if (p === '/about') return ['about', {}];
  if (p === '/resume') return ['doc', { slug: 'resume', title: 'Résumé' }];
  if (p === '/projects') return ['projects', {}];
  if (p === '/certifications') return ['certifications', {}];
  const m = p.match(/^\/(projects|certifications)\/([a-z0-9-]+)$/);
  if (m && DOC_FOLDERS[m[1]].includes(m[2])) return ['doc', { slug: m[2], title: `${m[2]}.md` }];
  return null;
}

function open(key, params = {}) {
  const p = { ...params };
  if (key === 'doc' && p.slug && !p.src) p.src = `/readmes/${p.slug}.md`;
  return wmOpen(key, p);
}

// ------------------------------------------------------------------ notifications glue
const EXPLORE = ['about', 'browser', 'projects', 'certifications'];
const explored = new Set();
bus.on('win-open', ({ key }) => {
  if (EXPLORE.includes(key)) {
    if (!explored.size) setTimeout(() => notify('firstApp'), 600);
    explored.add(key);
    if (explored.size === EXPLORE.length) notify('explorer');
  }
  if (key === 'terminal') notify('terminal');
});
bus.on('notify', (kind) => notify(kind));
bus.on('refresh', () => {
  animateIconsIn();
  replayDock();
  fadeWindowsIn();
});

function fadeWindowsIn() {
  windowsLayer.classList.add('shown');
  anim(windowsLayer, [{ opacity: 0 }, { opacity: 1 }], { duration: env.reduced ? 50 : 350, delay: env.reduced ? 0 : 400, easing: env.reduced ? 'linear' : 'ease-out' })
    .then((a) => a?.cancel?.());
}

// ------------------------------------------------------------------ boot
function setPhase(p) {
  os.dataset.phase = p;
}

async function bootSequence() {
  const boot = document.getElementById('boot');
  const bar = boot.querySelector('.boot-fill');
  const sr = boot.querySelector('.boot-sr');
  const R = env.reduced;

  setPhase('hidden');
  await wait(R ? 50 : 100);
  setPhase('booting');
  sr.textContent = 'Starting up';
  const ms = R ? 50 : 2500;
  bar.style.transition = `width ${ms}ms linear`;
  void bar.offsetWidth;
  bar.style.width = '100%';
  setTimeout(() => { sr.textContent = 'Loading desktop'; }, ms / 2);
  await wait(ms + (R ? 0 : 60));

  // welcome
  setPhase('welcome');
  anim(boot, [{ opacity: 1 }, { opacity: 0 }], { duration: R ? 50 : 400 }).then(() => { boot.hidden = true; });
  anim(document.getElementById('surface'), [{ opacity: 0 }, { opacity: 1 }], { duration: R ? 50 : 600 }).then((a) => a?.cancel?.());
  await showWelcome();
}

function showWelcome() {
  const R = env.reduced;
  const P = DATA.profile;
  const head = h('div.welcome-head', 'Step inside ', h('span.grad', 'vidashbyOS'));
  const sub = h('p.welcome-sub', h('span.welcome-prompt', '>'), ' ', P.tagline);
  const hint = h('p.welcome-hint', 'click anywhere to continue');
  const el = h('div.welcome', { role: 'status', 'aria-live': 'polite' }, head, sub, hint);
  os.append(el);
  anim(head, R ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: R ? 100 : 750, easing: R ? 'linear' : 'cubic-bezier(.3,1.6,.5,1)' });
  anim(sub, R ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
    { duration: R ? 100 : 500, delay: R ? 0 : 400, easing: 'ease-out' });
  anim(hint, [{ opacity: 0 }, { opacity: 1 }], { duration: R ? 100 : 400, delay: R ? 0 : 900 });

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      anim(el, [{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: R ? 'none' : 'blur(20px)' }], { duration: R ? 50 : 600, easing: 'ease-in' })
        .then(() => el.remove());
      resolve();
    };
    const timer = setTimeout(finish, R ? 1250 : 2500);
    el.addEventListener('click', finish);
  });
}

function curtainUp({ autoAbout }) {
  setPhase('complete');
  animateIconsIn();
  showDock({ animate: true });
  fadeWindowsIn();
  session.markBooted();
  setReady();

  // Order the "welcome" kinds ahead of every other notification (first visit).
  let welcomeKind = null;
  let delay = 0;
  if (!seenKinds.has('welcome')) { welcomeKind = 'welcome'; delay = 1500; }
  else if (!seenKinds.has('welcomeBack')) { welcomeKind = 'welcomeBack'; delay = 1200; }
  if (welcomeKind) {
    setGate(new Promise((resolve) => setTimeout(() => { notify(welcomeKind, { bypassGate: true }); resolve(); }, delay)));
  }

  if (autoAbout) {
    setTimeout(() => { if (!openKeys().length) open('about'); }, env.reduced ? 0 : 800);
  }
}

async function start() {
  initWindowLayer(windowsLayer);
  initNotifications(document.getElementById('notifications'));
  initDesktop({
    wallpaper: document.getElementById('wallpaper'),
    desktop: document.getElementById('desktop'),
    overlayRoot: document.getElementById('overlays'),
    open,
  });
  initDock(document.getElementById('dock'), (key) => open(key));

  const target = routeTarget(location.pathname);
  if (target) open(target[0], target[1]);

  // The 404 page is the same shell. A path that only differs in case or a
  // trailing slash still opens its window; anything else keeps the notice.
  const notFound = document.getElementById('not-found');
  if (notFound) {
    if (target) notFound.remove();
    else notFound.querySelector('[data-dismiss]')?.addEventListener('click', () => notFound.remove());
  }
  const suppressAbout = !!(notFound && !target);

  if (session.booted) {
    document.getElementById('boot').hidden = true;
    curtainUp({ autoAbout: false });
  } else {
    await bootSequence();
    curtainUp({ autoAbout: !suppressAbout });
  }
}

// Keep the page itself from scrolling or bouncing.
document.addEventListener('touchmove', (e) => {
  if (!e.target.closest?.('.scroll, .win-body *')) e.preventDefault();
}, { passive: false });

start();
