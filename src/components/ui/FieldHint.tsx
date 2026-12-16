import { useEffect, useId, useRef, useState } from 'react';

interface FieldHintProps {
  hint: string;
}

/** Red required asterisk with hover/click instruction popup. */
export default function FieldHint({ hint }: FieldHintProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <span
      ref={wrapRef}
      className="relative ml-0.5 inline-flex align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label="Field format help"
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={(event) => {
          event.preventDefault();
          setOpen((prev) => !prev);
        }}
        className="cursor-help px-0.5 text-sm font-black leading-none text-red-500 outline-none focus-visible:ring-2 focus-visible:ring-red-300"
      >
        *
      </button>

      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute left-1/2 top-full z-50 mt-1.5 w-max max-w-[220px] -translate-x-1/2 rounded-md bg-[#003D4D] px-2.5 py-1.5 text-left text-[10px] font-medium normal-case tracking-normal text-white shadow-lg"
        >
          {hint}
          <span className="absolute bottom-full left-1/2 h-0 w-0 -translate-x-1/2 border-x-4 border-b-4 border-x-transparent border-b-[#003D4D]" />
        </span>
      )}
    </span>
  );
}

export const FIELD_HINTS = {
  name: 'Use letters and spaces only (e.g. Bhushan Patil).',
  email: 'Use a valid email format (e.g. bhushanpatil@gmail.com).',
  password:
    'Include at least one special character such as @, !, #, or $. Example: bhushan@123',
} as const;
