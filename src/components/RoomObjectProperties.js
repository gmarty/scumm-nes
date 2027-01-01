import ScriptCode from './ScriptCode';
import {
  getObjectName,
  getActorDirection,
  getObjectPreposition,
  getJumpScriptId,
} from '../lib/objectUtils';

const RoomObjectProperties = ({ object, preps }) => {
  if (!object) {
    return (
      <div className="text-xs">Click the inspect icon next to an object.</div>
    );
  }

  const preposition = getObjectPreposition(object, preps);

  return (
    <div className="text-xs">
      <h2 className="text-sm">Properties</h2>

      <div>
        <span>ID: </span>
        <span>{object.num}</span>
      </div>
      <div>
        <span>Name: </span>
        <span>{getObjectName(object) || <i>Unnamed object</i>}</span>
      </div>
      <div>
        <span>Position: </span>
        <span>
          {object.x}, {object.y}
        </span>
      </div>
      <div>
        <span>Dimension: </span>
        <span>
          {object.width} x {object.height}
        </span>
      </div>
      <div>
        <span>Walk to: </span>
        <span>
          {object.walkToX}, {object.walkToY}
        </span>
      </div>
      <div>
        <span>Player faces: </span>
        <span>{getActorDirection(object)}</span>
      </div>
      <div>
        <span>Preposition: </span>
        <span>{preposition ? <q>{preposition}</q> : 'None'}</span>
      </div>

      {object?.scripts?.length > 0 && <h2 className="pt-4 text-sm">Scripts</h2>}

      {object?.scripts?.map(([verb, code], i) => (
        <div key={i}>
          <h3>{verb}</h3>
          <ScriptCode
            code={code}
            idPrefix={`verb-${i}-`}
            getJumpIdPrefix={(target) =>
              `verb-${getJumpScriptId(object.scripts, i, target)}-`
            }
          />
        </div>
      ))}
    </div>
  );
};

export default RoomObjectProperties;
