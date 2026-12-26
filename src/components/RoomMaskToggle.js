import { clsx } from 'clsx';

const RoomMaskToggle = ({ showMask, setShowMask, disabled = false }) => {
  return (
    <label
      className={clsx(
        'flex items-center gap-1 self-start text-sm sm:gap-2',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
      )}>
      <input
        type="checkbox"
        checked={showMask && !disabled}
        disabled={disabled}
        onChange={({ target }) => setShowMask(target.checked)}
        className="size-4 cursor-pointer rounded-sm border-slate-300 text-primary-600 focus:ring-primary-600 disabled:cursor-not-allowed"
      />
      Show mask
    </label>
  );
};

export default RoomMaskToggle;
