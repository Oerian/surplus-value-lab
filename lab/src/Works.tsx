import { memo } from "react";
const repeat = (n: number, draw: (i: number) => JSX.Element) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
export default memo(function Works() {
  return (
    <svg className="works" aria-hidden viewBox="0 0 800 180" fill="#1a1a1a">
      <defs>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path
            d="M-1 1L1 -1M0 4L4 0M3 5L5 3"
            stroke="#191919"
            strokeWidth="1.6"
          />
        </pattern>
        <pattern id="brick" width="9" height="5" patternUnits="userSpaceOnUse">
          <path
            d="M0 0H9M0 2.5H9M2 0V2.5M7 2.5V5"
            stroke="#f4f1ea"
            strokeWidth=".55"
          />
        </pattern>
        <pattern id="glass" width="8" height="10" patternUnits="userSpaceOnUse">
          <path
            fill="#f4f1ea"
            d="M0 0h3v4H0zM4 0h3v4H4zM0 5h3v4H0zM4 5h3v4H4z"
          />
        </pattern>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".52"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 .98 0 0 0 0 .91 0 0 0 6 -3.65" />
          <feComposite in2="SourceGraphic" operator="in" />
          <feBlend in2="SourceGraphic" mode="normal" />
        </filter>
        <g id="stack">
          <path d="M-8 0H8L14 160H-14Z" />
          <path d="M-7 0H-2L-3 160H-13Z" fill="#f4f1ea" />
          <path d="M-6 0H5L8 160H-12Z" fill="url(#hatch)" />
          <path d="M-10 0H10V5H-10ZM-9 7H9V10H-9Z" />
          {repeat(8, (i) => (
            <path
              d={`M-${10 + i / 2} ${15 + i * 17}h${20 + i}v2h-${20 + i}Z`}
            />
          ))}
        </g>
        <g id="pole" stroke="#1a1a1a" fill="none">
          <path
            d="M-20 120L-4 20L0 0L4 20L20 120M-18 110L14 87L-11 65L8 48L-5 31L4 20M18 110L-14 87L11 65L-8 48L5 31L-4 20M-4 20H-23L-3 14H3L23 20H4M-7 39H-29L-6 31H6L29 39H7"
            strokeWidth="2"
          />
          <path d="M-22 20v7m44 -7v7m-49 12v7m54 -7v7" strokeWidth="3" />
        </g>
      </defs>
      <g filter="url(#grain)">
        <circle cx="523" cy="107" r="91" fill="#c8232c" />
        <g fill="url(#hatch)">
          {repeat(40, (i) => (
            <rect
              x={50 + i * 20}
              y={128 + Math.sin(i * 17) * 14 + Math.cos(i * 5) * 13}
              width="21"
              height="80"
            />
          ))}
          {repeat(13, (i) => (
            <rect
              x={148 + i * 54}
              y={93 + Math.cos(i * 7) * 30}
              width={3 + (i % 5)}
              height="90"
            />
          ))}
        </g>
        {[
          [369, 53, 0.84],
          [451, 24, 1],
          [649, 46, 0.9],
          [704, 77, 0.63],
        ].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path
              fill="url(#hatch)"
              d="M7 0 Q-13 -25 -43 -17 Q-63 -31 -88 -21 Q-122 -32 -193 -11 Q-91 -21 -85 -8 Q-50 -13 -28 -3 L-7 2Z"
            />
            <use href="#stack" />
          </g>
        ))}
        <path d="M0 180L110 153L160 153V138L213 130V119L296 115V180Z" />
        <g transform="translate(236 128) skewY(-7)">
          <path d="M0 0H123V75H0Z" />
          <path fill="url(#glass)" d="M8 6H112V26H8Z" />
        </g>
        <path d="M320 180V99L392 75L490 101V180Z" />
        <path fill="url(#brick)" d="M322 102L392 80V180H322Z" />
        <path
          fill="url(#glass)"
          d="M330 106H384V126H330ZM330 134H384V154H330Z"
        />
        <path stroke="#f4f1ea" strokeWidth="3" d="M315 104L392 78L492 104" />
        {repeat(6, (i) => (
          <g transform={`translate(${396 + i * 76} ${112 - i * 4})`}>
            <path stroke="#f4f1ea" strokeWidth="1.5" d="M0 96V0L78 30V96Z" />
            <path fill="url(#glass)" d="M6 10L59 30H6ZM6 40H70V60H6Z" />
            <path fill="url(#brick)" d="M0 33H76V39H0ZM0 64H76V90H0Z" />
          </g>
        ))}
        <path d="M577 180V133L730 108L813 126V188Z" />
        <path
          fill="url(#glass)"
          transform="translate(587 139) skewY(-9)"
          d="M0 0H136V20H0Z"
        />
        {repeat(6, (i) => (
          <rect x={598 + i * 23} y="130" width="5" height="34" />
        ))}
        <path d="M74 181L286 147L504 181ZM526 181L734 152L820 164V181Z" />
      </g>
      <use href="#pole" transform="translate(221 73) scale(.94)" />
      <use href="#pole" transform="translate(102 122) scale(.55)" />
      <use href="#pole" transform="translate(758 34) scale(1.25)" />
      <g stroke="#1a1a1a" fill="none">
        {repeat(2, (i) => (
          <path
            transform={`translate(0 ${i * 16})`}
            d="M2 145Q46 154 90 136 Q144 143 200 98 Q258 133 345 106M527 78Q620 120 731 67Q774 81 811 68"
          />
        ))}
      </g>
    </svg>
  );
});
