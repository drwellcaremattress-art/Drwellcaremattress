export function Instagram({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="6" />
    <circle cx="12" cy="12" r="4.6" /><circle cx="17.8" cy="6.2" r="1.25" fill="currentColor" stroke="none" />
  </svg>;
}

export function Facebook({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 1a11 11 0 0 0-1.8 21.85V15H7.5v-3.2h2.7V9.25c0-2.7 1.6-4.3 4.2-4.3 1.2 0 2.3.2 2.6.25v2.7h-1.55c-1.4 0-1.75.7-1.75 1.75v2.15h3.1L16.3 15h-2.6v7.86A11 11 0 0 0 12 1Z" />
  </svg>;
}
