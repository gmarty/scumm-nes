import Serialiser from '../Serialiser.js';

const serialiseRoomNametable = (nametable = [], width = 0) => {
  const serialiser = new Serialiser();

  for (let i = 0; i < nametable.length; i++) {
    // Skip the 2 blank tiles on the left and the padding on the right.
    serialiser.compressArray(nametable[i].slice(2, 2 + width));
  }

  return serialiser.buffer;
};

export default serialiseRoomNametable;
