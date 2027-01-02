import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import parseTitles from '../src/lib/parser/parseTitles.js';

const palette = Array(16)
  .fill()
  .map((unused, i) => i);

// A title screen made of a single tile.
const createBuffer = () =>
  new Uint8Array([
    ...[0x00, 0x00, 0x10, 0x0f],
    // Tileset: 1 tile of 16 bytes.
    ...[0x00, 0x10, 0xff],
    // Nametable: 32x30 tiles, as 8 runs of 120 bytes.
    ...[0x01, 0x00, 0x20, 0x1f, 0x1d],
    ...Array(8).fill([0x78, 0x00]).flat(),
    // Attributes: 8x8 bytes.
    ...[0x02, 0xc0, 0x23, 0x07, 0x07],
    ...[0x40, 0xaa],
    0x03,
    ...palette,
    0xff,
  ]).buffer;

describe('parseTitles', () => {
  it('should parse a title screen.', () => {
    const title = parseTitles(createBuffer());

    assert.equal(title.numberOfTiles, 1);
    assert.equal(title.nametable.length, 30);
    assert.equal(title.attributes.length, 64);
    assert.deepEqual(title.palette, palette);
    assert.equal(title.endOfData, 0xff);
  });

  it('should include the palette and the end of data in the size.', () => {
    const buffer = createBuffer();
    const { metadata, map } = parseTitles(buffer);

    const { to } = map.find(({ type }) => type === 'palette');
    assert.equal(metadata.size, buffer.byteLength);
    assert.equal(metadata.size, to + 1);
  });
});
