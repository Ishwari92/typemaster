/** One choice in a row of toggles. */
export default function Option({ active, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium transition-colors disabled:cursor-default ${
        active ? 'text-accent' : 'text-muted enabled:hover:text-text'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
