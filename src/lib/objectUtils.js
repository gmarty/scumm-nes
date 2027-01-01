const ACTOR_DIRECTIONS = ['Left', 'Right', 'Front', 'Back'];

// Trim the padding @ at the end of an object name.
const getObjectName = ({ name }) => name.replace(/@+$/, '');

// Only the 2 lowest bits are the direction.
const getActorDirection = ({ actorDir }) => ACTOR_DIRECTIONS[actorDir & 0x03];

// Preposition ids start at 1, 0 means that the object has no preposition.
const getObjectPreposition = ({ preposition }, preps = []) =>
  preposition === 0 ? null : (preps[preposition - 1] ?? null);

// Return whether an object is drawn, given the state of all the objects in the
// room. An object is only drawn if its parent is in the state it expects, and
// so on up to the top level object.
// Port of the parent check in ScummEngine::drawRoomObjects of ScummVM.
const isObjectDrawn = (objects, objectStates, id) => {
  if (!objectStates[id]) {
    return false;
  }

  const visited = new Set();
  let object = objects[id];
  // The parent is a one-based index, 0 means that the object has no parent.
  while (object?.parent) {
    if (visited.has(object)) {
      return false;
    }
    visited.add(object);

    const parentId = object.parent - 1;
    if (!!objectStates[parentId] !== !!object.parentState) {
      return false;
    }
    object = objects[parentId];
  }

  return !!object;
};

// Return the index of the script containing the target of a jump. It is usually
// the current script, but it can be the script of another verb of the object.
const getJumpScriptId = (scripts, id, target) => {
  const hasTarget = ([, code]) =>
    code.some(([address]) => address === parseInt(target, 16));

  if (hasTarget(scripts[id])) {
    return id;
  }

  const scriptId = scripts.findIndex(hasTarget);
  return scriptId === -1 ? id : scriptId;
};

export {
  getObjectName,
  getActorDirection,
  getObjectPreposition,
  isObjectDrawn,
  getJumpScriptId,
};
