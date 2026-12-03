function MyConspectMark({ className }: { className?: string }) {
  return (
    <svg
      className={["shrink-0", className ?? "size-5"].filter(Boolean).join(" ")}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="4.5"
        y="3.5"
        width="15"
        height="17"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 9.5h8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 12.5h6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 15.5h4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MyConspectLogo({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span
      className={["inline-flex items-center gap-2 text-foreground", className]
        .filter(Boolean)
        .join(" ")}
    >
      <MyConspectMark className={markClassName} />
      <span className="hidden text-[15px] font-semibold leading-none tracking-tight md:inline">
        MyConspect
      </span>
    </span>
  );
}
