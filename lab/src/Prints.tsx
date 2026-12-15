import { Savings } from "./Scenes";
import { useId, type CSSProperties } from "react";
import { HarborRig } from "./Machinery";
import type { Turn } from "./engine/city";
const paper = "#f4f1ea",
  ink = "#1a1a1a",
  blue = "#2b4c59",
  red = "#c8232c",
  gold = "#c48b28";
const repeat = (n: number, draw: (i: number) => JSX.Element) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
export function Shift({ r, rare = false }: { r: Turn; rare?: boolean }) {
  const etch = useId();
  return (
    <svg
      viewBox="0 0 400 180"
      aria-label="林师傅在车间，钟面标记从早八点开始的班次"
      fill={ink}
    >
      <defs>
        <pattern id={etch} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0" stroke={ink} strokeWidth="1.1" />
        </pattern>
      </defs>
      <path d="M0 132L400 10V180H0Z" fill={"url(#" + etch + ")"} />
      <circle fill={red} cx="112" cy="112" r="103" />
      <g transform="translate(302 84)">
        <circle r="76" stroke={ink} strokeWidth="3" fill={paper} />
        <circle r="70" stroke={ink} strokeWidth="2" fill="none" />
        <circle
          r="61"
          stroke={gold}
          strokeWidth="9"
          strokeDasharray={(r.policy.hours / 24) * 383.27 + " 400"}
          transform="rotate(30)"
          fill="none"
          className="shiftclock"
        />
        {repeat(24, (i) => (
          <path
            d={i % 3 ? "M0 -66v6" : "M0 -66v11"}
            transform={"rotate(" + i * 15 + ")"}
            stroke={ink}
            strokeWidth={i % 3 ? 1 : 3}
          />
        ))}
        {["0", "6", "12", "18"].map((t, i) => (
          <text
            x={[0, 44, 0, -44][i]}
            y={[-38, 5, 50, 5][i]}
            fontSize="14"
            fontWeight="800"
            textAnchor="middle"
            key={i}
          >
            {t}
          </text>
        ))}
        <path d="M0 0L39 22" stroke={ink} strokeWidth="4" />
        <g
          className="shiftclock"
          style={{ transform: "rotate(" + (8 + r.policy.hours) * 15 + "deg)" }}
        >
          <path d="M-4 8L0 -53L4 8Z" fill={red} />
        </g>
        <g className="seconds">
          <path stroke={red} d="M0 11V-58" />
        </g>
        <circle r="6" />
      </g>
      <g fill="none" stroke={ink} strokeWidth="1.3" opacity=".65">
        {repeat(7, (i) => (
          <path key={i} d={"M" + (22 + i * 6) + " 130l14 -14"} />
        ))}
      </g>
      <g className="breathe">
        <path
          d="M12 180L24 154Q30 143 63 135L95 109L137 106L167 130L210 151L229 180Z"
          fill={blue}
          stroke={ink}
          strokeWidth="3"
        />
        <path d="M17 180L29 153L64 137L44 152L34 180ZM57 180L69 150L65 179M77 128L114 160L124 180H102L83 151L72 157ZM151 128L169 135L164 164L150 152L146 180H134Z" />
        <path
          d="M77 130L111 154L132 180M149 178L166 155L177 160L169 135M42 152L69 140L55 153"
          stroke={paper}
          fill="none"
          strokeWidth="1.8"
        />
        <g className={r.fatigue > 65 ? "tired" : "glance"}>
          <path
            d="M93 85L97 110L87 122L132 161L148 124L146 106Z"
            fill={paper}
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M92 106L130 152L132 129L151 118L130 93Z" />
          <path
            d="M90 45L159 36L162 60L167 69L165 75L177 88L167 92L167 102L163 104L164 116Q163 129 142 125L118 113L100 95Q84 99 85 81Z"
            fill={paper}
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M88 50L160 43L159 57L140 59L119 69L112 88L106 87Q101 71 92 80L99 94L108 95L104 106L95 103L81 78Z" />
          <path
            fill={"url(#" + etch + ")"}
            d="M124 66L142 64L129 94L151 121L119 112L107 98Z"
          />
          <path d="M146 71L156 65L165 66L161 70L153 69Z" />
          <path
            d="M92 136L118 145M85 141L108 152M95 129L104 135M140 150L151 133"
            fill="none"
            stroke={paper}
            opacity=".6"
          />
          <path
            d="M129 62L137 60M125 66L132 64M126 99L134 101M129 104L142 108M132 109L148 113"
            stroke={ink}
            strokeWidth=".9"
          />
          {(r.fatigue >= 35 || r.event?.title === "夏季酷暑") && (
            <path
              className="sweat"
              d="M141 72q-8 12 0 11q4 0 0-11"
              fill={blue}
            />
          )}
          {r.event?.title === "夏季酷暑" && (
            <path
              className="sweat"
              style={{ animationDelay: "-0.7s" }}
              d="M126 80q-6 10 0 9q3 0 0-9"
              fill={blue}
            />
          )}
          <path
            stroke={ink}
            strokeWidth="2.2"
            fill="none"
            d={
              r.pay - r.daily >= 25
                ? "M153 96Q159 104 167 99"
                : r.pay < r.daily
                  ? "M154 103Q159 96 167 99"
                  : "M155 100L167 99"
            }
          />
          <g className="blink">
            <path d="M149 76L161 73L162 76Z" />
            <circle className="pupil" cx="158" cy="76" r="2.6" />
          </g>
          <path
            d="M96 84Q100 80 102 89M151 81L156 82M160 107L165 106M138 115L146 119M164 83L166 87L161 89"
            stroke={ink}
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M82 70Q66 59 74 45L88 29L128 18L159 25L171 41L198 42L186 50L147 54L106 67Z"
            fill={blue}
            stroke={ink}
            strokeWidth="3"
          />
          <path d="M80 65L107 51L171 40L200 42L188 50L142 55L83 73Z" />
          <path
            d="M83 59L115 46L168 36M93 33L126 22L145 26M101 31L106 45"
            fill="none"
            stroke={paper}
            strokeWidth="1.7"
          />
        </g>
      </g>
      <path fill={ink} d="M249 173H400V180H249Z" />
      <path
        stroke={ink}
        strokeWidth="4"
        d="M324 146H365Q389 145 373 160H354"
        fill="none"
      />
      <path
        d="M317 141H360L357 173H321Z"
        fill={paper}
        stroke={ink}
        strokeWidth="3"
      />
      <path d="M315 141H362" stroke={rare ? gold : red} strokeWidth="5" />
      <circle cx="339" cy="157" r="7" fill={rare ? gold : red} />
      <Savings r={r} />
      <path
        className="steam"
        d="M333 133Q324 123 334 113T333 94M345 135Q354 126 345 115"
        fill="none"
        stroke={blue}
        strokeWidth="2"
      />
      {(r.stopped ||
        r.event?.title === "夏季酷暑" ||
        r.event?.title === "换班互助" ||
        r.event?.title === "米价回落" ||
        r.event?.title === "房租上调") && (
        <g transform="translate(12 10)" className="arrive">
          <rect
            width="108"
            height="21"
            rx="2"
            fill={
              r.stopped ||
              r.event?.title === "夏季酷暑" ||
              r.event?.title === "房租上调"
                ? red
                : gold
            }
            stroke={ink}
            strokeWidth="1.8"
          />
          <text
            x="54"
            y="14"
            textAnchor="middle"
            fill={
              r.stopped ||
              r.event?.title === "夏季酷暑" ||
              r.event?.title === "房租上调"
                ? paper
                : ink
            }
            fontSize="10.5"
            fontWeight="900"
          >
            {r.stopped ? "停工 2 小时" : r.event?.title}
          </text>
        </g>
      )}
    </svg>
  );
}
function Crate({ alert = false }: { alert?: boolean }) {
  return (
    <g stroke={ink} strokeWidth="2">
      <path fill={alert ? red : gold} d="M0 0H30V24H0Z" />
      <path d="M1 0L29 24M1 24L29 0M0 4H30M0 20H30" />
      <path d="M8 12H22" stroke={paper} strokeWidth="5" />
    </g>
  );
}
export function Port({ r }: { r: Turn }) {
  const pier = useId();
  const gap = Math.max(0, Math.min(100, r.gap));
  const over = gap > 30;
  const portBlocked =
    r.event?.title === "春汛封航" || r.event?.title === "船期推迟";
  const portBoom =
    r.event?.title === "南洋来电" ||
    r.event?.title === "商场展销" ||
    r.event?.title === "庙会开市";
  const crateCount =
    gap <= 1 && r.stock < 1
      ? 0
      : Math.min(15, Math.max(Math.ceil(r.stock / 18), Math.ceil(gap / 8)));
  const portBeat = (3.6 + (gap / 100) * 6.2).toFixed(2) + "s";
  const shipBeat = (9 + (gap / 100) * 14).toFixed(1) + "s";
  const waveBeat = (2.6 + (gap / 100) * 3.8).toFixed(2) + "s";
  const beltBeat = (1.6 + (gap / 100) * 3.2).toFixed(2) + "s";
  return (
    <svg
      className={
        "portScene" +
        (portBlocked ? " portBlocked" : "") +
        (over ? " overStock" : "")
      }
      style={
        {
          "--port-beat": portBeat,
          "--ship-beat": shipBeat,
          "--wave-beat": waveBeat,
          "--beat": beltBeat,
        } as CSSProperties
      }
      viewBox="0 0 400 180"
      aria-label={
        "江面轮船与码头滞销货箱，当前滞销率 " + gap.toFixed(1) + "%"
      }
      fill={ink}
    >
      <defs>
        <pattern id={pier} width="8" height="9" patternUnits="userSpaceOnUse">
          <path d="M2 1H6V7H2Z" fill={paper} />
        </pattern>
      </defs>
      <circle cx="126" cy="72" r="56" fill={red} />
      <g opacity=".72">
        {repeat(21, (i) => (
          <g
            transform={
              "translate(" + i * 20 + " " + (76 + Math.sin(i * 51) * 13) + ")"
            }
          >
            <path d="M0 0H21V53H0Z" fill={blue} />
            <path d="M0 0H18V46H0Z" fill={"url(#" + pier + ")"} />
          </g>
        ))}
      </g>
      <path
        d="M34 93V44L40 40L55 42V86ZM36 44L44 18L53 44M15 63H29V96H15ZM180 64H213V94H180ZM185 65V54H206V65L197 33L187 65"
        fill={ink}
      />
      <circle cx="45" cy="52" r="5" fill={paper} />
      <path fill={blue} d="M0 108H400V180H0Z" />
      <g className="wave">
        {repeat(40, (i) => (
          <path
            stroke={paper}
            strokeWidth={1 + (i % 2)}
            d={
              "M" +
              (((i * 113) % 425) - 28) +
              " " +
              (116 + ((i * 13) % 63)) +
              "h" +
              (10 + (i % 4) * 5)
            }
          />
        ))}
      </g>
      <g className="gulls">
        {repeat(3, (i) => (
          <g
            transform={
              "translate(" + (18 + i * 18) + " " + (22 + (i % 2) * 9) + ")"
            }
          >
            <path
              className="wings"
              style={{ animationDelay: -i * 0.33 + "s" }}
              d="M-9 -4Q-5 -5 0 0Q5 -5 9 -4"
              fill="none"
              stroke={ink}
              strokeWidth="1.7"
            />
          </g>
        ))}
      </g>
      <g className="ship">
        <path
          className="reflection"
          d="M32 139H160M53 144H145M45 149H134M72 154H105"
          stroke="#171717"
          strokeWidth="3"
          opacity=".45"
          strokeDasharray="31 6 17 8"
        />
        <path
          className="wake"
          d="M2 129H40M9 134H77M117 135H191M160 129H199"
          stroke={paper}
          strokeDasharray="13 8"
          strokeWidth="1.8"
        />
        {!portBlocked &&
          repeat(5, (i) => (
            <circle
              className="puff"
              cx="120"
              cy="63"
              r={3 + i * 0.55}
              fill={ink}
              style={{ animationDelay: -i * 0.58 + "s" }}
            />
          ))}

        <g fill={paper} stroke={ink} strokeWidth="2">
          <path d="M39 111V96H59V84H107V92H150V115Z" />
          <path d="M119 93L114 68H130L135 93Z" fill={red} />
        </g>
        <path d="M13 108L186 110L161 132H38ZM111 64H131V71H112Z" />
        {repeat(10, (i) => (
          <rect x={47 + 10 * i} y="99" width="5" height="5" />
        ))}
        {repeat(11, (i) => (
          <circle cx={49 + 10 * i} cy="117" r="2" fill={paper} />
        ))}
        <path
          d="M44 95V49M27 103L44 57L106 84M169 110L153 61L83 83M153 62V107"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
        />
        <path
          className="pennant"
          fill={red}
          d="M44 49Q50 44 58 51L69 49L64 55L68 60Q55 56 44 60Z"
        />
        <path d="M35 129H165" stroke={red} strokeWidth="4" />
      </g>
      <g stroke={ink} fill="none">
        <path
          d="M296 150L333 23L372 150M309 107L350 84L319 65L338 42M360 107L318 82L348 61L329 41M230 44L332 9L388 37"
          strokeWidth="3"
        />
        <path strokeWidth="6" d="M217 44H383M326 24H342M299 113H370M332 7V28" />
        <path
          strokeWidth="2"
          d="M218 43L233 31L246 43L259 31L273 43L287 31L301 43L315 31L329 43M232 31H370"
        />
        <path d="M363 47H385V70H363Z" fill={blue} strokeWidth="3" />
      </g>
      <HarborRig backlog={crateCount} over={over} />
      <path d="M201 153H400V180H201Z" />
      <path d="M201 158H400" stroke={paper} strokeWidth="2" />
      {/* 码头出货滚轮轨与装船货箱流 */}
      <g>
        <rect x="206" y="147" width="190" height="6" fill={ink} />
        {repeat(12, (i) => (
          <g transform={`translate(${214 + i * 16} 150)`}>
            <circle r="2.6" fill={paper} />
            <path className="roller" d="M-2 0H2" stroke={ink} strokeWidth="1.2" />
          </g>
        ))}
        {!portBlocked && (
          <g className="portSlide">
            <g transform="translate(362 126)scale(0.68)">
              <Crate alert={over} />
            </g>
          </g>
        )}
      </g>
      {repeat(crateCount, (i) => (
        <g
          transform={
            "translate(" +
            (365 - (i % 5) * 31) +
            " " +
            (128 - Math.floor(i / 5) * 25) +
            ")"
          }
        >
          <g className="drop">
            <Crate alert={over && Math.floor(i / 5) >= 1} />
          </g>
        </g>
      ))}
      {/* 封航/加单事件江面视觉反馈 */}
      {portBlocked && (
        <g stroke={paper} strokeWidth="1.2" opacity=".65">
          {repeat(18, (i) => (
            <line
              x1={10 + i * 22}
              y1={8 + (i % 3) * 14}
              x2={2 + i * 22}
              y2={30 + (i % 3) * 14}
            />
          ))}
        </g>
      )}
      {(portBlocked || portBoom) && (
        <g transform="translate(12 10)" className="arrive">
          <rect
            width="92"
            height="20"
            rx="2"
            fill={portBlocked ? red : gold}
            stroke={ink}
            strokeWidth="1.8"
          />
          <text
            x="46"
            y="13.5"
            textAnchor="middle"
            fill={portBlocked ? paper : ink}
            fontSize="10"
            fontWeight="900"
          >
            {r.event?.title}
          </text>
        </g>
      )}
      {/* 码头滞销率水位指示牌（含 30% 危机红线） */}
      <g transform="translate(210 156)">
        <rect
          width="180"
          height="20"
          rx="2"
          fill={over ? red : paper}
          stroke={ink}
          strokeWidth="1.5"
        />
        <text
          x="7"
          y="13.5"
          fontSize="9.5"
          fontWeight="800"
          fill={over ? paper : ink}
        >
          {over ? "滞销超限" : "滞销率"}
        </text>
        <rect
          x="52"
          y="6.5"
          width="82"
          height="7"
          fill={over ? "#7f1419" : "#d5cfc2"}
          stroke={ink}
          strokeWidth="1"
        />
        <rect
          x="52"
          y="6.5"
          width={Math.max(1.5, (82 * gap) / 100)}
          height="7"
          fill={over ? "#ffd466" : red}
        />
        <line
          x1={52 + 82 * 0.3}
          y1="4.5"
          x2={52 + 82 * 0.3}
          y2="15.5"
          stroke={over ? paper : ink}
          strokeWidth="1.5"
        />
        <text
          x="174"
          y="13.5"
          textAnchor="end"
          fontSize="10"
          fontWeight="900"
          fontFamily="var(--mono)"
          fill={over ? paper : red}
        >
          {gap.toFixed(0)}%
        </text>
      </g>
    </svg>
  );
}
