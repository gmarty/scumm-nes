import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { inject } from '../src/lib/romUtils.js';

const createRom = () => new Uint8Array([1, 2, 3, 4, 5, 6]).buffer;
const createBuffer = (...bytes) => new Uint8Array(bytes).buffer;
const toArray = (buffer) => [...new Uint8Array(buffer)];

describe('inject', () => {
  it('should overwrite the ROM at the given offset.', () => {
    const rom = createRom();

    assert.equal(inject(rom, createBuffer(8, 9), 1, 2), true);
    assert.deepEqual(toArray(rom), [1, 8, 9, 4, 5, 6]);
  });

  it('should return false when the data are unchanged.', () => {
    const rom = createRom();

    assert.equal(inject(rom, createBuffer(2, 3), 1, 2), false);
    assert.deepEqual(toArray(rom), [1, 2, 3, 4, 5, 6]);
  });

  it('should pad the remaining allocated space with 0xff.', () => {
    const rom = createRom();

    assert.equal(inject(rom, createBuffer(8), 1, 3), true);
    assert.deepEqual(toArray(rom), [1, 8, 0xff, 0xff, 5, 6]);
  });

  it('should throw and leave the ROM untouched when the buffer is too large.', () => {
    const rom = createRom();

    assert.throws(() => inject(rom, createBuffer(7, 8, 9), 1, 2), RangeError);
    assert.deepEqual(toArray(rom), [1, 2, 3, 4, 5, 6]);
  });
});
