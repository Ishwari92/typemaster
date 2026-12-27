import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/** A native dialog, which brings focus trapping and Escape to close. */
export default function Modal({ title, open, onClose, wide = false, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`m-auto ${wide ? 'w-[min(42rem,calc(100vw-2rem))]' : 'w-[min(28rem,calc(100vw-2rem))]'} rounded-lg border border-line bg-raised text-text backdrop:bg-black/60 open:animate-rise`}
    >
      <div className="px-6 py-4">
        <div className="flex items-center justify-between pb-2">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title.toLowerCase()}`}
            className="-mr-3 grid size-11 place-items-center rounded-md text-muted hover:text-text"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
