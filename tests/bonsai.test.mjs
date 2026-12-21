import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TREE, sceneWidth } from '../js/bonsai.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('every home page label has its own leaves and opens a real project panel', () => {
  const links = [...read('index.html').matchAll(/class="branch[^"]*" href="projects\/index\.html#([\w-]+)" data-id="([\w-]+)"/g)];
  const panels = [...read('projects/index.html').matchAll(/<section class="project[^"]*" id="([^"]+)"/g)].map(m => m[1]).sort();
  for (const [, hash, id] of links) assert.equal(hash, id);
  assert.deepEqual(links.map(m => m[2]).sort(), panels);
  assert.deepEqual(TREE.pads.map(p => p.id).sort(), panels);
});

test('side labels fit on screen at every width that shows them', () => {
  for (let w = 1100; w <= 2560; w += 20) {
    const scale = w / sceneWidth(w);
    for (const p of TREE.pads) assert.ok((Math.abs(p.x) + p.rx * 1.13) * scale + 210 <= w / 2 + 1, `${p.id} at ${w}px`);
  }
});
