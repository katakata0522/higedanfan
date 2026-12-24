import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceTapSequence,
  CHRISTMAS_MODE_STORAGE_KEY,
  CHRISTMAS_TAP_WINDOW_MS,
  INITIAL_TAP_SEQUENCE_STATE,
  readChristmasMode,
  writeChristmasMode,
} from './christmasMode';

test('advanceTapSequence triggers on the 5th tap within the window and resets', () => {
  let state = INITIAL_TAP_SEQUENCE_STATE;
  for (let i = 1; i <= 4; i++) {
    const result = advanceTapSequence(state, i * 400);
    assert.equal(result.triggered, false);
    assert.equal(result.nextState.count, i);
    state = result.nextState;
  }
  const fifth = advanceTapSequence(state, 2000);
  assert.equal(fifth.triggered, true);
  assert.deepEqual(fifth.nextState, INITIAL_TAP_SEQUENCE_STATE);

  // 次の5回でもう一度トリガーできる（再トグル可能）。
  state = fifth.nextState;
  for (let i = 1; i <= 4; i++) {
    const result = advanceTapSequence(state, 3000 + i * 300);
    assert.equal(result.triggered, false);
    state = result.nextState;
  }
  assert.equal(advanceTapSequence(state, 4500).triggered, true);
});

test('advanceTapSequence resets count when interval exceeds the window', () => {
  let state = INITIAL_TAP_SEQUENCE_STATE;
  state = advanceTapSequence(state, 1000).nextState;
  state = advanceTapSequence(state, 1500).nextState;
  assert.equal(state.count, 2);

  const afterPause = advanceTapSequence(state, 1500 + CHRISTMAS_TAP_WINDOW_MS + 1);
  assert.equal(afterPause.triggered, false);
  assert.equal(afterPause.nextState.count, 1);
});

test('readChristmasMode and writeChristmasMode persist safely and tolerate storage errors', () => {
  const map = new Map<string, string>();
  const mockStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = {
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, value); },
    removeItem: key => { map.delete(key); },
  };

  assert.equal(readChristmasMode(mockStorage), false);
  writeChristmasMode(true, mockStorage);
  assert.equal(map.get(CHRISTMAS_MODE_STORAGE_KEY), '1');
  assert.equal(readChristmasMode(mockStorage), true);

  writeChristmasMode(false, mockStorage);
  assert.equal(map.has(CHRISTMAS_MODE_STORAGE_KEY), false);
  assert.equal(readChristmasMode(mockStorage), false);

  const brokenStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = {
    getItem: () => { throw new Error('blocked'); },
    setItem: () => { throw new Error('blocked'); },
    removeItem: () => { throw new Error('blocked'); },
  };
  assert.equal(readChristmasMode(brokenStorage), false);
  assert.doesNotThrow(() => writeChristmasMode(true, brokenStorage));
  assert.doesNotThrow(() => writeChristmasMode(false, brokenStorage));
});
