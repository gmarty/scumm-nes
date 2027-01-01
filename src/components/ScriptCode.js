import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ScriptCodeInstruction from './ScriptCodeInstruction.js';
import { hex } from '../lib/utils.js';

const ScriptCode = ({
  code,
  idPrefix = '',
  getJumpIdPrefix = () => idPrefix,
}) => {
  const ref = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const id = location.hash.slice(1);
    const row = [...(ref.current?.children ?? [])].find((el) => el.id === id);
    row?.scrollIntoView({ block: 'center' });
  }, [location]);

  if (!code) {
    return null;
  }

  return (
    <div
      ref={ref}
      className="text-xs">
      {code.map(({ 0: address, 1: command }) => (
        <div
          key={hex(address, 4)}
          id={`${idPrefix}L${hex(address, 4)}`}
          className="flex gap-4 px-2 font-monocode">
          <Link
            className="font-thin opacity-50"
            to={`#${idPrefix}L${hex(address, 4)}`}>
            0x{hex(address, 4)}
          </Link>
          <ScriptCodeInstruction
            command={command}
            getJumpIdPrefix={getJumpIdPrefix}
          />
        </div>
      ))}
    </div>
  );
};

export default ScriptCode;
