import Parser from '../Parser.js';
import parseScriptCode from '../parseScriptCode.js';
import { verbs } from '../../opcodes.js';

// Parse the scripts of an object: a table of verb ids and entry points, ending
// with 0x00, followed by the code of the scripts.
// Entry points and script addresses are relative to the start of the object, as
// a script can jump into the script of another verb.
const parseRoomObjectScripts = (arrayBuffer, characters = {}) => {
  const parser = new Parser(arrayBuffer.slice(0x0f));

  const scripts = [];
  while (parser.pointer < parser.length) {
    const verbId = parser.getUint8();
    if (verbId === 0) {
      // End of objects scripts (usually beginning of name offset).
      break;
    }

    const entrypoint = parser.getUint8();

    const scriptParser = new Parser(arrayBuffer.slice(entrypoint), characters);
    const script = parseScriptCode(scriptParser, 0, entrypoint);
    scripts.push([verbs[verbId] ?? `(${verbId})`, script]);
  }

  return { scripts };
};

export default parseRoomObjectScripts;
