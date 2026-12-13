import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { projects } from '../src/projects.mjs';
import { profile } from '../src/profile.mjs';

const origin = new URL(profile.site);
const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFile(new URL(path, dist), 'utf8');
const routes = ['', 'en/'].flatMap((prefix) => [
  prefix,
  ...projects.map(({ id }) => prefix + 'projects/' + id + '/'),
]);

test('each localized route renders its complete static content, metadata, and working internal targets', async () => {
  for (const route of routes) {
    const html = await read(route + 'index.html');
    const language = route.startsWith('en/') ? 'en-US' : 'pt-BR';
    assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, route);
    assert.match(html, new RegExp('<html lang="' + language + '">'));
    assert.ok(html.includes('rel="canonical" href="' + origin.origin + '/' + route + '"'), route);
    assert.match(html, /hreflang="en-US"/);
    assert.match(html, /hreflang="pt-BR"/);
    assert.match(html, /property="og:image" content="https:\/\/slayer1dev.github.io\/assets\/social\.png"/);
    assert.doesNotMatch(html, /\[A PREENCHER\]|tailc3ef18|100\.66\.94\.96|barbosaserver|forge-os\.git|ForgeOS/i);

    for (const [, reference] of html.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
      const target = new URL(reference, origin.origin + '/' + route);
      const path = target.pathname.slice(1);
      if (target.hash) {
        const other = path === route ? html : await read(path + 'index.html');
        assert.ok(other.includes('id="' + target.hash.slice(1) + '"'), reference + ' from /' + route);
      } else {
        await access(new URL(path.endsWith('/') || path === '' ? path + 'index.html' : path, dist));
      }
    }
  }
  await access(new URL('assets/social.png', dist));
  await access(new URL('.nojekyll', dist));
});

test('sitemap lists every route and certificate metadata comes from configuration', async () => {
  const sitemap = await read('sitemap.xml');
  for (const route of routes) assert.ok(sitemap.includes('<loc>' + origin.origin + '/' + route + '</loc>'));
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, routes.length);
  const html = await read('index.html');
  assert.match(html, /Learn AI Agents/);
  assert.match(html, /Scrimba · Coursera/);
  assert.match(html, /datetime="2026-12-07"/);
  assert.match(html, /https:\/\/www\.linkedin\.com\/in\/lucas-gabriel-barbosa\//);
});

test('visit counter loads only when a GoatCounter code is configured', async () => {
  const code = profile.analytics?.goatcounter;
  for (const route of routes) {
    const html = await read(route + 'index.html');
    const tags = html.match(/<script[^>]*goatcounter[^>]*><\/script>/g) ?? [];
    if (code) assert.deepEqual(tags, ['<script data-goatcounter="https://' + code + '.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>'], route);
    else assert.equal(tags.length, 0, route);
  }
});

test('both profiles include every paragraph, skill group and career step', async () => {
  for (const [lang, path] of [['pt', 'index.html'], ['en', 'en/index.html']]) {
    const html = await read(path);
    const { bio, skills, track } = profile[lang];
    assert.equal(bio.length, 1);
    assert.match(html, /LangGraph \((em estudo|currently learning)\)/);
    assert.doesNotMatch(html.split('id="certificacoes"')[1].split('</section>')[0], /LangGraph/);
    for (const text of bio) assert.ok(html.includes('<p>' + text + '</p>'));
    for (const [title] of [...skills, ...track]) assert.ok(html.includes('<h3>' + title + '</h3>'));
  }
});
