import { useId, type CSSProperties } from "react";
import type { Turn } from "./engine/city";
import { Person } from "./Workshop";
const ink = "#1a1a1a",
  navy = "#2b4c59",
  red = "#c8232c",
  gold = "#c48b28",
  paper = "#f4f1ea";
const repeat = (n: number, fn: (i: number) => JSX.Element) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{fn(i)}</g>);
function Press({ index }: { index: number }) {
  return (
    <g className="arrive">
      <path
        d="M-22 0V-81L-14 -91H16L24 -83V-65H-6V-28H25V0Z"
        fill={navy}
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-25 -6H27V0H-25ZM-21 -82L-16 -87V-8H-21ZM-5 -64H21V-60H-5Z" />
      <path stroke={gold} d="M-4 -27H23" strokeWidth="4" />
      <g className="die">
        <path d="M4 -67H13V-53H19V-46H-2V-53H4Z" />
        <path d="M0 -49H18" stroke={red} strokeWidth="4" />
      </g>
      <g transform="translate(-9 -75)">
        <circle r="15" fill={paper} stroke={ink} strokeWidth="3" />
        <g className="rotor">
          {repeat(6, (i) => (
            <path
              d="M0 0V-14"
              transform={"rotate(" + 60 * i + ")"}
              stroke={i === 0 ? red : ink}
              strokeWidth="3"
            />
          ))}
          <circle r="4" />
        </g>
      </g>
      <path
        d="M-10 -19H17M-10 -15H17M-10 -11H17"
        stroke={paper}
        strokeWidth="1"
      />
      <text x="8" y="-72" fill={paper} fontSize="10" fontWeight="bold">
        {index + 1}
      </text>
    </g>
  );
}
function Cup({ star = false }: { star?: boolean }) {
  return (
    <g fill={paper} stroke={ink} strokeWidth="1.5">
      <path d="M17 4Q31 2 21 13H16" />
      <path d="M0 0H19L18 19H1Z" />
      <path d="M-1 0H20" stroke={star ? gold : red} strokeWidth="3" />
      <circle cx="10" cy="10" r="4" stroke="none" fill={star ? gold : red} />
    </g>
  );
}
export const machines = (t: Turn) =>
  1 +
  Math.floor(t.policy.equipment / 17) +
  (t.chapter === 2 && t.choice === 1 ? 1 : 0);
export function Hall({ r, rare }: { r: Turn; rare: boolean }) {
  const grid = useId(),
    cut = useId();
  const n = machines(r),
    staff = Math.max(2, Math.round((r.workers - 40) / 7.5)),
    front = Math.min(staff, 6);
  const hallEvent =
    r.event &&
    ["窑炉检修", "煤价上涨", "铁皮短缺", "新釉试烧", "合作运煤"].includes(
      r.event.title,
    )
      ? r.event
      : null;
  const goldGlaze = rare || r.event?.title === "新釉试烧";
  return (
    <svg
      className={"hall" + (r.stopped ? " stopped" : "")}
      viewBox="0 0 440 198"
      fill={ink}
      style={
        {
          "--beat":
            2.55 -
            r.policy.equipment * 0.016 +
            (r.event?.title === "窑炉检修" ? 0.8 : 0) +
            "s",
        } as CSSProperties
      }
      aria-label={"车间示意，" + n + " 台冲床，实际在岗 " + r.workers + " 人"}
    >
      <defs>
        <pattern id={grid} width="18" height="19" patternUnits="userSpaceOnUse">
          <rect width="18" height="19" stroke={navy} fill="#e1dfd4" />
          <path d="M0 12L12 0M4 14L16 2" stroke={paper} strokeWidth="2" />
        </pattern>
        <clipPath id={cut}>
          <path d="M0 0H440V198H0Z" />
        </clipPath>
      </defs>
      <g clipPath={"url(#" + cut + ")"}>
        <rect width="440" y="22" height="82" fill={"url(#" + grid + ")"} />
        {repeat(6, (i) => (
          <path
            transform={"translate(" + i * 88 + " 0)"}
            d="M-3 0H3V114H-3ZM0 0L44 23L88 0H80L44 18L8 0Z"
          />
        ))}
        <path d="M0 0H440V6H0ZM0 20H440V25H0ZM0 28H440V30H0ZM0 98H440V107H0Z" />
        {repeat(4, (i) => (
          <g transform={"translate(" + (40 + 118 * i) + " 0)"}>
            <path d="M-1 0H1V32L14 42H-14L-1 32Z" />
            <path d="M-7 43H7Q0 54 -7 43Z" fill={gold} />
            <path d="M-14 42H14L43 103H-42Z" fill="#ffdf93" opacity=".3" />
          </g>
        ))}
        <path d="M0 111H440V198H0Z" fill="#d6d0c3" />
        {repeat(15, (i) => (
          <path
            d={"M" + (82 + i * 20) + " 111L" + (-98 + i * 45) + " 198"}
            stroke={navy}
            opacity=".4"
          />
        ))}
        {repeat(4, (i) => (
          <path
            d={"M0 " + (111 + i * i * 8) + "h440"}
            stroke={ink}
            opacity=".35"
          />
        ))}
        <path d="M0 113H440V126H0ZM0 156H440V163H0Z" fill={navy} />
        {repeat(n, (i) => (
          <g
            className="machine"
            transform={
              "translate(" +
              (220 + (i - (n - 1) / 2) * Math.min(131, 411 / n)) +
              " 145)"
            }
          >
            <Press index={i} />
          </g>
        ))}
        <path d="M0 136H440V151H0Z" />
        {repeat(28, (i) => (
          <g transform={"translate(" + i * 16 + " 143)"}>
            <circle r="4" fill={paper} />
            <path
              className="roller"
              d="M-3 0H3"
              stroke={navy}
              strokeWidth="2"
            />
          </g>
        ))}
        <g className="cupLine">
          {repeat(12, (i) => (
            <g transform={"translate(" + (-38 + 44 * i) + " 121)scale(.72)"}>
              <Cup star={goldGlaze} />
            </g>
          ))}
        </g>
        {repeat(staff - front, (i) => (
          <g
            className="staff"
            transform={"translate(" + (73 + i * 73) + " 56)scale(.59)"}
          >
            <g className="arrive">
              <Person x={0} flip />
            </g>
          </g>
        ))}
        {repeat(front, (i) => (
          <g
            transform={
              "translate(" + ((i + 0.5) * 440) / front + " 46)scale(.74)"
            }
            className="staff frontStaff"
          >
            <g className="arrive">
              <Person x={0} flip={i % 2 === 1} />
            </g>
          </g>
        ))}
        {/* 前排工人的质检与装箱长条工作台，明确前排工位作业内容 */}
        <g>
          <rect
            x="0"
            y="168"
            width="440"
            height="8"
            fill={gold}
            stroke={ink}
            strokeWidth="2"
          />
          <rect
            x="0"
            y="176"
            width="440"
            height="17"
            fill={navy}
            stroke={ink}
            strokeWidth="2"
          />
          {repeat(front, (i) => {
            const wx = ((i + 0.5) * 440) / front;
            return (
              <g transform={`translate(${wx} 168)`}>
                {/* 正在质检的搪瓷杯 */}
                <g transform="translate(-14 -12)scale(0.58)">
                  <Cup star={goldGlaze} />
                </g>
                {/* 旁边的待封纸箱 */}
                <rect
                  x="4"
                  y="-11"
                  width="18"
                  height="11"
                  fill={paper}
                  stroke={ink}
                  strokeWidth="1.5"
                />
                <path d="M4 -7H22" stroke={red} strokeWidth="1.5" />
              </g>
            );
          })}
        </g>
        {r.stopped && (
          <g transform="translate(138 10)" className="arrive">
            <rect
              width="164"
              height="24"
              rx="2"
              fill={red}
              stroke={ink}
              strokeWidth="2"
            />
            <text
              x="82"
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
        {!r.stopped && hallEvent && (
          <g transform="translate(160 10)" className="arrive">
            <rect
              width="120"
              height="21"
              rx="2"
              fill={
                hallEvent.title === "新釉试烧" || hallEvent.title === "合作运煤"
                  ? gold
                  : red
              }
              stroke={ink}
              strokeWidth="1.8"
            />
            <text
              x="60"
              y="14.5"
              textAnchor="middle"
              fill={
                hallEvent.title === "新釉试烧" || hallEvent.title === "合作运煤"
                  ? ink
                  : paper
              }
              fontSize="10.5"
              fontWeight="900"
            >
              {hallEvent.title}
            </text>
          </g>
        )}
        <path d="M0 193H440V198H0Z" />
      </g>
    </svg>
  );
}
export function Savings({ r }: { r: Turn }) {
  const cash = r.pay - r.daily;
  return (
    <g className="savings" transform="translate(229 173)">
      <path d="M-6 1H91" stroke={ink} strokeWidth="3" />
      {repeat(Math.min(24, Math.ceil(Math.abs(cash) / 5)), (i) => (
        <g
          transform={
            "translate(" +
            (15 + Math.floor(i / 8) * 29) +
            " " +
            (-4 - Math.floor(i % 8) * 5) +
            ")"
          }
        >
          <g className="coin">
            <rect
              x="-13"
              y="-3"
              width="26"
              height="6"
              fill={cash >= 0 ? gold : red}
              stroke={ink}
              strokeWidth="1.4"
            />
            <ellipse
              cy="-3"
              rx="13"
              ry="2.5"
              fill={cash >= 0 ? "#f3c66c" : "#f19288"}
              stroke={ink}
            />
            <path d="M-7 0v2m3 -2v2" stroke={paper} />
          </g>
        </g>
      ))}
    </g>
  );
}
export function Home({ r, rare }: { r: Turn; rare: boolean }) {
  const spare = r.pay - r.daily;
  return (
    <svg viewBox="0 0 400 180" fill={ink} aria-label="工人家庭饭桌与收支">
      <path fill="#dfd9cb" d="M0 0H400V180H0Z" />
      <path d="M0 0H146V113H0Z" stroke={ink} strokeWidth="7" fill={paper} />
      <circle cx="60" cy="61" r="42" fill={red} />
      <path
        d="M0 79L22 60L49 77V62L65 52V28H73V52L103 68L122 54L145 69V109H0Z"
        fill={navy}
      />
      <path d="M68 0H74V112H68ZM0 43H145V49H0ZM0 104H150V115H0Z" />
      <path d="M171 12H263V90H171Z" fill={paper} stroke={ink} strokeWidth="3" />
      <path d="M171 12H263V30H171Z" fill={red} />
      <text x="217" y="57" textAnchor="middle" fontSize="23" fontWeight="800">
        {r.pay} 元
      </text>
      <text x="217" y="79" textAnchor="middle" fontSize="14">
        今日工钱
      </text>
      <path
        d="M0 140L51 109H364L400 140V180H0Z"
        fill={gold}
        stroke={ink}
        strokeWidth="4"
      />
      <path d="M0 159H400V180H0Z" />
      <path d="M0 165H400" stroke={paper} />
      <g transform="translate(24 88)scale(2.5)">
        <Cup star={rare} />
      </g>
      {spare >= 0 && (
        <g className="arrive">
          <path
            fill={paper}
            stroke={ink}
            strokeWidth="2"
            d="M110 121Q113 104 132 104Q151 89 164 105Q180 103 184 121Z"
          />
          <path
            d="M148 91Q139 78 149 67"
            className="steam"
            stroke={ink}
            strokeWidth="2"
            fill="none"
          />
        </g>
      )}
      <path
        d="M106 120H188Q176 164 132 148Z"
        fill={paper}
        stroke={ink}
        strokeWidth="3"
      />
      <path d="M110 127H184" stroke={navy} strokeWidth="4" />
      {spare >= 15 && (
        <g className="arrive" fill={navy}>
          <path d="M212 130Q171 87 204 97L218 120Q226 66 239 92L225 128Q266 82 254 111Z" />
          <ellipse
            cx="225"
            cy="131"
            rx="37"
            ry="6"
            fill={paper}
            stroke={ink}
            strokeWidth="2"
          />
        </g>
      )}
      {spare >= 35 && (
        <g className="arrive">
          {repeat(3, (i) => (
            <circle
              fill={red}
              stroke={ink}
              strokeWidth="2"
              cx={212 + 22 * i}
              cy={141 - (i % 2) * 9}
              r="10"
            />
          ))}
        </g>
      )}
      <g transform="translate(74 -25)">
        <Savings r={r} />
      </g>
      <path d="M325 0V30L293 51H357L328 30V0Z" />
      <circle cx="325" cy="60" r="9" fill={spare >= 0 ? gold : ink} />
      {r.event &&
        ["米价回落", "房租上调", "夏季酷暑", "换班互助"].includes(
          r.event.title,
        ) && (
          <g transform="translate(278 72)" className="arrive">
            <rect
              width="104"
              height="22"
              rx="2"
              fill={
                r.event.title === "米价回落" || r.event.title === "换班互助"
                  ? gold
                  : red
              }
              stroke={ink}
              strokeWidth="2"
            />
            <text
              x="52"
              y="14.5"
              textAnchor="middle"
              fill={
                r.event.title === "米价回落" || r.event.title === "换班互助"
                  ? ink
                  : paper
              }
              fontSize="10.5"
              fontWeight="900"
            >
              {r.event.title}
            </text>
          </g>
        )}
    </svg>
  );
}
export function Bazaar({ r, rare }: { r: Turn; rare: boolean }) {
  const gap = Math.max(0, Math.min(100, r.gap));
  const over = gap > 30;
  const buyers = Math.max(
    1,
    Math.min(
      6,
      Math.round(
        (r.demand / (r.long ? 74 : 30)) * (gap > 50 ? 0.55 : gap > 30 ? 0.75 : 1),
      ),
    ),
  );
  // 滞销率越高，货架残留未售出的杯子越多；畅销时货架大半售空
  const shelfCups = Math.max(3, Math.min(16, Math.round(3 + (gap / 100) * 13)));
  // 滞销率与库存共同驱动店内积压货箱堆叠（0~9 箱）
  const crates =
    gap <= 2
      ? 0
      : Math.min(9, Math.max(1, Math.ceil(gap / 11)));
  // 市场交易节拍：畅销时人流与成交节奏明快，滞销时明显放缓
  const shopBeat = (1.7 + (gap / 100) * 3.6).toFixed(2) + "s";
  const hasSales = r.sold > 0.5;
  return (
    <svg
      className={"bazaar" + (over ? " overStock" : "")}
      style={
        {
          "--beat": shopBeat,
          "--shop-beat": shopBeat,
        } as CSSProperties
      }
      viewBox="0 0 400 180"
      fill={ink}
      aria-label={"商店与滞销积压示意，当前滞销率 " + gap.toFixed(1) + "%"}
    >
      <rect width="400" height="180" fill="#dfd9cb" />
      <path d="M0 0H400V34H0ZM0 33H9V177H0ZM390 33H400V180H390Z" />
      <text
        x="200"
        y="25"
        textAnchor="middle"
        fill={paper}
        fontSize="22"
        fontFamily="var(--serif)"
        fontWeight="900"
        letterSpacing="12"
      >
        浦江搪瓷行
      </text>
      {repeat(4, (i) => (
        <path d={"M" + (12 + i * 95) + " 38h89v81h-89Z"} fill={navy} />
      ))}
      {repeat(2, (i) => (
        <path d={"M0 " + (80 + i * 34) + "H400"} stroke={ink} strokeWidth="6" />
      ))}
      {repeat(shelfCups, (i) => (
        <g
          transform={
            "translate(" +
            (21 + (i % 8) * 47) +
            " " +
            (58 + 34 * Math.floor(i / 8)) +
            ")scale(1.1)"
          }
        >
          <Cup star={rare} />
        </g>
      ))}
      {repeat(16, (i) => (
        <path
          transform={"translate(" + i * 25 + " 32)"}
          d="M0 0H25V18Q13 34 0 18Z"
          fill={i % 2 ? paper : red}
          stroke={ink}
        />
      ))}
      <path d="M0 118H400V150H0Z" fill={gold} stroke={ink} strokeWidth="4" />
      {/* 柜台实时成交动画：搪瓷杯递出与银元落箱 */}
      {hasSales && (
        <g>
          {/* 柜台木钱箱 */}
          <g transform="translate(88 96)">
            <rect
              width="28"
              height="22"
              fill={navy}
              stroke={ink}
              strokeWidth="2"
            />
            <rect x="4" y="4" width="20" height="4" fill={ink} />
            <text
              x="14"
              y="17"
              textAnchor="middle"
              fontSize="8"
              fontWeight="900"
              fill={paper}
            >
              银柜
            </text>
            <g className="saleCoin">
              <circle
                cx="14"
                cy="-10"
                r="5.5"
                fill={over ? red : gold}
                stroke={ink}
                strokeWidth="1.4"
              />
              <circle cx="14" cy="-10" r="2" fill={paper} />
            </g>
          </g>
          {/* 柜台递出的搪瓷杯 */}
          <g className="cupPass">
            <g transform="translate(122 97)scale(0.95)">
              <Cup star={rare} />
            </g>
          </g>
        </g>
      )}
      {/* 滞销积压货箱堆：随滞销率升高从右侧向店堂中央堆叠 */}
      {repeat(crates, (i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 354 - col * 32;
        const cy = 148 - row * 23;
        const alertBox = over && row >= 1;
        return (
          <g transform={`translate(${cx} ${cy})`} className="arrive">
            <rect
              width="30"
              height="22"
              fill={alertBox ? red : gold}
              stroke={ink}
              strokeWidth="2"
            />
            <path
              d="M1 1L29 21M1 21L29 1M0 4H30M0 18H30"
              stroke={ink}
              strokeWidth="1.6"
            />
            <rect x="6" y="8" width="18" height="6" fill={paper} />
            {alertBox && (
              <text
                x="15"
                y="13"
                textAnchor="middle"
                fontSize="6.5"
                fontWeight="900"
                fill={red}
              >
                积压
              </text>
            )}
          </g>
        );
      })}
      {/* 顾客：滞销越高人越少且被货箱挤向左侧 */}
      {repeat(buyers, (i) => (
        <g
          transform={
            "translate(" + (34 + i * (crates >= 4 ? 41 : 50)) + " -20)"
          }
        >
          <g className="shopper" style={{ animationDelay: -i * 0.4 + "s" }}>
            <Person x={0} flip={i % 2 === 1} />
          </g>
        </g>
      ))}
      {/* 店堂实时滞销率水牌与 30% 危机警戒标尺 */}
      <g transform="translate(128 119)">
        <rect
          width="144"
          height="28"
          rx="2"
          fill={over ? red : paper}
          stroke={ink}
          strokeWidth="2.2"
        />
        {over && (
          <circle
            className="alertPulse"
            cx="12"
            cy="9"
            r="3"
            fill="#ffd466"
          />
        )}
        <text
          x={over ? "19" : "8"}
          y="12"
          fontSize="9.5"
          fontWeight="800"
          fill={over ? paper : ink}
        >
          {over ? "滞销预警" : "店内滞销"}
        </text>
        <text
          x="136"
          y="12"
          textAnchor="end"
          fontSize="10.5"
          fontWeight="900"
          fontFamily="var(--mono)"
          fill={over ? paper : red}
        >
          {gap.toFixed(1)}%
        </text>
        <rect
          x="8"
          y="17"
          width="128"
          height="6"
          fill={over ? "#7f1419" : "#d5cfc2"}
          stroke={ink}
          strokeWidth="1"
        />
        <rect
          x="8"
          y="17"
          width={Math.max(2, (128 * gap) / 100)}
          height="6"
          fill={over ? "#ffd466" : red}
        />
        {/* 30% 危机警戒红线 */}
        <line
          x1={8 + 128 * 0.3}
          y1="15"
          x2={8 + 128 * 0.3}
          y2="25"
          stroke={over ? paper : ink}
          strokeWidth="1.6"
        />
      </g>
      {over && (
        <g transform="translate(16 44)" className="arrive">
          <rect
            width="66"
            height="20"
            fill={red}
            stroke={ink}
            strokeWidth="2"
          />
          <text
            x="33"
            y="13.5"
            textAnchor="middle"
            fill={paper}
            fontSize="10"
            fontWeight="900"
          >
            {r.streak ? "警报 " + r.streak + "/3" : "清仓积压"}
          </text>
        </g>
      )}
      {r.event &&
        ["南洋来电", "商场展销", "庙会开市", "春汛封航", "船期推迟"].includes(
          r.event.title,
        ) && (
          <g transform="translate(292 44)" className="arrive">
            <rect
              width="90"
              height="20"
              fill={
                r.event.title === "春汛封航" || r.event.title === "船期推迟"
                  ? navy
                  : gold
              }
              stroke={ink}
              strokeWidth="2"
            />
            <text
              x="45"
              y="13.5"
              textAnchor="middle"
              fill={
                r.event.title === "春汛封航" || r.event.title === "船期推迟"
                  ? paper
                  : ink
              }
              fontSize="10"
              fontWeight="900"
            >
              {r.event.title}
            </text>
          </g>
        )}
      <path d="M0 175H400V180H0Z" />
    </svg>
  );
}
