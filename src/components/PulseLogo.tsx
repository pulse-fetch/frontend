export function PulseLogo() {
  return (
    <div className="logo">
      <svg
        className="logo-mark"
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="15" cy="15" r="14" stroke="var(--border)" strokeWidth="1.5" />
        <circle className="logo-mark-ring" cx="15" cy="15" r="14" stroke="var(--accent)" strokeWidth="1.5" />
        <path
          d="M4 15H9.5L12 8L16 22L18.5 15H26"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="logo-word">
        pulse<span className="logo-word-accent">-fetch</span>
      </span>
    </div>
  );
}
