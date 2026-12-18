export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path d="M8 24 16 7l8 17h-4.4L16 15.6 12.4 24Z" className="fill-primary-foreground" />
    </svg>
  );
}
