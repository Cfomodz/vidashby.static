// "System voice" notifications: each kind shows at most once per browser.
import { h, env, anim, wait } from './util.js';
import { seenKinds } from './prefs.js';
import { icon } from './icons.js';

const COPY = {
  welcome: { title: 'Welcome to vidashbyOS', message: 'Poke around. Everything clicks.' },
  welcomeBack: { title: 'Welcome back', message: "Everything's right where you left it." },
  firstApp: { title: "You're in", message: 'Every window here is live. Go wild.' },
  explorer: { title: 'Full tour complete', message: 'Curiosity noted. Favourably.' },
  dock: { title: 'Make it yours', message: 'Nearly everything here bends to taste.' },
  wallpaper: { title: 'New look applied' },
  terminal: { title: 'Shell is live', message: "Type help if you're lost." },
  hidden: { title: 'Off the map', message: "That one isn't in the manual." },
  developer: { title: 'Hello, fellow developer', message: 'Next right-click gets the real menu.' },
};

const SHOW_MS = 5500;
const GAP_MS = 800;

let region;
let ready = false;
let gate = Promise.resolve();
const queue = [];
const pending = new Set();
let showing = false;

export function initNotifications(el) {
  region = el;
}

/** Hold back every non-gated notification until the given promise settles. */
export function setGate(p) {
  gate = p;
}

export function setReady() {
  ready = true;
  pump();
}

export function notify(kind, { bypassGate = false } = {}) {
  if (!COPY[kind] || seenKinds.has(kind) || pending.has(kind)) return;
  pending.add(kind);
  const go = () => { queue.push(kind); pump(); };
  if (bypassGate) go();
  else gate.then(go, go);
}

async function pump() {
  if (!ready || showing || !queue.length) return;
  showing = true;
  const kind = queue.shift();
  pending.delete(kind);
  seenKinds.add(kind);
  await present(COPY[kind]);
  await wait(GAP_MS);
  showing = false;
  pump();
}

function present({ title, message }) {
  return new Promise((resolve) => {
    const mobile = env.mobile;
    const closeBtn = h('button.ntf-close', { type: 'button', 'aria-label': 'Dismiss notification' }, icon('x', 10));
    const pill = h('div.ntf', { role: 'status', 'aria-live': 'polite' },
      mobile ? h('div.ntf-grab', { 'aria-hidden': 'true' }) : closeBtn,
      h('div.ntf-title', title),
      message ? h('div.ntf-msg', message) : null);
    region.append(pill);

    const from = env.reduced ? 'none' : mobile ? 'translateY(-80px)' : 'translateX(100px)';
    anim(pill, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: env.reduced ? 150 : 380, easing: 'cubic-bezier(.16,1,.3,1)' });

    let done = false;
    let timer = setTimeout(() => dismiss(), SHOW_MS);
    const dismiss = (instant = false) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      const cur = getComputedStyle(pill).transform;
      const to = env.reduced ? 'none' : mobile ? 'translateY(-80px)' : 'translateX(100px)';
      pill.getAnimations().forEach((a) => a.cancel());
      anim(pill, [{ opacity: instant ? 0.6 : 1, transform: cur === 'none' ? 'none' : cur }, { opacity: 0, transform: to }], { duration: instant ? 160 : 280, easing: 'ease-in' })
        .then(() => { pill.remove(); resolve(); });
    };
    closeBtn.addEventListener('click', () => dismiss());

    if (mobile) {
      let startY = null, dy = 0;
      pill.addEventListener('pointerdown', (e) => {
        startY = e.clientY; dy = 0;
        pill.setPointerCapture(e.pointerId);
        clearTimeout(timer);
        pill.getAnimations().forEach((a) => a.finish());
      });
      pill.addEventListener('pointermove', (e) => {
        if (startY == null) return;
        dy = e.clientY - startY;
        const t = dy < 0 ? dy : dy * 0.25;
        pill.style.transform = `translateY(${t}px)`;
      });
      const end = () => {
        if (startY == null) return;
        startY = null;
        if (dy < -30) { dismiss(true); return; }
        pill.style.transition = 'transform .35s cubic-bezier(.34,1.56,.64,1)';
        pill.style.transform = '';
        setTimeout(() => { pill.style.transition = ''; }, 360);
        timer = setTimeout(() => dismiss(), 2500);
      };
      pill.addEventListener('pointerup', end);
      pill.addEventListener('pointercancel', end);
    }
  });
}
