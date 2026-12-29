const WAX = "M8-188c58-8 103 20 139 58 38 40 51 83 43 136-7 55-27 100-73 133-42 31-86 53-139 45-55-8-99-33-131-78-31-43-43-88-33-141 9-51 33-91 76-119 37-25 73-28 118-34z";

/** O lacre de cera. É também o sol da paisagem. `plain`: cera ainda sem a marca. */
export function Seal({ className = "", plain }: { className?: string; plain?: boolean }) {
  return (
    <svg viewBox="-200 -200 400 400" className={className} aria-hidden="true">
      <path fill="#b9481f" d={WAX} />
      <path fill="#f2794b" d={WAX} transform="translate(-3 -8) scale(.965)" />
      <path fill="none" stroke="#ffab86" strokeWidth="9" strokeLinecap="round" d="M-152-66C-134-116-94-152-38-164" />
      {!plain && (
        <>
          <circle r="124" fill="#dd6335" cy="-4" />
          <circle r="124" fill="none" stroke="#a83c14" strokeWidth="7" cy="-7" />
          <path fill="#7f2a0b" d="M0-86C9-22 22-9 86 0 22 9 9 22 0 86-9 22-22 9-86 0-22-9-9-22 0-86z" transform="translate(0 -9)" />
          <path fill="#ffb596" d="M0-82C9-21 21-9 82 0 21 9 9 21 0 82-9 21-21 9-82 0-21-9-9-21 0-82z" />
        </>
      )}
    </svg>
  );
}
