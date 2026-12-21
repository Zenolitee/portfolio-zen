import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groveTree } from '../js/projects.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = readFileSync(join(root, 'projects/index.html'), 'utf8');
const css = readFileSync(join(root, 'css/style.css'), 'utf8');

test('projects page lists Athena, Seer, ReliCore, AgentPresence and asciify-ps, in that order', () => {
  const titles = [...page.matchAll(/<h2 class="project-title"[^>]*>([^<]+)<\/h2>/g)].map(m => m[1]);
  assert.deepEqual(titles, ['Athena', 'Seer', 'ReliCore', 'AgentPresence', 'asciify-ps']);
});

test('Athena and Seer link to their live sites; every screenshot exists and has alt text', () => {
  assert.match(page, /href="https:\/\/athenabdo\.com\/"/);
  assert.match(page, /href="https:\/\/seer\.athenabdo\.com\/"/);
  for (const [img, src] of page.matchAll(/<img src="\.\.\/([^"]+)"[^>]*>/g)) {
    assert.ok(existsSync(join(root, src)), `missing ${src}`);
    assert.match(img, /alt="[^"]+"/, img);
  }
});

test('each gallery starts with exactly one big screenshot', () => {
  for (const [, body] of page.matchAll(/<div class="gallery"[^>]*>([\s\S]*?)<\/div>/g)) assert.equal(body.match(/is-main/g).length, 1);
});

test('reduced motion stops animation', () => {
  assert.match(css, /prefers-reduced-motion: reduce\)[^}]*animation: none !important/);
});

test('the tall tree puts leaves at every title, inside the rail, above the pot', () => {
  const ys = [60, 1100, 2100, 3000, 3500], ids = ['a', 'b', 'c', 'd', 'e'];
  const t = groveTree(260, 4200, ys, ids);
  ids.forEach((id, i) => assert.equal(Math.round(t.pads.find(p => p.id === id).y * 800), ys[i]));
  for (const p of t.pads) {
    assert.ok(Math.abs(p.x) + p.rx <= t.w / 2, `${p.id} leaves the rail`);
    assert.ok(p.y < t.pot.y, `${p.id} is below the pot`);
  }
});
