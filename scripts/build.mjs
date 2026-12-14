import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nightSky, projectArt } from '../src/artwork.mjs';
import { projects } from '../src/projects.mjs';
import { profile } from '../src/profile.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'dist');
const certifications = JSON.parse(await readFile(join(root, 'src/certifications.json'), 'utf8'));
function analytics() {
  const code = profile.analytics?.goatcounter;
  if (!code) return '';
  if (!/^[a-z0-9-]+$/.test(code)) throw new Error('analytics.goatcounter must be only the GoatCounter code');
  return `<script data-goatcounter="https://${code}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>\n`;
}
const copy = {
  pt: {
    code: 'pt-BR', social: 'pt_BR', skip: 'Ir para o conteúdo', home: 'Página inicial', navigation: 'Navegação principal',
    projects: 'Projetos', about: 'Sobre', stack: 'Competências', credentials: 'Certificações', contact: 'Contato',
    pause: 'Pausar animações', resume: 'Retomar animações',
    view: 'Ver projetos', selected: 'Projetos que desenvolvi',
    education: 'Formação', terminal: 'Terminal do portfólio',
    command: 'Comando', execute: 'Executar', suggest: 'Comandos disponíveis', clear: 'Limpar terminal',
    unknown: 'Comando desconhecido. Digite help para ver os comandos.',
    available: 'Comandos: whoami, skills, projects, certifications, help e clear.',
    contactTitle: 'Tem uma pergunta?',
    contactText: 'Se quiser saber como fiz um projeto ou conversar sobre uma automação, me escreva.',
    contactAction: 'Abrir formulário', next: 'Próximo projeto', all: 'Todos os projetos',
    problem: 'O problema', solution: 'A solução', architecture: 'Arquitetura simplificada', inside: 'Por dentro', stackUsed: 'Stack utilizada', graph: 'Como o Nexus funciona',
    release: 'Ver versões', screenshot: 'Interface', footer: 'São Paulo, Brasil',
  },
  en: {
    code: 'en-US', social: 'en_US', skip: 'Skip to content', home: 'Home', navigation: 'Main navigation',
    projects: 'Projects', about: 'About', stack: 'Skills', credentials: 'Certifications', contact: 'Contact',
    pause: 'Pause animations', resume: 'Resume animations',
    view: 'View projects', selected: 'Projects I’ve built',
    education: 'Education', terminal: 'Portfolio terminal',
    command: 'Command', execute: 'Run', suggest: 'Available commands', clear: 'Clear terminal',
    unknown: 'Unknown command. Enter help to see the available commands.',
    available: 'Commands: whoami, skills, projects, certifications, help and clear.',
    contactTitle: 'Have a question?',
    contactText: 'Send me a note if you’re curious about how I built something or want to talk about automating a task.',
    contactAction: 'Open contact form', next: 'Next project', all: 'All projects',
    problem: 'The problem', solution: 'The solution', architecture: 'Architecture overview', inside: 'Under the hood', stackUsed: 'Tech stack', graph: 'How Nexus works',
    release: 'View releases', screenshot: 'Interface', footer: 'São Paulo, Brazil',
  },
};

const icons = {
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  play: '<path d="M6 4v16l13-8Z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  up: '<path d="M7 17 17 7M7 7h10v10"/>',
  github: '<path d="M9 19c-4.4 1.3-4.4-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-1-2.6c3-.3 6.2-1.5 6.2-6.6a5 5 0 0 0-1.3-3.5c.1-.3.6-1.7-.2-3.5 0 0-1.1-.4-3.8 1.3a13 13 0 0 0-6.8 0C5.4 1.5 4.3 1.9 4.3 1.9c-.8 1.8-.3 3.2-.2 3.5a5 5 0 0 0-1.3 3.5c0 5.1 3.2 6.3 6.2 6.6a3.4 3.4 0 0 0-1 2.6V22"/>',
  terminal: '<path d="m5 7 5 5-5 5m8 0h6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8.6 11.7-1.2 9 4.6-2.7 4.6 2.7-1.2-9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18m0-18a14 14 0 0 0 0 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm9 9-9 5-9-5m18 5-9 5-9-5"/>',
  chevron: '<path d="m14 6-6 6 6 6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v6m0-9v.1m4 8.9v-6m0 2.3a2.5 2.5 0 0 1 5 0V16"/>',
};

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const icon = (key) => `<svg class="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const monogram = `<svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true" fill="none"><path d="M18 1.5 34.5 11v14L18 34.5 1.5 25V11L18 1.5Z" stroke="#5a4381"/><path d="M12 11v14h9m-4-14h3.2a3.3 3.3 0 0 1 0 6.6H17m4.5 0a3.7 3.7 0 0 1 0 7.4" stroke="#e9defd" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.5" cy="8" r="2" fill="#b894ff"/></svg>`;
const route = (lang, id) => `/${lang === 'en' ? 'en/' : ''}${id ? `projects/${id}/` : ''}`;
const external = (url, label, symbol = 'up') => `<a class="button secondary" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${symbol !== 'up' ? icon(symbol) : ''}${escape(label)}${symbol === 'up' ? icon(symbol) : ''}</a>`;
const tags = (items) => `<ul class="tags">${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;
const identity = `${monogram}<span>lucas<span class="wordmark-dot">.</span>barbosa</span>`;

function header(lang, id) {
  const t = copy[lang];
  const home = route(lang);
  const other = lang === 'pt' ? 'en' : 'pt';
  const sections = [['projetos', t.projects], ['sobre', t.about], ['stack', t.stack], ['certificacoes', t.credentials], ['contato', t.contact]];
  return `<a class="skip" href="#content">${t.skip}</a><header class="top" id="top"><div class="frame top-inner">
    <a class="brand" href="${home}" aria-label="lucas.barbosa · ${t.home}">${identity}</a>
    <nav aria-label="${t.navigation}" class="navigation">${sections.map(([anchor, label]) => `<a href="${home}#${anchor}">${label}</a>`).join('')}</nav>
    <div class="top-actions">
      <button type="button" class="motion" data-motion data-pause="${t.pause}" data-resume="${t.resume}" aria-label="${t.pause}">${icon('pause')}${icon('play')}</button>
      <a class="locale" href="${route(other, id)}" hreflang="${copy[other].code}" lang="${copy[other].code}" aria-label="${other === 'en' ? 'EN · Read in English' : 'PT · Ler em português'}">${icon('globe')}${other === 'en' ? 'EN' : 'PT'}</a>
      <button class="menu" type="button" data-menu aria-expanded="false" aria-controls="mobile-navigation" aria-label="${t.navigation}">${icon('menu')}</button>
    </div>
    <nav id="mobile-navigation" aria-label="${t.navigation}" class="mobile-navigation" hidden>${sections.map(([anchor, label]) => `<a href="${home}#${anchor}">${label}</a>`).join('')}</nav>
  </div></header>`;
}

function shell(lang, main, id) {
  const t = copy[lang];
  const other = lang === 'pt' ? 'en' : 'pt';
  const project = projects.find((item) => item.id === id);
  const url = profile.site + route(lang, id);
  const linkedTitle = project ? `${project.name} · ${profile.name}` : `${profile.name} · ${profile.role}`;
  const description = project ? project[lang].description : profile[lang].subtitle;
  return `<!doctype html>
<html lang="${t.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#08080c">
<meta name="description" content="${escape(description)}">
<title>${escape(linkedTitle)}</title>
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="${t.code}" href="${url}">
<link rel="alternate" hreflang="${copy[other].code}" href="${profile.site + route(other, id)}">
<link rel="alternate" hreflang="x-default" href="${profile.site + route('pt', id)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${t.social}">
<meta property="og:locale:alternate" content="${copy[other].social}">
<meta property="og:title" content="${escape(linkedTitle)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${profile.site}/assets/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(profile.name)} — ${escape(profile.role)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/body.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/style.css">
<script type="module" src="/app.js"></script>
${analytics()}</head>
<body>
${header(lang, id)}
<main id="content">${main}</main>
<footer class="footer"><div class="frame footer-inner">
  <a class="brand" href="${route(lang)}" aria-label="lucas.barbosa · ${t.home}">${identity}</a>
  <span>${t.footer}</span>
  <a href="${profile.github}" target="_blank" rel="noopener noreferrer">GitHub ${icon('up')}</a>
  <a href="${route(lang)}#contato">${t.contact} ${icon('arrow')}</a>
</div></footer>
</body>
</html>`;
}

function terminal(lang) {
  const t = copy[lang];
  const responses = {
    whoami: `${profile.name}\n${profile.role}`,
    skills: profile[lang].skills.map(([area, items]) => [area, ...items].join(' · ')).join('\n'),
    projects: projects.map((project) => project.name).join('\n'),
    certifications: certifications.map((item) => `${item.name} · ${item.provider} / ${item.platform}`).join('\n'),
    help: t.available,
  };
  return `<section class="terminal" aria-label="${t.terminal}" data-terminal data-unknown="${escape(t.unknown)}">
    <div class="terminal-bar"><div class="lights" aria-hidden="true"><i></i><i></i><i></i></div><span>lucas@portfolio</span><span aria-hidden="true" class="terminal-mark">${icon('terminal')}</span></div>
    <div class="terminal-body">
      <div class="terminal-screen" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="${t.terminal}">
        <p class="terminal-echo"><span aria-hidden="true">$ </span><span class="typing">whoami</span></p><p>${profile.name}<br><span class="terminal-role">${escape(profile.role)}</span></p>
      </div>
      <form class="terminal-form">
        <span aria-hidden="true">$</span><label class="sr-only" for="command">${t.command}</label>
        <input id="command" name="command" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button aria-label="${t.execute}" type="submit">${icon('arrow')}</button>
      </form>
      <div class="terminal-commands" aria-label="${t.suggest}">
        ${['help', 'skills', 'projects', 'certifications', 'clear'].map((name) => `<button type="button" data-command="${name}">${name}</button>`).join('')}
      </div>
    </div>
    ${Object.entries(responses).map(([command, text]) => `<template data-response="${command}">${escape(text)}</template>`).join('')}
  </section>`;
}

function projectGrid(lang) {
  const t = copy[lang];
  return `<section class="frame section" id="projetos" aria-labelledby="projects-title">
    <div class="section-head"><h2 id="projects-title">${t.selected}</h2><a class="quiet-link" href="${profile.github}" target="_blank" rel="noopener noreferrer">GitHub ${icon('up')}</a></div>
    <div class="project-grid">
      ${projects.map((project) => {
        const details = project[lang];
        return `<article class="project-card project-${project.id}">
          <a class="project-link" href="${route(lang, project.id)}">
            <div class="project-cover" aria-hidden="true">${projectArt(project.id)}</div>
            <div class="project-text"><span class="category">${escape(details.category)}</span>
              <h3>${escape(project.name)}</h3><p>${escape(details.description)}</p>
              <span class="project-status">${escape(details.status)}</span>
            </div><span class="project-arrow" aria-hidden="true">${icon('up')}</span>
          </a>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}

function homePage(lang) {
  const t = copy[lang];
  const entries = profile[lang];
  return shell(lang, `
  <section class="hero" aria-labelledby="hero-title">
    ${nightSky()}
    <div class="frame hero-inner">
      <div class="hero-intro">
        <p class="hero-name"><span></span>${profile.name}</p>
        <h1 id="hero-title">E-commerce Analyst<br><em>&amp; AI Systems Developer</em></h1>
        <p class="hero-summary">${escape(entries.subtitle)}</p>
        ${tags(profile.stack)}
        <div class="actions"><a class="button primary" href="#projetos">${t.view}${icon('arrow')}</a>${external(profile.github, 'GitHub', 'github')}${profile.linkedin ? external(profile.linkedin, 'LinkedIn', 'linkedin') : ''}</div>
      </div>
      ${terminal(lang)}
    </div>
  </section>
  ${projectGrid(lang)}
  <div class="frame section profile-grid">
    <section class="panel about-panel" id="sobre"><div class="panel-icon">${icon('layers')}</div><h2>${t.about}</h2>${entries.bio.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}</section>
    <section class="panel stack-panel" id="stack"><div class="panel-icon">${icon('terminal')}</div><h2>${t.stack}</h2>
      ${entries.skills.map(([area, items]) => `<h3>${escape(area)}</h3>${tags(items)}`).join('')}</section>
    ${entries.education.length ? `<section class="panel education-panel"><h2>${t.education}</h2><ul class="education">${entries.education.map((item) => `<li>${escape(item)}</li>`).join('')}</ul></section>` : ''}
    <section class="panel credential-panel" id="certificacoes"><div class="panel-icon">${icon('award')}</div><h2>${t.credentials}</h2>
      <ul class="certifications">${certifications.map((item) => {
        const date = new Intl.DateTimeFormat(t.code, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(item.completed));
        return `<li><h3>${escape(item.name)}</h3><p>${escape(item.provider)} · ${escape(item.platform)}</p>
          <time datetime="${escape(item.completed)}">${escape(date)}</time>
          ${item.url ? external(item.url, lang === 'pt' ? 'Ver credencial' : 'View credential') : ''}</li>`;
      }).join('')}</ul>
    </section>
  </div>
  <section class="frame section" id="contato"><div class="contact-panel"><div><p class="category">${t.contact}</p><h2>${t.contactTitle}</h2><p>${t.contactText}</p></div><a class="button primary" href="${profile.contact}" target="_blank" rel="noopener noreferrer">${icon('mail')}${t.contactAction}${icon('up')}</a></div></section>`);
}

function graphPanel(t, graph) {
  const lanes = graph.lanes.map(([label, nodes]) => `<li class="graph-lane"><p class="graph-label">${escape(label)}</p><ul>${nodes.map(([name, text]) => `<li class="graph-node"><strong>${escape(name)}</strong><span>${escape(text)}</span></li>`).join('')}</ul></li>`).join('');
  return `<section class="panel case-wide graph-panel"><h2>${t.graph}</h2><ol class="graph">${lanes}</ol><p class="graph-note">${escape(graph.note)}</p></section>`;
}

function detailPage(lang, project, index) {
  const t = copy[lang];
  const details = project[lang];
  const next = projects[(index + 1) % projects.length];
  const stack = project.stack ?? details.stack;
  return shell(lang, `<article class="frame case-study">
    <a class="quiet-link back-link" href="${route(lang)}#projetos">${icon('chevron')}${t.all}</a>
    <div class="case-hero project-${project.id}">
      <div class="case-cover" aria-hidden="true">${projectArt(project.id)}</div>
      <div class="case-intro"><p class="category">${escape(details.category)}</p><h1>${escape(project.name)}</h1>
        <p>${escape(details.description)}</p><span class="project-status">${escape(details.status)}</span>
        ${project.github || project.release ? `<div class="actions">${project.github ? external(project.github, 'GitHub', 'github') : ''}${project.release ? external(project.release, t.release) : ''}</div>` : ''}
      </div>
    </div>
    <div class="case-content">
      <section class="panel"><h2>${t.problem}</h2><p>${escape(details.problem)}</p></section>
      <section class="panel"><h2>${t.solution}</h2><p>${escape(details.solution)}</p></section>
      ${stack ? `<section class="panel stack-used"><h2>${t.stackUsed}</h2>${tags(stack)}</section>` : ''}
      ${details.inside ? `<section class="panel inside-panel"><h2>${t.inside}</h2><ul class="inside">${details.inside.map((item) => `<li>${escape(item)}</li>`).join('')}</ul></section>` : ''}
      ${details.graph ? graphPanel(t, details.graph) : ''}
      <section class="panel case-wide"><h2>${t.architecture}</h2><ol class="architecture">${details.flow.map((step) => `<li>${escape(step)}</li>`).join('')}</ol></section>
      ${project.screenshot ? `<section class="panel case-wide screenshot-panel"><h2>${t.screenshot}</h2><figure><img width="${project.screenshot.width}" height="${project.screenshot.height}" loading="lazy" decoding="async" src="/assets/projects/${project.screenshot.file}" alt="${escape(details.caption)}"><figcaption>${escape(details.caption)}</figcaption></figure></section>` : ''}
    </div>
    <a class="next-link" href="${route(lang, next.id)}"><span><span class="category">${t.next}</span><strong>${escape(next.name)}</strong></span>${icon('arrow')}</a>
  </article>`, project.id);
}

await rm(out, { recursive: true, force: true });
await mkdir(out);
const websitePaths = [];
for (const lang of Object.keys(copy)) {
  for (const [index, project] of [null, ...projects].entries()) {
    const pagePath = route(lang, project?.id);
    const directory = join(out, '.' + pagePath);
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, 'index.html'), project ? detailPage(lang, project, index - 1) : homePage(lang));
    websitePaths.push(pagePath);
  }
}
await cp(join(root, 'assets'), join(out, 'assets'), { recursive: true });
for (const file of ['app.js', 'style.css']) await cp(join(root, 'src', file), join(out, file));
await cp(join(root, '.nojekyll'), join(out, '.nojekyll'));
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${profile.site}/sitemap.xml\n`);
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${websitePaths.map((path) => `  <url><loc>${profile.site + path}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${websitePaths.length} static pages in ${out}`);
