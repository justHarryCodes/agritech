type Props = { size?: number; bg?: string; fg?: string };

export default function Logo({ size = 28, bg = "#EDE383", fg = "#365004" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <circle cx="16" cy="16" r="15" fill={bg} />
      <path
        d="M16 25V14m0 0c0-4 3-6.5 7.5-6.5 0 4.2-3 6.5-7.5 6.5Zm0 4c0-3.2-2.4-5-6-5 0 3.4 2.4 5 6 5Z"
        stroke={fg}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
