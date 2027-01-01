import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getObjectName,
  getActorDirection,
  getObjectPreposition,
  isObjectDrawn,
  getJumpScriptId,
} from '../src/lib/objectUtils.js';

describe('getObjectName', () => {
  it('should only trim the trailing @.', () => {
    assert.equal(getObjectName({ name: 'enve@lope@@@' }), 'enve@lope');
    assert.equal(getObjectName({ name: '@@' }), '');
  });
});

describe('getActorDirection', () => {
  it('should only use the 2 lowest bits.', () => {
    assert.equal(getActorDirection({ actorDir: 0 }), 'Left');
    assert.equal(getActorDirection({ actorDir: 3 }), 'Back');
    assert.equal(getActorDirection({ actorDir: 5 }), 'Right');
  });
});

describe('getObjectPreposition', () => {
  const preps = ['in', 'with', 'on', 'to'];

  it('should use one-based ids.', () => {
    assert.equal(getObjectPreposition({ preposition: 1 }, preps), 'in');
    assert.equal(getObjectPreposition({ preposition: 4 }, preps), 'to');
  });

  it('should return null when there is no matching preposition.', () => {
    assert.equal(getObjectPreposition({ preposition: 0 }, preps), null);
    assert.equal(getObjectPreposition({ preposition: 7 }, preps), null);
  });
});

describe('isObjectDrawn', () => {
  // Painting > wall safe > envelope.
  const objects = [
    { parent: 0, parentState: 0 },
    { parent: 1, parentState: 8 },
    { parent: 2, parentState: 8 },
    { parent: 1, parentState: 0 },
  ];

  it('should follow the state of an object without parent.', () => {
    assert.equal(isObjectDrawn(objects, [true], 0), true);
    assert.equal(isObjectDrawn(objects, [false], 0), false);
  });

  it('should hide an object whose parent is not in the expected state.', () => {
    assert.equal(isObjectDrawn(objects, [true, true], 1), true);
    assert.equal(isObjectDrawn(objects, [false, true], 1), false);
    assert.equal(isObjectDrawn(objects, [true, false, false, true], 3), false);
    assert.equal(isObjectDrawn(objects, [false, false, false, true], 3), true);
  });

  it('should check all the ancestors.', () => {
    assert.equal(isObjectDrawn(objects, [true, true, true], 2), true);
    assert.equal(isObjectDrawn(objects, [false, true, true], 2), false);
  });

  it('should not draw objects with an invalid or circular parent.', () => {
    const circular = [
      { parent: 2, parentState: 8 },
      { parent: 1, parentState: 8 },
    ];
    assert.equal(isObjectDrawn(circular, [true, true], 0), false);
    assert.equal(
      isObjectDrawn([{ parent: 9, parentState: 0 }], [true], 0),
      false,
    );
  });
});

describe('getJumpScriptId', () => {
  const scripts = [
    ['Open', [[0x14, []]]],
    ['Close', [[0x16, []]]],
    ['Any verb', [[0x16, []]]],
  ];

  it('should prefer the current script.', () => {
    assert.equal(getJumpScriptId(scripts, 2, '0016'), 2);
  });

  it('should find the target in the script of another verb.', () => {
    assert.equal(getJumpScriptId(scripts, 1, '0014'), 0);
  });

  it('should default to the current script.', () => {
    assert.equal(getJumpScriptId(scripts, 1, '00ff'), 1);
  });
});
