import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import parseRoomObjectImage from '../src/lib/parser/room/parseRoomObjectImage.js';

const createBuffer = (...bytes) => new Uint8Array(bytes).buffer;

// 2x2 tiles, 1 attribute, and a mask patch of 1 byte per row.
const image = [0x82, 0xb1, 0xad, 0x02, 0xb3, 0x0f];
const mask = [0x00, 0x01, 0xf9, 0xf8, 0x02, 0x04];

describe('parseRoomObjectImage', () => {
  it('should parse tiles and attributes.', () => {
    const { tiles, attributes } = parseRoomObjectImage(
      createBuffer(...image),
      2,
      2,
    );

    assert.deepEqual(tiles, [
      [0xb1, 0xad],
      [0xb3, 0xb3],
    ]);
    assert.deepEqual(attributes, [0x0f]);
  });

  it('should pack 4 blocks per attribute byte.', () => {
    // 10x2 tiles is 5 blocks, hence 2 bytes.
    const { attributes } = parseRoomObjectImage(
      createBuffer(0x0a, 0x01, 0x0a, 0x01, 0xaa, 0x02, 0xff),
      10,
      2,
    );

    assert.deepEqual(attributes, [0xaa, 0x02]);
  });

  it('should parse the mask patch only if the room has a mask.', () => {
    const buffer = createBuffer(...image, ...mask);

    assert.equal(parseRoomObjectImage(buffer, 2, 2, false).mask, null);
    assert.deepEqual(parseRoomObjectImage(buffer, 2, 2, true).mask, {
      x: 0,
      width: 1,
      leftMask: 0xf9,
      rightMask: 0xf8,
      rows: [[0x02], [0x04]],
    });
  });

  it('should ignore an out of bounds mask patch.', () => {
    const buffer = createBuffer(...image, 0x00, 0xff, 0x00, 0x00, 0x01);

    assert.equal(parseRoomObjectImage(buffer, 2, 2, true).mask, null);
  });
});
