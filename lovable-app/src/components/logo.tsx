export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" className="fill-ink-raised" />
      <path d="M8 24 16 7l8 17h-4.4L16 15.6 12.4 24Z" className="fill-coral" />
      <rect x="11" y="20" width="10" height="3.2" rx="1.6" className="fill-cobalt-bright" />
    </svg>
  );
}
