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

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function line(ctx, points, color, width = 1) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function dot(ctx, x, y, size, color) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}

function ambient(ctx, width, height) {
  const random = randomSequence(37);
  const nodes = [];
  const density = Math.min(280, Math.round(width * height / 2950));
  for (let index = 0; index < density; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const value = random();
    dot(ctx, x, y, value > .95 ? 1.4 : value > .76 ? .83 : .52, value > .95 ? '#e5cffbea' : value > .76 ? '#c7a1ee93' : '#a283c951');
    if (value > .81) nodes.push([x, y]);
  }
  nodes.forEach((a, index) => {
    nodes.slice(index + 1).forEach((b) => {
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (distance < 89) line(ctx, [a, b], '#a277d029', .7);
    });
  });

  const meshWidth = Math.min(width * .32, 385);
  ctx.save();
  ctx.translate(width * (width < 760 ? .82 : .62), height * .28);
  ctx.rotate(-.18);
  ctx.scale(meshWidth / 250, meshWidth / 250);
  const rings = [15, 38, 62, 87, 112].map((radius, ring) => Array.from({ length: 12 }, (_, point) => {
    const angle = point * Math.PI / 6 + ring * .17;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * .70];
  }));
  rings.forEach((ring, index) => {
    line(ctx, [...ring, ring[0]], '#b987f95c', .65);
    if (!index) return;
    ring.forEach((point, i) => {
      const previous = rings[index - 1];
      line(ctx, [point, previous[i], ring[(i + 1) % ring.length]], '#b987f93f', .65);
      if ((i + index) % 4 === 0) dot(ctx, point[0], point[1], 1.2, '#ddc4ffb0');
    });
  });
  ctx.restore();

  ctx.save();
  ctx.translate(width * .94, height * .72);
  ctx.rotate(.54);
  const radius = Math.min(width * .084, 112);
  [[radius, 0], [radius * .66, 12], [radius * .32, 27]].forEach(([size, shift]) => {
    line(ctx, [[0, -size], [size, shift], [0, size], [-size, shift], [0, -size], [0, size]], '#ba86f358', .75);
    line(ctx, [[-size, shift], [size, shift]], '#ba86f33a', .75);
  });
  ctx.restore();
}

const artwork = {
  'makerflow': {
    faint: '#bc91ff77', bright: '#d2afff',
    paths: [
      [[-88, 32], [0, 67], [88, 32], [0, -3], [-88, 32]], [[-88, 32], [-88, 46], [0, 82], [88, 46], [88, 32]],
      [[0, 67], [0, 82]], [[-55, 25], [-55, -29], [0, -53], [55, -29], [55, 25], [0, 48], [-55, 25]],
      [[-55, -29], [0, -6], [55, -29]], [[0, -6], [0, 48]], [[-55, -8], [0, 15], [55, -8]],
      [[-55, 9], [0, 32], [55, 9]], [[-73, -53], [-40, -68], [-7, -53]], [[42, -53], [68, -40], [68, -18]],
    ],
  },
  'triade-nexus': {
    faint: '#c38df780', bright: '#e5b7fe',
    paths: [
      [[0, -58], [65, 42], [-65, 42], [0, -58], [0, 11], [65, 42]], [[0, 11], [-65, 42]],
      [[0, -37], [42, 32], [-42, 32], [0, -37]], [[-77, -6], [-29, -26], [42, -29], [77, -6], [0, 62], [-77, -6]],
      [[-88, 42], [-65, 42]], [[65, 42], [88, 42]], [[0, -72], [0, -58]],
    ],
  },
  'agent-board': {
    faint: '#9fa8fb80', bright: '#c5cbff',
    paths: [
      [[-94, -46], [94, -46], [94, 50], [-94, 50], [-94, -46]], [[-94, -23], [94, -23]],
      [[-32, -23], [-32, 50]], [[33, -23], [33, 50]], [[-80, -10], [-45, -10], [-45, 8], [-80, 8], [-80, -10]],
      [[-80, 17], [-45, 17], [-45, 31], [-80, 31], [-80, 17]], [[-18, -10], [19, -10], [19, 8], [-18, 8], [-18, -10]],
      [[46, 18], [80, 18], [80, 36], [46, 36], [46, 18]], [[-79, -35], [-14, -35]], [[66, -35], [79, -35]],
    ],
  },
  vitral: {
    faint: '#c78cce7a', bright: '#ebaceb',
    paths: [
      [[-93, -35], [58, -49], [89, -24], [89, 30], [-52, 46], [-93, 18], [-93, -35]], [[-77, -26], [57, -37], [76, -19], [76, 21], [-51, 35], [-77, 14], [-77, -26]],
      [[-59, 13], [-59, -1]], [[-45, 16], [-45, -9]], [[-31, 10], [-31, -18]], [[-17, 12], [-17, -6]],
      [[-3, 9], [-3, -14]], [[11, 13], [11, -22]], [[25, 9], [25, -12]], [[39, 5], [39, -8]], [[53, 6], [53, -19]], [[67, 2], [67, -13]],
    ],
  },
  'ai-homelab': {
    faint: '#96a5ee7a', bright: '#b1bcff',
    paths: [
      [[-91, -22], [-48, -47], [-4, -22], [-48, 2], [-91, -22]], [[-91, -22], [-91, 18], [-48, 43], [-4, 18], [-4, -22]],
      [[-48, 2], [-48, 43]], [[-91, -3], [-48, 22], [-4, -3]], [[6, 2], [49, -23], [92, 2], [49, 26], [6, 2]],
      [[6, 2], [6, 25], [49, 51], [92, 25], [92, 2]], [[49, 26], [49, 51]], [[-24, -34], [17, -57], [65, -30]],
    ],
  },
  'arquivo-seguro': {
    faint: '#ab88e878', bright: '#dcbaff',
    paths: [
      [[-60, 45], [-60, -51], [2, -51], [26, -27], [26, 45], [-60, 45]], [[2, -51], [2, -27], [26, -27]],
      [[-45, -7], [11, -7]], [[-45, 7], [11, 7]], [[-45, 21], [-11, 21]], [[55, -20], [87, 35], [23, 35], [55, -20]],
      [[55, -1], [55, 16]], [[55, 25], [55.6, 25]],
    ],
  },
};

function poster(ctx, width, height, name, hero) {
  const drawing = artwork[name];
  if (!drawing) return;
  ctx.save();
  ctx.lineJoin = 'round';
  const scale = Math.min(width / 230, height / 167) * (hero ? 1.29 : .94);
  ctx.translate(width / 2, height / 2);
  const pitch = Math.max(13, scale * 14);
  const gridColor = drawing.faint.slice(0, 7) + '25';
  for (let x = 0; x <= width / 2; x += pitch) {
    line(ctx, [[x, -height / 2], [x, height / 2]], gridColor, .55);
    if (x) line(ctx, [[-x, -height / 2], [-x, height / 2]], gridColor, .55);
  }
  for (let y = 0; y <= height / 2; y += pitch) {
    line(ctx, [[-width / 2, y], [width / 2, y]], gridColor, .55);
    if (y) line(ctx, [[-width / 2, -y], [width / 2, -y]], gridColor, .55);
  }
  ctx.scale(scale, scale);
  const ellipse = ctx.createRadialGradient(0, 0, 20, 0, 0, 125);
  ellipse.addColorStop(0, '#171028');
  ellipse.addColorStop(1, '#17102800');
  ctx.fillStyle = ellipse;
  ctx.fillRect(-130, -130, 260, 260);
  drawing.paths.forEach((path, index) => {
    line(ctx, path, index < 2 ? drawing.bright : drawing.faint, index < 2 ? 1.4 : 1);
    if (index < 2) path.slice(0, -1).forEach(([x, y]) => dot(ctx, x, y, 2, drawing.bright));
  });
  ctx.restore();
}

const canvases = document.querySelectorAll('[data-stars], [data-art]');
const observer = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const { width, height } = contentRect;
    if (!width || !height) continue;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    target.width = Math.round(width * ratio);
    target.height = Math.round(height * ratio);
    const ctx = target.getContext('2d');
    if (!ctx) continue;
    ctx.scale(ratio, ratio);
    if ('stars' in target.dataset) ambient(ctx, width, height);
    else poster(ctx, width, height, target.dataset.art, target.parentElement.classList.contains('case-cover'));
  }
});
canvases.forEach((canvas) => observer.observe(canvas));

// Enhance only items that enter the viewport. The static page is always readable.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const reveal = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      target.style.setProperty('--delay', Math.min(order++, 3) * 65 + 'ms');
      target.classList.add('in-view');
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.project-card, .architecture').forEach((item) => reveal.observe(item));
}
