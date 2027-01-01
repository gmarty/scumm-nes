import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import parseRoomObjectScripts from '../src/lib/parser/room/parseRoomObjectScripts.js';

// The verb table starts after the 15 bytes of the object header.
const createBuffer = (...bytes) =>
  new Uint8Array([...Array(0x0f).fill(0), ...bytes]).buffer;

describe('parseRoomObjectScripts', () => {
  it('should return an empty array if there are no scripts.', () => {
    const { scripts } = parseRoomObjectScripts(createBuffer(0x00));

    assert.deepEqual(scripts, []);
  });

  it('should parse addresses relative to the object.', () => {
    // Open: goTo skips breakHere.
    const { scripts } = parseRoomObjectScripts(
      createBuffer(0x01, 0x12, 0x00, 0x18, 0x01, 0x00, 0x80, 0x00),
    );

    assert.deepEqual(scripts, [
      [
        'Open',
        [
          [0x12, [0x18, 'goTo', '0016']],
          [0x15, [0x80, 'breakHere']],
          [0x16, [0x00, 'stopObjectCode']],
        ],
      ],
    ]);
  });

  it('should parse a jump into the script of another verb.', () => {
    // Close jumps back to the start of Open.
    const { scripts } = parseRoomObjectScripts(
      createBuffer(
        ...[0x01, 0x14, 0x02, 0x16, 0x00],
        ...[0x80, 0x00],
        ...[0x18, 0xfb, 0xff, 0x00],
      ),
    );

    assert.equal(scripts[0][1][0][0], 0x14);
    assert.deepEqual(scripts[1][1][0], [0x16, [0x18, 'goTo', '0014']]);
  });

  it('should parse verbs sharing the same script.', () => {
    const { scripts } = parseRoomObjectScripts(
      createBuffer(0x01, 0x14, 0xff, 0x14, 0x00, 0x00),
    );

    assert.deepEqual(
      scripts.map(([verb]) => verb),
      ['Open', 'Any verb'],
    );
    assert.deepEqual(scripts[0][1], scripts[1][1]);
  });
});
