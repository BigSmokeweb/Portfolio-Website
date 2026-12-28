import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, noteStore } from '../src/note-files.ts';
test('keeps original note, saves separate files and restores without overwriting', () => {
  const map = new Map();
  globalThis.localStorage = { getItem: (key) => map.get(key), setItem: (k, v) => map.set(k, v) };
  const store = noteStore('original'),
    state = store.getState;
  state().createFile();
  const id = state().current;
  assert.equal(state().rename(id, 'WELCOME.TXT').length > 0, true);
  assert.equal(state().rename(id, 'Tasks'), '');
  state().trash(id);
  state().createFile();
  state().rename(state().current, 'Tasks');
  state().trash(id, true);
  const files = noteStore('').getState().files;
  assert.equal(files.find((f) => f.id === id).name, 'Tasks (2).txt');
  assert.equal(files.find((f) => f.id === 'welcome').text, 'original');
  assert.equal(files.length, 3);
});
test('rejects blank and path names and handles blocked storage', () => {
  assert.equal(cleanName('  '), '');
  assert.equal(cleanName('../a'), '');
  globalThis.localStorage = {
    setItem() {
      throw Error('quota');
    },
  };
  const store = noteStore('draft');
  store.getState().createFile();
  assert.equal(store.getState().saved, false);
});
