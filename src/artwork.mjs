// Decorative SVG is generated with the site. Each layer can move independently
// without redrawing a canvas or fetching assets in the browser.
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const rotate = (angle, content) => `<g transform="rotate(${angle})">${content}</g>`;
const spark = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})">
  <path fill="currentColor" d="M-10 0Q-1-1 0-13Q1 0 10 0Q0 1 0 13Q-1 0-10 0"/>
  <circle r="2.1" fill="white"/></g>`;

export function nightSky() {
  let seed = 37;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const stars = (count) => repeat(count, () => {
    const x = Math.floor(random() * 1600);
    const y = Math.floor(random() * 600);
    const size = random();
    return size > .965 ? spark(x, y, .55)
      : `<circle cx="${x}" cy="${y}" r="${size > .8 ? 1.55 : .95}" opacity="${size > .55 ? .96 : .6}"/>`;
  });
  const paths = [
    [[-20,260],[91,178],[139,65],[267,85],[351,30],[453,84],[562,55],[645,128],[707,81],[827,115]],
    [[195,583],[333,499],[418,537],[560,481],[618,404],[728,426],[806,351],[957,386],[990,520],[1121,567]],
    [[1062,0],[1148,65],[1245,24],[1310,80],[1433,61],[1511,139],[1573,101],[1640,155]],
    [[1181,573],[1274,490],[1388,540],[1493,461],[1527,339],[1470,265],[1544,214],[1633,286]],
  ];
  const constellations = paths.map((nodes, i) => `<g class="constellation drift-${i % 2}">
    <path fill="none" stroke="currentColor" stroke-opacity=".42" d="M${nodes.join(' ')}"/>
    <path fill="none" stroke="currentColor" stroke-opacity=".23" d="M${nodes[1]}L${nodes[3]} ${nodes[5]} ${nodes[7]}"/>
    ${nodes.map(([x,y], j) => j % 3 ? `<circle cx="${x}" cy="${y}" r="2"/>` : spark(x,y)).join('')}
  </g>`).join('');
  const web = repeat(32, (i) => rotate(i * 11.25,
    `<ellipse rx="176" ry="79" cx="28" stroke="url(#nebula)"/>`));
  return `<div class="hero-atmosphere" aria-hidden="true">
    <div class="sky">
      <svg class="stars" viewBox="0 0 1600 600" preserveAspectRatio="none" fill="currentColor">
        <g class="dust">${stars(206)}</g><g class="twinkle">${stars(90)}</g>
        ${constellations}
      </svg>
      <svg class="vortex" viewBox="-260 -260 520 520" fill="none">
        <defs>
          <linearGradient id="nebula" x2="1" y2=".6">
            <stop stop-color="#81bcff" stop-opacity=".07"/>
            <stop offset=".67" stop-color="#9669ff" stop-opacity=".55"/>
            <stop offset="1" stop-color="#f8c9ff" stop-opacity=".85"/>
          </linearGradient>
        </defs>
        <g class="spin web">${web}</g>
        <g class="spin reverse">
          <path stroke="#cb9eff" opacity=".5" d="M0-191 166-96 166 96 0 191-166 96-166-96ZM0-191 166 96-166 96ZM0 191-166-96 166-96Z"/>
          ${repeat(6, (i) => rotate(i * 60, '<circle cy="-191" r="3" fill="#f9dbff"/>'))}
        </g>
        <circle r="225" stroke="#b19cff" opacity=".34"/>
        <g class="spin satellite">${spark(0,-225,1.35)}${spark(0,225)}</g>
      </svg>
      <i class="meteor"></i><i class="meteor second"></i>
    </div>
  </div>`;
}

function makerflow() {
  return `<g stroke="url(#makerflow-ink)">
    <path d="M-99 42 0 86 99 42V51L0 95-99 51Z" fill="#39246e"/>
    <path d="M-99 42 0-2 99 42 0 86Z" fill="#332459"/>
    <path d="M-85 42 0 5 85 42 0 79Z" opacity=".75"/>
    <path d="M0 86V95M-69 54l18 8" stroke-width="2.5" stroke="#ac9aff"/>
    <path d="M-89 26V-61L0-99 89-61V26M-89-61 0-23 89-61" opacity=".34" stroke-dasharray="4 4"/>
    ${repeat(6, i => `<g transform="translate(0 ${37-i*11})">
      <g class="layer layer-${i}">
        <path d="M-55 0 0 25 55 0V7L0 32-55 7Z" fill="#7342d5" fill-opacity=".6"/>
        <path d="M-55 0 0-25 55 0 0 25Z" fill="url(#makerflow-glass)"/>
        <path d="M0 25V32" stroke="#eadaff"/>
      </g>
    </g>`)}
    <path d="M-80-82H80" stroke-opacity=".55"/>
    <g class="extruder">
      <path d="M-15-91H15V-71L7-65H-7L-15-71Z" fill="#48308d"/>
      <path d="M-7-65H7L3-56H-3Z" fill="#f9ebff"/>
      <path d="M-7-83H7M-7-77H7" stroke="white"/>
      <path d="M0-56V-18" stroke="#ffc9ff" stroke-width="2"/>
      <circle cy="-18" r="3" fill="#fff" class="glow"/>
    </g>
  </g>`;
}

function triade() {
  // Três faixas de luz em torno do símbolo fixo do assistente.
  const colors = ['#59f9ff', '#788aff', '#ce8aff'];
  const ribbon = 'M-84 0 C-84 -54 -29 -94 21 -81 C62 -70 76 -20 51 16 C42 -29 21 -51 -12 -52 C-47 -54 -72 -32 -84 0Z';
  return `<defs>
    <radialGradient id="nexus-field">
      <stop stop-color="#365ca9"/><stop offset=".29" stop-color="#0a1739"/>
      <stop offset=".62" stop-color="#202779"/><stop offset=".74" stop-color="#4759e6" stop-opacity=".55"/>
      <stop offset="1" stop-color="#4649dc" stop-opacity="0"/>
    </radialGradient>
    ${colors.map((color, i) => `<linearGradient id="nx-band-${i}" x2=".9" y2=".5">
      <stop stop-color="${color}" stop-opacity="0"/><stop offset=".55" stop-color="${color}" stop-opacity=".86"/>
      <stop offset=".88" stop-color="#edfcff"/><stop offset="1" stop-color="${color}" stop-opacity=".2"/>
    </linearGradient>`).join('')}
    <path id="nx-ribbon" d="${ribbon}"/>
  </defs>
  <circle r="118" fill="url(#nexus-field)"/>
  <g class="spin reverse" stroke="#81bdff">
    <circle r="108" opacity=".56" stroke-dasharray="1 6.07" stroke-width="2"/>
    <circle r="99" opacity=".8" stroke-dasharray="53 5 9 140" />
  </g>
  <g class="spin nx-bands">
    ${colors.map((color, i) => rotate(i * 120, `
      <use href="#nx-ribbon" fill="url(#nx-band-${i})" opacity=".82"/>
      ${repeat(9, j=>`<use href="#nx-ribbon" transform="rotate(${j * 3}) scale(${1.055 - j*.033})"
        stroke="${color}" stroke-width="1" opacity="${j===0 ? .98 : .46}"/>`)}
      <circle cx="21" cy="-81" r="2.6" fill="white" class="glow"/>`)).join('')}
  </g>
  <g class="spin reverse satellites">
    ${colors.map((color,i)=>rotate(i*120, `<circle cy="-108" r="3.2" fill="${color}" class="glow"/>`)).join('')}
  </g>
  <path d="M0 -33 L30 20 H-30 Z" stroke="#d8faff" stroke-width="3.4" class="glow"/>
  <circle r="5" fill="#a8fcff" class="glow"/>`;
}

function bars(heights, pitch, width) {
  return heights.map((height, i) => {
    const x = (i - (heights.length - 1) / 2) * pitch;
    return `<path class="wave" d="M${x} ${-height/2}v${height}" stroke-width="${width}"/>`;
  }).join('');
}

function board() {
  function task(x,y) {
    return `<g transform="translate(${x} ${y})"><rect width="48" height="28" rx="4" fill="#373579"/>
      <path d="M8 9H36M8 17H24" stroke-width="2"/></g>`;
  }
  return `<g stroke="url(#agent-board-ink)">
    <rect x="-102" y="-71" width="204" height="142" rx="12" fill="url(#agent-board-glass)" stroke-width="2"/>
    <path d="M-102-43H102M-33-43V70M33-43V70"/>
    <path d="M-88-57H-62M74-57H86" stroke-width="4"/>
    ${task(-90,-30)}${task(-24,-30)}${task(42,-30)}
    <g class="task glow">${task(-90,14)}</g>
  </g>`;
}

function vitral() {
  return `<g transform="skewY(-6)" stroke="url(#vitral-ink)">
    <rect x="-90" y="-70" width="202" height="126" rx="22" fill="#522959" opacity=".66"/>
    <rect x="-110" y="-55" width="202" height="126" rx="22" fill="url(#vitral-glass)" stroke-width="2"/>
    <g transform="translate(-9 0)">${bars([16,31,58,26,43,77,45,28,57,33,70,53,21,30,16], 11, 5)}</g>
    <path d="M-78 51H58" opacity=".65"/><circle class="glow" cx="-22" cy="51" r="4" fill="white"/>
  </g>`;
}

function arquivo() {
  return `<g stroke="url(#arquivo-seguro-ink)" stroke-width="2">
    <path d="M-74 66V-78H4L39-43V66Z" fill="url(#arquivo-seguro-glass)"/>
    <path d="M4-78V-43H39M-52-24H12M-52-5H12M-52 14H-12M-52 33H-22"/>
    <path class="beam glow" d="M-88-60H51" stroke="#9efbf4" stroke-width="3"/>
    <path d="M47-13Q66 1 88 3V31Q88 58 47 80Q6 58 6 31V3Q28 1 47-13Z" fill="#19374e"/>
    <path class="glow" d="M29 30 42 43 67 17" stroke="#8affdb" stroke-width="5"/>
  </g>`;
}

const drawings = { makerflow, 'triade-nexus': triade, 'agent-board': board, vitral, 'arquivo-seguro': arquivo };
export function projectArt(id) {
  return `<svg class="drawing" viewBox="-155 -128 310 256" fill="none" stroke-width="1.4"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-ink" gradientUnits="userSpaceOnUse" x1="-95" y1="-75" x2="78" y2="82">
        <stop stop-color="var(--accent)"/><stop offset=".46" stop-color="#faf0ff"/><stop offset="1" stop-color="var(--cool)"/>
      </linearGradient>
      <linearGradient id="${id}-glass" x2=".7" y2="1">
        <stop stop-color="var(--accent)" stop-opacity=".74"/><stop offset=".55" stop-color="#31245c"/>
        <stop offset="1" stop-color="var(--cool)" stop-opacity=".4"/>
      </linearGradient>
    </defs>
    <g class="float">${drawings[id]()}</g>
  </svg>`;
}
