import { useId } from "react";
import { Linkage, useMotor } from "./Machinery";
import type { CSSProperties } from "react";
import type { Turn } from "./engine/city";
const ink = "#1a1a1a",
  paper = "#F4F1EA",
  steel = "#2b4c59",
  red = "#c8232c",
  gold = "#c48b28";
const many = (count: number, draw: (i: number) => JSX.Element) =>
  Array.from({ length: count }, (_, i) => <g key={i}>{draw(i)}</g>);
function Flywheel() {
  return (
    <g transform="translate(-20 75)scale(.68)">
      <circle r="36" fill={paper} stroke={ink} strokeWidth="7" />
      <g className="spin">
        {many(8, (i) => (
          <path
            transform={"rotate(" + 45 * i + ")"}
            d="M-3 0L-2 -32H2L4 0Z"
            fill={i === 0 ? red : ink}
          />
        ))}
        <circle r="10" />
        <circle r="4" fill={paper} />
      </g>
    </g>
  );
}
export function Person({ x, flip = false }: { x: number; flip?: boolean }) {
  const coat = flip ? gold : steel;
  return (
    <g transform={`translate(${x} 194)scale(${flip ? -1 : 1} 1)`}>
      <path d="M-13 -52L14 -52L11 -33L14 -6L23 -3V0H2L-1 -35L-10 -7L-4 -3V0H-25L-20 -8Z" />
      <path
        fill={coat}
        stroke={ink}
        strokeWidth="2"
        d="M-17 -46L-12 -79L-3 -88L12 -84L16 -48Z"
      />
      <path d="M-8 -83L-4 -66H7L5 -83H10L15 -47H-8L-6 -64L-11 -79Z" />
      <path d="M-3 -58H9M-2 -55H9" stroke={paper} />
      <g className="nod">
        <path
          fill={paper}
          stroke={ink}
          strokeWidth="1.8"
          d="M-4 -87L-4 -103H12L16 -93H13L12 -87H6V-81Z"
        />
        <path d="M-7 -100V-104Q-6 -115 14 -110L15 -105L23 -102L3 -100L-1 -91L-5 -92Z" />
        <circle cx="10" cy="-97" r="1.5" />
        <path fill={red} d="M-8 -103Q-9 -115 12 -112L15 -105L21 -103Z" />
      </g>
      <g className="arm">
        <path
          fill={paper}
          stroke={ink}
          strokeWidth="2"
          d="M8 -64L12 -51H37L43 -58L34 -57L15 -59Z"
        />
        <path
          d="M-12 -74Q-11 -85 -3 -81L15 -61L5 -51Z"
          fill={coat}
          stroke={ink}
          strokeWidth="2"
        />
        <path d="M-7 -74L7 -59" stroke={paper} />
      </g>
    </g>
  );
}
export function Workshop({
  r,
  paused = false,
  sound = false,
}: {
  r: Turn;
  paused?: boolean;
  sound?: boolean;
}) {
  const shade = useId(),
    pane = useId(),
    conveyor = useId();
  const svg = useMotor(r, paused, sound);
  const workshopEvent =
    r.event &&
    ["窑炉检修", "煤价上涨", "铁皮短缺", "新釉试烧", "合作运煤"].includes(
      r.event.title,
    )
      ? r.event
      : null;
  const beat =
    2.5 -
    r.policy.equipment * 0.016 +
    (r.event?.title === "窑炉检修" ? 0.8 : 0);
  return (
    <svg
      ref={svg}
      className={r.stopped ? "stopped" : undefined}
      aria-label="搪瓷杯车间，冲床成型、工人装配、传送带装箱"
      viewBox="86 0 454 204"
      fill={ink}
      style={
        {
          "--beat": beat + "s",
        } as CSSProperties
      }
    >
      <defs>
        <pattern id={shade} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5L5 0" stroke={ink} strokeWidth=".8" />
        </pattern>
        <pattern id={pane} width="23" height="24" patternUnits="userSpaceOnUse">
          <rect
            width="23"
            height="24"
            fill="#e0dfd6"
            stroke={steel}
            strokeWidth="2"
          />
          <path d="M0 15L15 0M5 19L19 5" stroke={paper} strokeWidth="2" />
        </pattern>
        <clipPath id={conveyor}>
          <path d="M265 98H400V130H265ZM476 98H626V130H476Z" />
        </clipPath>
      </defs>
      <path fill={"url(#" + shade + ")"} d="M0 167H740V194H0Z" />
      {many(4, (i) => (
        <g transform={"translate(" + (12 + i * 182) + " 20)"}>
          <rect
            y="8"
            width="164"
            height="98"
            fill={"url(#" + pane + ")"}
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M-5 109H170M82 8V106" stroke={ink} strokeWidth="4" />
          <path d="M0 0H164L135 21H25Z" fill={steel} />
        </g>
      ))}
      <g opacity=".32" fill={steel}>
        {many(12, (i) => (
          <path
            transform={"translate(" + (74 + i * 43) + " 0)"}
            d={"M0 108V" + (75 + (i % 4) * 6) + "l22 -9v9l20 -9V108Z"}
          />
        ))}
      </g>
      <path d="M0 1H740V13H0ZM0 193H740V199H0Z" />
      {many(8, (i) => (
        <path
          transform={"translate(" + i * 100 + " 0)"}
          d="M0 13L47 32L100 13"
          fill="none"
          stroke={ink}
          strokeWidth="5"
        />
      ))}
      <path stroke={ink} strokeWidth="4" d="M0 32H740M0 39H740" />
      {[121, 357, 584].map((x) => (
        <g transform={"translate(" + x + " 0)"} key={x}>
          <path d="M-2 0H2V44L19 55H-19L-2 44Z" />
          <path d="M-8 56H8Q0 70 -8 56Z" fill={gold} />
          <path d="M-18 55H18L61 129H-62Z" fill="#f6d385" opacity=".24" />
        </g>
      ))}
      <path
        fill={steel}
        stroke={ink}
        strokeWidth="3"
        d="M5 191V142H83V191ZM10 142V126H77V142Z"
      />
      <g transform="translate(70 15)scale(1.25)">
        <Flywheel />
      </g>
      {many(5, (i) => (
        <path stroke={paper} d={`M18 ${155 + i * 5}h50`} />
      ))}
      {many(14, (i) => (
        <circle
          className="dust"
          cx={318 + ((i * 17) % 80)}
          cy={89 + (i % 4) * 10}
          r={0.8 + (i % 2) * 0.4}
          fill={paper}
          style={{ animationDelay: -i * 0.75 + "s" }}
        />
      ))}
      <path d="M144 133H629V147H144ZM154 147H166V194H154ZM592 147H605V194H592Z" />
      <path d="M148 131H626M148 144H626" stroke={ink} strokeWidth="4" />
      {many(24, (i) => (
        <g transform={"translate(" + (155 + i * 20) + " 138)"}>
          <circle r="4" fill={paper} />
          <path className="roller" d="M-3 0H3" stroke={ink} strokeWidth="1.5" />
        </g>
      ))}
      <g clipPath={"url(#" + conveyor + ")"}>
        <g className="carry">
          {many(9, (i) => (
            <g
              transform={"translate(" + (198 + i * 54) + " 110)"}
              stroke={ink}
              strokeWidth="1.8"
              fill={paper}
            >
              <path d="M16 3Q30 1 25 11Q24 15 15 15Z" />
              <path d="M0 0H19L18 19H2Z" />
              <path d="M0 1H20" stroke={red} strokeWidth="3" />
              <path
                d="M10 5L12 9L16 10L12 12L11 16L8 12L5 10L9 9Z"
                fill={red}
                stroke="none"
              />
            </g>
          ))}
        </g>
      </g>
      {[220, 438].map((x, i) => (
        <g className="station" key={x} transform={"translate(" + x + " 0)"}>
          <path
            d="M-46 193V63L-32 49H30L45 65V88H-19V147H48V193Z"
            fill={steel}
            stroke={ink}
            strokeWidth="4"
          />
          <path
            fill={ink}
            d="M-46 193V63L-32 49V193ZM-24 88H39V96H-24ZM-30 161H30V193H-30Z"
          />
          <path
            d="M-28 164H28V192H-28Z"
            fill={"url(#" + shade + ")"}
            stroke={paper}
          />
          <path d="M-50 185H52V193H-50ZM-21 116H-3V143H-21Z" />
          <g className="press">
            <path d="M5 87H21V103H31V111H-5V103H5Z" />
            <path fill={red} d="M-5 104H31V110H-5Z" />
          </g>
          <path
            d="M-26 137H43V147H-26Z"
            fill={gold}
            stroke={ink}
            strokeWidth="3"
          />
          {many(7, (j) => (
            <path
              d={"M" + (-24 + j * 9) + " 145l6 -7"}
              stroke={ink}
              strokeWidth="4"
            />
          ))}
          <Flywheel />
          <Linkage />
          <text x="12" y="75" fontSize="14" fill={paper} fontWeight="bold">
            0{i + 1}
          </text>
        </g>
      ))}
      <g transform="translate(0 17)scale(1 0.92)">
        <Person x={122} />
        {(r.expanding ? r.policy.equipment >= 25 : r.policy.equipment < 65) && (
          <Person x={364} />
        )}
        <Person x={514} flip />
        {(r.expanding ? r.policy.equipment >= 65 : r.policy.equipment < 35) && (
          <Person x={296} flip />
        )}
      </g>
      {many(Math.min(10, Math.ceil(r.stock / 22)), (i) => (
        <g
          transform={`translate(${670 + (i % 2) * 33} ${167 - 27 * Math.floor(i / 2)})`}
        >
          <path d="M0 0H32V26H0Z" fill={gold} stroke={ink} strokeWidth="2" />
          <path
            d="M0 0L32 26M0 26L32 0M0 4H32M0 22H32"
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M2 13H29" stroke={paper} strokeWidth="6" />
        </g>
      ))}
      {r.stopped && (
        <g transform="translate(232 16)" className="arrive">
          <rect
            width="162"
            height="24"
            rx="2"
            fill={red}
            stroke={ink}
            strokeWidth="2"
          />
          <text
            x="81"
            y="16"
            textAnchor="middle"
            fill={paper}
            fontSize="12"
            fontWeight="900"
          >
            停工 2 小时 · 机器停转
          </text>
        </g>
      )}
      {!r.stopped && workshopEvent && (
        <g transform="translate(248 16)" className="arrive">
          <rect
            width="130"
            height="22"
            rx="2"
            fill={
              workshopEvent.title === "新釉试烧" ||
              workshopEvent.title === "合作运煤"
                ? gold
                : red
            }
            stroke={ink}
            strokeWidth="2"
          />
          <text
            x="65"
            y="15"
            textAnchor="middle"
            fill={
              workshopEvent.title === "新釉试烧" ||
              workshopEvent.title === "合作运煤"
                ? ink
                : paper
            }
            fontSize="11"
            fontWeight="900"
          >
            {workshopEvent.title}
          </text>
        </g>
      )}
      <path d="M0 203H740" stroke={ink} strokeWidth="2" />
    </svg>
  );
}
