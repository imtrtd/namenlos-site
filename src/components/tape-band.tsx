/** Two crossed strips of running slogans. Decorative copies are hidden from screen readers. */
function Strip({ text, className }: { text: string; className: string }) {
  const run = `${text} ✖ `.repeat(4);
  return (
    <div className={`tape ${className}`}>
      <span>{run}</span>
      <span aria-hidden>{run}</span>
    </div>
  );
}

export function TapeBand({ top, bottom }: { top: string; bottom: string }) {
  return (
    <div className="tapes" role="group" aria-label={top}>
      <Strip text={top} className="tape-a" />
      <Strip text={bottom} className="tape-b" />
    </div>
  );
}
