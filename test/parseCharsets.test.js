import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import parseCharsets from '../src/lib/parser/parseCharsets.js';

// 96 tiles, 48 characters, and the special characters.
const createBuffer = (...specialCharacters) =>
  new Uint8Array([
    ...Array(96)
      .fill()
      .map((unused, i) => i),
    ...Array(48).fill('a'.codePointAt(0)),
    ...specialCharacters.map((char) => char.codePointAt(0)),
  ]).buffer;

describe('parseCharsets', () => {
  it('should set the offset and the buffer size in metadata.', () => {
    const { metadata } = parseCharsets(createBuffer('['), 0, 0xabc);

    assert.equal(metadata.offset, 0xabc);
    assert.equal(metadata.size, 145);
  });

  it('should parse the tile of each character.', () => {
    const { tiles } = parseCharsets(createBuffer());

    assert.equal(tiles.length, 96);
    assert.equal(tiles['A'.codePointAt(0) - 0x20], 0x21);
  });

  it('should parse characters according to the character mapping.', () => {
    const { characters } = parseCharsets(createBuffer('[', '<'), 0, 0, {
      '[': 'é',
      '<': 'à',
    });

    assert.equal(characters.length, 50);
    assert.deepEqual(characters.slice(48), ['é', 'à']);
  });
});
