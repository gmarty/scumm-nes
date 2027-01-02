import Parser from './Parser.js';

const assert = console.assert;

const parseCharsets = (
  arrayBuffer,
  i = 0,
  offset = 0,
  characterMapping = {},
) => {
  const parser = new Parser(arrayBuffer, characterMapping);
  const metadata = {
    id: i,
    offset,
    size: arrayBuffer.byteLength,
  };

  // Tile ids in the base tileset, from character 0x20 (space) to 0x7f.
  const tiles = [];
  for (let i = 0; i < 96; i++) {
    tiles.push(parser.getUint8());
  }

  assert(tiles[0] === 0, 'The tile of the space character is not 0.');

  // The first 48 characters are in the order of their tiles. They are followed
  // by the special characters of the language. Unused by ScummVM.
  const characters = [];
  while (parser.pointer < parser.length) {
    characters.push(parser.getChar());
  }

  assert(characters.length >= 48, 'There are less than 48 characters.');

  return {
    metadata,
    tiles,
    characters,
  };
};

export default parseCharsets;
