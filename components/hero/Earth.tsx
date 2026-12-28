// A schematic hemisphere centred on the Indian Ocean. The map is ornamental,
// so the About link survives blocked scripts, missing canvas and low quality.
export function Earth() {
  return (
    <svg viewBox="-108 -108 216 216" aria-hidden="true">
      <defs>
        <clipPath id="globe-edge">
          <circle r="98" />
        </clipPath>
        <pattern id="land-dots" width="3" height="3" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.1" fill="var(--color-accent)" />
        </pattern>
        <radialGradient id="sea" cx="24%" cy="18%" r="82%">
          <stop stopColor="var(--color-border-strong)" />
          <stop offset="1" stopColor="var(--color-bg)" />
        </radialGradient>
        <radialGradient id="night" cx="25%" cy="30%" r="80%">
          <stop offset=".36" stopColor="var(--color-bg)" stopOpacity="0" />
          <stop offset=".94" stopColor="var(--color-bg)" stopOpacity=".84" />
          <stop offset="1" stopColor="var(--color-accent-dim)" stopOpacity=".36" />
        </radialGradient>
      </defs>
      <circle r="98" fill="url(#sea)" />
      <g clipPath="url(#globe-edge)" transform="rotate(-14)">
        <g stroke="var(--color-text-muted)" fill="none" strokeWidth=".48" opacity=".5">
          {[24, 47, 68, 84, 94].map((x) => (
            <ellipse key={x} rx={x} ry="98" />
          ))}
          {[-90, -74, -54, -30, -5, 20, 44, 65, 82, 94].map((y) => (
            <path key={y} d={`M-100 ${y - 18} Q0 ${y + 18} 100 ${y - 18}`} />
          ))}
          <path d="M0 -98V98" />
        </g>
        <path
          fill="url(#land-dots)"
          d="M-99 -25 L-81 -38 -62 -36 -57 -30 -38 -30 -32 -22 -21 -4 -11 -6 -16 4 -28 15 -27 29 -36 37 -36 45 -47 63 -61 67 -67 52 -68 36 -77 23 -74 11 -83 4 -101 2 Z
        M-25 31 L-19 25 -21 42 -27 47 -29 42Z
        M-78 -54 L-66 -61 -67 -72 -43 -82 -34 -79 -26 -89 -6 -87 0 -96 20 -92 25 -86 44 -88 57 -76 87 -71 98 -48 88 -44 77 -51 71 -37 61 -36 67 -28 60 -20 48 -19 43 -10 47 -1 43 5 37 2 34 -7 30 -12 33 4 39 13 33 12 26 -3 22 -14 14 -13 10 -4 4 0 2 9 -3 5 -8 -13 -15 -18 -26 -22 -23 -16 -15 -14 -17 -8 -30 -5 -40 -28 -54 -35 -65 -38 -70 -47 -78 -47Z
        M3 10 l4 6 -4 2Z M32 13l17 12 -8 0 -13 -13Z M44 26l21 5 -9 1 -13 -3Z M49 17l9 -7 4 7 -6 7 -6 -2Z M62 6l6 6 -2 -10Z M71 25l8 -2 13 8 -9 0Z M64 42l9 -5 5 5 5 -7 8 16 -6 17 -9 4 -8 -8 -13 -1 -2 -12Z"
        />
        <circle r="98" fill="url(#night)" />
      </g>
      <circle r="98" stroke="var(--color-accent)" strokeOpacity=".6" strokeWidth=".8" fill="none" />
      <circle
        r="104"
        stroke="var(--color-text)"
        strokeOpacity=".5"
        strokeWidth="2"
        strokeDasharray=".55 5.5"
        fill="none"
      />
    </svg>
  );
}
