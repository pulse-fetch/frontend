export function PulseWave() {
  return (
    <svg className="pulse-wave" width="72" height="20" viewBox="0 0 72 20" fill="none" aria-hidden="true">
      <path
        className="pulse-wave-path"
        d="M0 10H14L18 3L23 17L27 10H45L49 5L53 15L57 10H72"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
