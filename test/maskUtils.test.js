import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getMaskRuns } from '../src/lib/maskUtils.js';

describe('getMaskRuns', () => {
  it('should return no runs when the room has no mask.', () => {
    assert.deepEqual(getMaskRuns({ hasMask: false }, 28), []);
  });

  it('should read the bits of each byte from right to left.', () => {
    // Row of the pillars in room 29.
    const masktableObj = [[0xfc, 0xf0, 0xc3, 0x0f, 0xfc, 0xf0, 0x03, 0x00]];

    assert.deepEqual(getMaskRuns({ hasMask: true, masktableObj }, 60), [
      { x: 2, y: 0, width: 6 },
      { x: 12, y: 0, width: 6 },
      { x: 22, y: 0, width: 6 },
      { x: 34, y: 0, width: 6 },
      { x: 44, y: 0, width: 6 },
    ]);
  });

  it('should merge runs across bytes and keep rows separate.', () => {
    const masktableObj = [
      [0x80, 0x01, 0x00, 0x00],
      [0x00, 0x00, 0x00, 0x00],
      [0x01, 0x00, 0x00, 0x00],
    ];

    assert.deepEqual(getMaskRuns({ hasMask: true, masktableObj }, 28), [
      { x: 7, y: 0, width: 2 },
      { x: 0, y: 2, width: 1 },
    ]);
  });

  it('should ignore the bits outside of the room.', () => {
    const masktableObj = [[0x00, 0x00, 0x00, 0xf8]];

    assert.deepEqual(getMaskRuns({ hasMask: true, masktableObj }, 28), [
      { x: 27, y: 0, width: 1 },
    ]);
  });
});
