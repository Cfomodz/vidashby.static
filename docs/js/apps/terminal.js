// Terminal app: a small shell over the read-only virtual filesystem.
import { h, env, bus } from '../util.js';
import { icon } from '../icons.js';
import { DATA } from '../data.js';
import { buildFs, resolve, displayPath } from './vfs.js';
import { runTrain, runSnake } from './games.js';
import { BANNER } from './term-text.js';

const P = DATA.profile;
const O = DATA.os;

const VISIBLE = [
  ['help', 'show this list'],
  ['clear', 'wipe the screen and history'],
  ['whoami', 'print the current user'],
  ['ls', 'list a directory'],
  ['cd', 'change directory'],
  ['cat', 'print a file'],
  ['tree', 'draw the directory tree'],
  ['echo', 'repeat after me'],
  ['date', 'print the date and time'],
  ['exit', 'close the terminal'],
  ['games', 'list installed games'],
  ['about', 'who runs this machine'],
  ['contact', 'ways to get in touch'],
  ['resume', 'career timeline'],
  ['fortune', 'a random byte of wisdom'],
  ['neofetch', 'system information'],
];

const FORTUNES = [
  'A poka-yoke a day keeps the rework away.',
  "The bug you can't reproduce is busy reproducing.",
  'Every TODO is a promise to a stranger: future you.',
  'Works on my machine. Ships with my machine?',
  'Root cause analysis: ask why five times, then check the commit log.',
  'Logs are love letters to whoever is on call.',
  "If it isn't in version control, it's folklore.",
  'A green build on the first try deserves a second look.',
  'The best fix is the one you never have to make twice.',
  "Defects don't hide in complexity. They rent rooms there.",
  'Security through obscurity is hide-and-seek with extra steps.',
  'Measure twice, deploy once, keep the rollback handy.',
  'Your password is strong. Your sticky note is stronger.',
  'Automate the boring parts. Audit the exciting ones.',
  'Most of debugging is reading what the error actually said.',
  'Comments drift. Code runs. Tests settle the argument.',
  'The audit trail remembers what everyone else forgot.',
  "Today's quick hack is tomorrow's load-bearing feature.",
];

const NEO_ART = [
  '######     ####   ',
  '##   ##   ##  ##  ',
  '##   ##  ######## ',
  '##   ##  ##    ## ',
  '######   ##    ## ',
];

const DENIED = "permission denied: this filesystem is look, don't touch.";

export default function createTerminal(win) {
  const fs = buildFs();
  let cwd = [];
  const history = [];
  let hIndex = -1; // -1 = editing the draft
  let draft = '';
  let busy = null; // cancel function of a running overlay

  const banner = h('div.t-banner', {}, h('div.t-80', BANNER[0]), h('div.t-40', BANNER[1]));
  const log = h('div.t-log', { role: 'log', 'aria-live': 'polite', 'aria-label': 'Terminal output' });
  const scroll = h('div.t-scroll.scroll', {}, banner, log);
  const input = h('input.t-input', {
    type: 'text', 'aria-label': 'Terminal input', autocomplete: 'off', autocapitalize: 'off',
    autocorrect: 'off', spellcheck: false, enterkeyhint: 'go',
  });
  const promptDesk = h('div.t-prompt-desk', { 'aria-hidden': 'true' },
    h('span.pl-seg.pl-1', {}, icon('folder', 12), h('span.pl-dir')),
    h('span.pl-seg.pl-2', {}, icon('branch', 12), h('span', 'git:(main)')),
    h('span.pl-mark', '❯'));
  const promptMob = h('span.t-prompt-mob', { 'aria-hidden': 'true' });
  const bar = h('div.t-bar', {}, promptDesk, promptMob, input);
  const content = h('div.t-content', {}, scroll, bar);
  const root = h('div.term', { role: 'application', 'aria-label': 'Terminal' }, content);

  const updatePrompt = () => {
    const p = displayPath(cwd);
    promptDesk.querySelector('.pl-dir').textContent = p;
    promptMob.textContent = `${p} ❯`;
  };
  updatePrompt();

  const toBottom = () => { scroll.scrollTop = scroll.scrollHeight; };
  const print = (text, kind = 'out') => {
    const lines = Array.isArray(text) ? text : [text];
    for (const l of lines) log.append(h(`div.t-line.t-${kind}`, l === '' ? '\u00a0' : l));
    toBottom();
  };
  const echo = (cmd) => {
    log.append(h('div.t-line.t-cmd', {}, h('span.t-50', '❯ '), h('span.t-90', cmd)));
    toBottom();
  };
  const focusInput = () => { if (!busy) input.focus({ preventScroll: true }); };

  // ---------------------------------------------------------------- commands
  const hidden = () => bus.emit('notify', 'hidden');

  function ls(args) {
    const arg = args[0];
    const r = resolve(fs, cwd, arg);
    if (r.error) return print(`ls: cannot access '${arg}': No such file or directory`);
    if (r.node.type === 'file') return print(arg);
    if (!r.node.children.length) return print('(empty)');
    print(r.node.children.map((c) => (c.type === 'dir' ? `drwxr-xr-x  ${c.name}/` : `-rw-r--r--  ${c.name}`)));
  }

  function cd(args) {
    const arg = args[0];
    if (!arg || arg === '/' || arg === '~') { cwd = []; updatePrompt(); return; }
    const r = resolve(fs, cwd, arg);
    if (r.error === 'missing') return print(`cd: no such file or directory: ${arg}`);
    if (r.error === 'notdir' || r.node.type !== 'dir') return print(`cd: not a directory: ${arg}`);
    cwd = r.path;
    updatePrompt();
  }

  function cat(args) {
    const arg = args[0];
    if (!arg) return print('cat: missing operand');
    const r = resolve(fs, cwd, arg);
    if (r.error === 'missing') return print(`cat: ${arg}: No such file or directory`);
    if (r.error === 'notdir') return print(`cat: ${arg}: Not a directory`);
    if (r.node.type === 'dir') return print(`cat: ${arg}: Is a directory`);
    print(r.node.lines);
  }

  function tree() {
    const node = resolve(fs, cwd, '.').node;
    const out = ['.'];
    const walk = (n, prefix) => n.children.forEach((c, i) => {
      const last = i === n.children.length - 1;
      out.push(`${prefix}${last ? '└── ' : '├── '}${c.name}${c.type === 'dir' ? '/' : ''}`);
      if (c.type === 'dir') walk(c, prefix + (last ? '    ' : '│   '));
    });
    walk(node, '');
    print(out);
  }

  const fileLines = (path) => resolve(fs, [], path).node.lines;

  function neofetch() {
    const info = [
      `guest@${O.host}`,
      '-'.repeat(`guest@${O.host}`.length),
      `OS: ${O.name} ${O.version}`,
      `Kernel: ${O.kernel}`,
      'Shell: vdsh 0.9',
      `User: ${P.name}`,
      `Location: ${P.location}`,
      'Uptime: since you hit refresh',
      'Theme: frosted glass, dark',
      'Defect target: 0 ppm (still counting)',
    ];
    const w = NEO_ART[0].length;
    const rows = Math.max(info.length, NEO_ART.length);
    const out = [];
    for (let i = 0; i < rows; i++) out.push(`${(NEO_ART[i] || '').padEnd(w)}  ${info[i] || ''}`.replace(/\s+$/, ''));
    print(out);
  }

  function cowsay(args) {
    const msg = args.join(' ') || 'moo?';
    print([
      ` ${'_'.repeat(msg.length + 2)}`,
      `< ${msg} >`,
      ` ${'-'.repeat(msg.length + 2)}`,
      '      \\',
      '       \\   (___)',
      '        \\  (o o)_______',
      '           ( @ )       )~',
      '            \\_/|--w--||',
      '               ||    ||',
    ]);
  }

  function ping(args) {
    const host = args[0] || 'localhost';
    const t = () => (0.02 + Math.random() * 0.07).toFixed(3);
    print([
      `PING ${host} (127.0.0.1) 56(84) bytes of data.`,
      `64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=${t()} ms`,
      `64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=${t()} ms`,
      `64 bytes from 127.0.0.1: icmp_seq=3 ttl=64 time=${t()} ms`,
      '',
      `--- ${host} ping statistics ---`,
      '3 packets transmitted, 3 received, 0% packet loss',
    ]);
  }

  const COMMANDS = {
    help: () => print([
      'Commands this shell understands:',
      '',
      ...VISIBLE.map(([n, d]) => `  ${n.padEnd(12)}${d}`),
      '',
      'Tab completes names. Up and Down walk back through history.',
    ]),
    clear: () => { log.replaceChildren(); history.length = 0; hIndex = -1; },
    whoami: () => print(`guest@${O.host}`),
    ls, cd, cat, tree,
    echo: (args) => print(args.join(' ')),
    date: () => print(new Date().toString()),
    exit: () => win.close(),
    games: () => print([
      'Installed games:',
      '',
      '  snake       eat, grow, avoid yourself. WASD or arrow keys to steer, Q to quit.',
      '',
      "Type a game's name to start it.",
    ]),
    about: () => print([
      `${P.name} - ${P.title}`,
      `> ${P.tagline}`,
      '',
      P.lede,
      '',
      'Try: ls projects, cat certifications/security-it.txt or contact',
    ]),
    contact: () => print(fileLines('about/contact.txt')),
    resume: () => print(fileLines('experience/timeline.txt')),
    fortune: () => print(FORTUNES[Math.floor(Math.random() * FORTUNES.length)]),
    neofetch,
  };

  const HIDDEN = {
    mkdir: () => print(DENIED),
    sudo: () => print(DENIED),
    rm: (args) => print(args.some((a) => a.startsWith('-') && /[rf]/i.test(a)) ? 'rm: operation blocked. This system has been error-proofed.' : DENIED),
    git: (args) => {
      if (!args[0] || args[0] === 'status') print(['On branch main', 'nothing to commit, working tree clean']);
      else print(`git: '${args[0]}' is not a git command. See 'git --help'.`);
    },
    coffee: () => print('☕'),
    cowsay,
    rev: (args) => print(args.length ? [...args.join(' ')].reverse().join('') : 'usage: rev <text>'),
    apt: (args) => {
      if (args[0] === 'moo') {
        print([
          '        .-~~-.',
          '       ( o  o )____',
          '        \\ ^^ /     \\~',
          '         `--\'|-----|',
          '             ||   ||',
          '  "Every package deserves a good moo."',
        ]);
      } else if (args[0] === 'install') {
        print(['E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)', 'E: Unable to acquire the dpkg frontend lock, are you root?']);
      } else print(`apt: command not recognised: ${args[0] || ''}`.trim());
    },
    ping,
  };

  function run(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(raw);
    hIndex = -1;
    draft = '';
    const [first, ...args] = line.split(/\s+/);
    const cmd = first.toLowerCase();

    if (cmd === 'sl') { startOverlay((done) => runTrain(content, () => { done(); print('Choo choo. Did you mean ls? The train insists you did.'); })); return; }
    if (cmd === 'snake') { startOverlay((done) => runSnake(content, (score) => { done(); print(`Snake closed. Final score: ${score}.`); })); return; }
    if (cmd === 'clear') { COMMANDS.clear(); return; }
    if (cmd === 'exit') { COMMANDS.exit(); return; }

    echo(raw);
    if (COMMANDS[cmd]) COMMANDS[cmd](args);
    else if (HIDDEN[cmd]) { HIDDEN[cmd](args); hidden(); }
    else print(`vdsh: command not found: ${line}`, 'err');
  }

  function startOverlay(start) {
    input.value = '';
    input.blur();
    let cancel = null;
    const done = () => { busy = null; input.value = ''; focusInput(); toBottom(); };
    busy = () => cancel?.();
    cancel = start(done);
  }

  // ---------------------------------------------------------------- completion
  function complete() {
    const v = input.value;
    if (!/\s/.test(v)) {
      const m = VISIBLE.map(([n]) => n).filter((n) => n.startsWith(v.toLowerCase()));
      if (v && m.length === 1) input.value = `${m[0]} `;
      return;
    }
    const lastSpace = v.search(/\S*$/);
    const word = v.slice(lastSpace);
    const slash = word.lastIndexOf('/');
    const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
    const base = slash >= 0 ? word.slice(slash + 1) : word;
    const r = resolve(fs, cwd, dirPart || '.');
    if (r.error || r.node.type !== 'dir') return;
    const m = r.node.children.filter((c) => c.name.startsWith(base));
    if (m.length !== 1) return;
    input.value = v.slice(0, lastSpace) + dirPart + m[0].name + (m[0].type === 'dir' ? '/' : '');
  }

  // ---------------------------------------------------------------- keys
  input.addEventListener('keydown', (e) => {
    if (busy) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = input.value;
      input.value = '';
      run(v);
      if (env.mobile || env.coarse) input.blur();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      if (hIndex === -1) { draft = input.value; hIndex = history.length - 1; } else if (hIndex > 0) hIndex--;
      input.value = history[hIndex];
      requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hIndex === -1) return;
      if (hIndex < history.length - 1) { hIndex++; input.value = history[hIndex]; } else { hIndex = -1; input.value = draft; }
    } else if ((e.key === 'l' || e.key === 'L') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      input.value = '';
    }
  });
  input.addEventListener('focus', () => setTimeout(toBottom, 50));

  root.addEventListener('click', (e) => {
    if (busy || e.target.closest('a, button, input')) return;
    if (String(window.getSelection?.() || '')) return;
    focusInput();
  });
  root.addEventListener('keydown', (e) => {
    if (busy || e.target === input || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1) {
      e.preventDefault();
      focusInput();
      const pos = input.value.length;
      input.setRangeText(e.key, pos, pos, 'end');
    }
  });
  root.tabIndex = -1;

  const vv = window.visualViewport;
  const onVV = () => { if (document.activeElement === input) toBottom(); };
  vv?.addEventListener('resize', onVV);

  return {
    el: root,
    flush: true,
    mounted() { focusInput(); },
    update() { focusInput(); },
    destroy() { busy?.(); vv?.removeEventListener('resize', onVV); },
  };
}
