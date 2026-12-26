import { getMaskRuns } from '../lib/maskUtils';

// Highlight the tiles displayed in front of the sprites.
const RoomMask = ({ width, height, masktable }) => {
  return getMaskRuns(masktable, width).map((run) => (
    <div
      key={`${run.x}-${run.y}`}
      className="pointer-events-none absolute bg-fuchsia-500/60"
      style={{
        width: `${(run.width * 100) / width}%`,
        height: `${100 / height}%`,
        left: `${(run.x * 100) / width}%`,
        top: `${(run.y * 100) / height}%`,
      }}></div>
  ));
};

export default RoomMask;
