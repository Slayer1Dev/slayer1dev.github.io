const menu = document.querySelector('[data-menu]');
const mobile = document.querySelector('#mobile-navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  mobile.hidden = !open;
}

menu?.addEventListener('click', () => setMenu(mobile.hidden));
mobile?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobile && !mobile.hidden) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width:760px)').addEventListener('change', () => {
  if (menu && mobile) setMenu(false);
});

const terminal = document.querySelector('[data-terminal]');
if (terminal) {
  const input = terminal.querySelector('input');
  const log = terminal.querySelector('[role="log"]');
  const form = terminal.querySelector('form');
  const responses = new Map(Array.from(terminal.querySelectorAll('[data-response]'), (entry) => [
    entry.dataset.response,
    entry.content.textContent,
  ]));
  const history = [];
  let position = 0;

  function run(value) {
    const source = value.trim();
    if (!source) return;
    history.push(source);
    if (history.length > 30) history.shift();
    position = history.length;
    input.value = '';
    const command = source.toLowerCase();
    if (command === 'clear') {
      log.replaceChildren();
      return;
    }
    const echo = document.createElement('p');
    echo.className = 'terminal-echo';
    echo.textContent = '$ ' + source;
    const answer = document.createElement('p');
    answer.textContent = responses.get(command) ?? terminal.dataset.unknown;
    log.append(echo, answer);
    while (log.childElementCount > 32) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.focus({ preventScroll: true });
  });

  terminal.addEventListener('click', (event) => {
    const shortcut = event.target.closest('[data-command]');
    if (shortcut) run(shortcut.dataset.command);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    position = Math.max(0, Math.min(history.length, position + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[position] ?? '';
  });
}

const motion = document.querySelector('[data-motion]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');
const root = document.documentElement;
let paused = false;
try { paused = sessionStorage.getItem('pause-motion') === 'yes'; } catch { /* Storage is optional. */ }

function syncMotion() {
  root.classList.toggle('paused', paused);
  motion.title = paused ? motion.dataset.resume : motion.dataset.pause;
  motion.setAttribute('aria-label', motion.title);
}

syncMotion();
motion.addEventListener('click', () => {
  paused = !paused;
  syncMotion();
  try { sessionStorage.setItem('pause-motion', paused ? 'yes' : 'no'); } catch { /* Private browsing. */ }
});

// Move only decorative layers. The text, terminal and clickable targets stay put.
for (const panel of document.querySelectorAll('.hero, .project-link, .case-hero')) {
  const layer = panel.querySelector('.sky, .drawing');
  const range = layer.classList.contains('sky') ? 17 : 10;
  panel.addEventListener('pointermove', (event) => {
    if (paused || reduced.matches || !pointer.matches || event.pointerType !== 'mouse') return;
    const box = panel.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - .5) * 2 * range;
    const y = ((event.clientY - box.top) / box.height - .5) * range;
    layer.style.transform = `translate(${x}px, ${y}px)`;
  });
  panel.addEventListener('pointerleave', () => { layer.style.transform = ''; });
}

if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('offscreen', !isIntersecting);
      if (!isIntersecting || target.classList.contains('in-view')) continue;
      target.style.setProperty('--delay', Math.min(order++, 3) * 65 + 'ms');
      target.classList.add('in-view');
    }
  });
  document.querySelectorAll('.hero, .project-card, .case-hero, .architecture')
    .forEach((item) => visibility.observe(item));
}
