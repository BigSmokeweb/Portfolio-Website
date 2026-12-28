import test from 'node:test';
import assert from 'node:assert/strict';
import { moveIcons, place, coordinates } from '../src/desktop-grid.ts';
test('scaled desktop coordinates account for screen offset', () => {
  assert.deepEqual(
    coordinates(260, 170, {
      offsetWidth: 1200,
      offsetHeight: 800,
      getBoundingClientRect: () => ({ left: 110, top: 70, width: 600, height: 400 }),
    }),
    { x: 300, y: 200 },
  );
});
test('group drops keep icons distinct and clamp to the visible grid', () => {
  const original = place(['a', 'b', 'c', 'd'], {}, 2, 2);
  const moved = moveIcons(original, ['a', 'b'], 9, 5, 2, 2);
  assert.deepEqual(moved.a, { x: 1, y: 0 });
  assert.deepEqual(moved.b, { x: 1, y: 1 });
  assert.equal(new Set(Object.values(moved).map((p) => JSON.stringify(p))).size, 4);
  assert.deepEqual(place(Object.keys(original), moved, 2, 2), moved);
});

import { range, nextItem } from '../src/navigation.ts';
test('folder navigation follows columns, range direction, and the last partial row', () => {
  assert.equal(nextItem('ArrowDown', 2, 8, 4), 6);
  assert.equal(nextItem('ArrowDown', 5, 8, 4), 7);
  assert.equal(nextItem('Home', 4, 8, 1), 0);
  assert.equal(nextItem('ArrowRight', -1, 0, 3), -1);
  assert.deepEqual(range(['a', 'b', 'c'], 'c', 'a'), ['a', 'b', 'c']);
});

import {neighbor} from '../src/desktop-grid.ts';
test('desktop arrows choose the closest aligned shortcut after dragging',()=>{
 const slots={one:{x:2,y:2},two:{x:2,y:4},three:{x:3,y:3}};
 assert.equal(neighbor(slots,'one','ArrowDown'),'two');
 assert.equal(neighbor(slots,'two','ArrowRight'),'three');
 assert.equal(neighbor(slots,'one','ArrowUp'),'one');
});