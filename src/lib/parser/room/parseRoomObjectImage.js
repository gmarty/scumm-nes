import Parser from '../Parser.js';

// Parse the image of an object: the tiles, the palette attributes and, in the
// rooms with a mask table, the patch to apply to this mask table.
const parseRoomObjectImage = (
  arrayBuffer,
  width = 0,
  height = 0,
  hasMask = false,
) => {
  const parser = new Parser(arrayBuffer);

  const tiles = Array(height);
  for (let i = 0; i < height; i++) {
    tiles[i] = [];
    let n = 0;
    while (n < width) {
      const loop = parser.getUint8();
      if (loop & 0x80) {
        for (let j = 0; j < (loop & 0x7f); j++) {
          tiles[i][n++] = parser.getUint8();
        }
      } else {
        const data = parser.getUint8();
        for (let j = 0; j < (loop & 0x7f); j++) {
          tiles[i][n++] = data;
        }
      }
    }
  }

  // Each attribute byte covers 4 blocks of 2x2 tiles.
  const attributes = [];
  const attributesNum = (height >> 1) * Math.ceil((width >> 1) / 4);
  for (let i = 0; i < attributesNum; i++) {
    attributes.push(parser.getUint8());
  }

  let mask = null;
  if (hasMask && parser.pointer + 4 <= parser.length) {
    const x = parser.getUint8(); // In bytes, i.e. blocks of 8 tiles.
    const maskWidth = parser.getUint8(); // In bytes too.
    // Bits of the room mask table to keep on the first and last columns.
    const leftMask = parser.getUint8();
    const rightMask = parser.getUint8();

    // Objects sharing the image of another one can read a mask out of bounds.
    if (parser.pointer + height * maskWidth <= parser.length) {
      const rows = Array(height);
      for (let i = 0; i < height; i++) {
        rows[i] = [];
        for (let j = 0; j < maskWidth; j++) {
          rows[i].push(parser.getUint8());
        }
      }
      mask = { x, width: maskWidth, leftMask, rightMask, rows };
    }
  }

  return { tiles, attributes, mask };
};

export default parseRoomObjectImage;
