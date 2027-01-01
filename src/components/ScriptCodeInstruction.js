import { Link } from 'react-router-dom';
import { hex } from '../lib/utils.js';

// Ids stored in variables are only known when the game runs, so they have no link.
const ResourceLink = ({ path, id, children }) =>
  !String(id).toUpperCase().startsWith('VAR') ? (
    <Link
      className="underline"
      to={`${path}${id}`}>
      {children}
    </Link>
  ) : (
    children
  );

const prettifyArguments = (operation, getJumpIdPrefix) => {
  const opCode = operation[0];
  let args = operation.slice(2);

  switch (opCode) {
    // resourceRoutines
    case 0x0c:
    case 0x8c:
      if (args[0].endsWith('Costume')) {
        // No link, the costume set in use is only known when the game runs.
        args = [`${args[0]}(${args[1]})`];
      } else if (args[0].endsWith('Room')) {
        args = [
          <ResourceLink
            path="/rooms/"
            id={args[1]}>
            {args[0]}({args[1]})
          </ResourceLink>,
        ];
      } else if (args[0].endsWith('Script')) {
        args = [
          <ResourceLink
            path="/scripts/"
            id={args[1]}>
            {args[0]}({args[1]})
          </ResourceLink>,
        ];
      }
      break;
    // actorOps
    case 0x13:
    case 0x53:
    case 0x93:
    case 0xd3:
      if (args[1] === 'Color') {
        args = [args[0], `${args[1]}(${args[3]}, ${args[2]})`];
      } else if (args[1] === 'Name') {
        args = [args[0], `${args[1]}("${args[2]}")`];
      } else {
        args = [args[0], `${args[1]}(${args[2]})`];
      }
      break;
    case 0x18: // goTo
      args = [
        <ResourceLink
          path={`#${getJumpIdPrefix(args[0])}L`}
          id={args[0]}>
          0x{args[0]}
        </ResourceLink>,
      ];
      break;
    // loadRoomWithEgo
    case 0x24:
    case 0x64:
    case 0xa4:
    case 0xe4:
      args = [
        args[0],
        <ResourceLink
          path="/rooms/"
          id={args[1]}>
          {args[1]}
        </ResourceLink>,
        args[2],
        args[3],
      ];
      break;
    // loadRoom
    case 0x72:
    case 0xf2:
      args = [
        <ResourceLink
          path="/rooms/"
          id={args[0]}>
          {args[0]}
        </ResourceLink>,
      ];
      break;
    // putActorInRoom
    case 0x2d:
    case 0x6d:
    case 0xad:
    case 0xed:
      args = [
        args[0],
        <ResourceLink
          path="/rooms/"
          id={args[1]}>
          {args[1]}
        </ResourceLink>,
      ];
      break;
    case 0x42: // startScript
    case 0xc2:
    case 0x62: // stopScript
    case 0xe2:
    case 0x4a: // chainScript
    case 0xca:
      args = [
        <ResourceLink
          path="/scripts/"
          id={args[0]}>
          {args[0]}
        </ResourceLink>,
      ];
      break;
    case 0x48: // isEqual
    case 0xc8: // isEqual
    case 0x78: // isGreater
    case 0xf8: // isGreater
    case 0x04: // isGreaterEqual
    case 0x84: // isGreaterEqual
    case 0x44: // isLess
    case 0xc4: // isLess
    case 0x08: // isNotEqual
    case 0x88: // isNotEqual
    case 0x38: // lessOrEqual
    case 0xb8: // lessOrEqual
      args = [
        args[0],
        args[1],
        <ResourceLink
          path={`#${getJumpIdPrefix(args[2])}L`}
          id={args[2]}>
          0x{args[2]}
        </ResourceLink>,
      ];
      break;
    case 0x28: // equalZero
    case 0xa8: // notEqualZero
      args = [
        args[0],
        <ResourceLink
          path={`#${getJumpIdPrefix(args[1])}L`}
          id={args[1]}>
          0x{args[1]}
        </ResourceLink>,
      ];
      break;
    case 0x3f: // ifNotState01
    case 0xbf: // ifNotState01
    case 0x5f: // ifNotState02
    case 0xdf: // ifNotState02
    case 0x2f: // ifNotState04
    case 0xaf: // ifNotState04
    case 0x0f: // ifNotState08
    case 0x8f: // ifNotState08
    case 0x7f: // ifState01
    case 0xff: // ifState01
    case 0x1f: // ifState02
    case 0x9f: // ifState02
    case 0x6f: // ifState04
    case 0xef: // ifState04
    case 0x4f: // ifState08
    case 0xcf: // ifState08
      args = [
        args[0],
        <ResourceLink
          path={`#${getJumpIdPrefix(args[1])}L`}
          id={args[1]}>
          0x{args[1]}
        </ResourceLink>,
      ];
      break;

    default:
      break;
  }
  return args;
};

const ScriptCodeInstruction = ({ command, getJumpIdPrefix }) => {
  const opCode = hex(command[0], 2);
  const instruction = command[1];
  const args = prettifyArguments(command, getJumpIdPrefix);

  return (
    <pre>
      <span className="text-primary-600 dark:text-primary-300">
        (${opCode}) {instruction}
      </span>{' '}
      {args.map((arg, i) => (
        <span key={`${i}`}>
          {arg}
          {i < args.length - 1 ? <span className={'opacity-50'}>, </span> : ''}
        </span>
      ))}
    </pre>
  );
};

export default ScriptCodeInstruction;
