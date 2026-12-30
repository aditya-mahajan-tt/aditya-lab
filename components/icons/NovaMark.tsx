const arm =
  "M168 46C102 21 8 53 4 106 1 155 96 155 144 98 100 137 25 143 23 106 21 69 102 28 168 46Z";
const trail = "M30 111C37 85 55 70 93 60 63 73 43 90 30 111Z";
const star =
  "M0-10C1.4-2.2 2.2-1.4 10 0 2.2 1.4 1.4 2.2 0 10-1.4 2.2-2.2 1.4-10 0-2.2-1.4-1.4-2.2 0-10Z";

/** Explicit fills also work in generated icons and share cards, outside the site's CSS. */
export function NovaMark({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="#B6FF4A"
      className={className}
      aria-hidden="true"
    >
      <g transform="rotate(-30 100 100)">
        <path d={arm} />
        <path d={trail} />
        <g transform="rotate(180 100 100)">
          <path d={arm} />
          <path d={trail} />
        </g>
      </g>
      <path d={star} transform="translate(100 100) scale(2.3 2.875)" fill="#E9ECEB" />
      <path d={star} transform="translate(53 40) scale(1.1 1.375)" />
      <circle cx="137" cy="159" r="6" fill="#E9ECEB" />
    </svg>
  );
}
