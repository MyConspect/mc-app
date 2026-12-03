export function SidebarPanelToggleIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden
      className={className}
      fill="none"
    >
      <rect
        x="2.25"
        y="2.75"
        width="11.5"
        height="10.5"
        rx="1.25"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M5.75 2.75v10.5" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M9 8h2.25M10.125 7.125 11 8l-.875.875"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
