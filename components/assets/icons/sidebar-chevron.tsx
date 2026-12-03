export function SidebarChevron({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden
      className={[
        "block shrink-0 text-muted-foreground transition-transform",
        open ? "rotate-90" : "",
        className ?? "",
      ].join(" ")}
    >
      <path
        fill="currentColor"
        d="M6.22 4.22a.75.75 0 0 1 1.06 0L11 8.94a.75.75 0 0 1 0 1.12L7.28 13.78a.75.75 0 1 1-1.06-1.06L9.19 9 6.22 6.06a.75.75 0 0 1 0-1.06Z"
      />
    </svg>
  );
}
