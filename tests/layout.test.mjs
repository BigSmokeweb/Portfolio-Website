import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phoneLayout, swipe } from '../src/layout.ts';
test('phone rotation keeps the phone UI without converting tablets or narrow laptops', () => {
  for (const [w, h, t, expected] of [
    [390, 844, true, true],
    [844, 390, true, true],
    [844, 390, false, false],
    [759, 700, false, true],
    [760, 800, true, false],
    [768, 1024, true, false],
    [1024, 768, true, false],
    [1200, 400, true, false],
  ])
    assert.equal(phoneLayout(w, h, t), expected);
});
test('swipes require deliberate movement along one axis', () => {
  assert.equal(swipe(10, -43), null);
  assert.equal(swipe(60, 56), null);
  assert.equal(swipe(2, -55), 'up');
  assert.equal(swipe(-105, 30), 'left');
  assert.equal(swipe(65, 0), 'right');
  assert.equal(swipe(5, 54), 'down');
});
