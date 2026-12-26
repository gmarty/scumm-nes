// Return the horizontal runs of masked tiles in a room, in tile coordinates.
// Sprites are displayed behind the background on masked tiles.
// Each bit of the mask table is a tile, the lowest bit being the leftmost one.
const getMaskRuns = ({ hasMask, masktableObj }, width) => {
  if (!hasMask) {
    return [];
  }

  const runs = [];
  masktableObj.forEach((bytes, y) => {
    let run = null;
    for (let x = 0; x < width; x++) {
      if (!((bytes[x >> 3] >> (x & 7)) & 1)) {
        run = null;
        continue;
      }
      if (!run) {
        run = { x, y, width: 0 };
        runs.push(run);
      }
      run.width++;
    }
  });

  return runs;
};

export { getMaskRuns };
