import { suite, test } from 'node:test';
import assert from 'node:assert';
import parseScript from '../src/lib/parser/parseScript.js';

const parse = (id, code) => {
  const size = code.length + 4;
  return parseScript(new Uint8Array([size, 0, 0, 0, ...code]).buffer, id).code;
};
const names = (code) => code.map(([, row]) => row[1]);

suite('parseScript', () => {
  test('ignores unreachable data after stopScript 0', () => {
    // stopScript 0, followed by the string "It" without a print opcode.
    const code = parse(59, [0x62, 0x00, 0x49, 0x74, 0x00, 0xa0]);
    assert.deepStrictEqual(names(code), ['stopScript']);
  });

  test('keeps the stopObjectCode closing a script after stopScript 0', () => {
    const code = parse(1, [0x62, 0x00, 0xa0]);
    assert.deepStrictEqual(names(code), ['stopScript', 'stopObjectCode']);
  });

  test('continues after stopScript 0 when the code is jumped to', () => {
    // equalZero jumps over stopScript 0 to breakHere.
    const code = parse(1, [0x28, 0x32, 0x02, 0x00, 0x62, 0x00, 0x80, 0x00]);
    assert.deepStrictEqual(names(code), [
      'equalZero',
      'stopScript',
      'breakHere',
      'stopObjectCode',
    ]);
  });

  test('continues after startScript 0', () => {
    const code = parse(1, [0x42, 0x00, 0x80, 0x00]);
    assert.deepStrictEqual(names(code), [
      'startScript',
      'breakHere',
      'stopObjectCode',
    ]);
  });

  test('continues after stopScript with another script id', () => {
    const code = parse(1, [0x62, 0x05, 0x80, 0x00]);
    assert.deepStrictEqual(names(code), [
      'stopScript',
      'breakHere',
      'stopObjectCode',
    ]);
  });
});
