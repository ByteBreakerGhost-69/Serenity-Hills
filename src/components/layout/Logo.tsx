/** Monogram orisinal: tiga garis kontur bukit di dalam lingkaran — bukan salinan logo pihak lain. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3">
      <circle cx="20" cy="20" r="18.5" />
      <path d="M5.5 25.5 C 11 19, 15 17.5, 20 21 C 25 24.5, 29 19, 34.5 16.5" strokeLinecap="round" />
      <path d="M7.5 30 C 13 25, 17 24, 21.5 27 C 26 30, 29.5 26.5, 33 24" strokeLinecap="round" opacity="0.7" />
      <path d="M14 14.5 L20 9.5 L26 14.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
