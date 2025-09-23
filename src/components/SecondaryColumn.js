const SecondaryColumn = ({ children }) => (
  <nav className="shrink-0 overflow-y-auto bg-slate-200 text-xs text-nowrap md:text-sm">
    <ol>{children}</ol>
  </nav>
);

export default SecondaryColumn;
