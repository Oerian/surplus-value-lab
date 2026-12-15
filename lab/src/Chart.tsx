import { useState } from "react";
import { Report } from "./engine/economy";
export const pct = (x: number) => x.toFixed(1) + "%";
export const num = (x: number) => x.toLocaleString("en-US");
export const pad = (x: number) => String(x).padStart(2, "0");
export function Chart({
  data,
  review = false,
}: {
  data: Report[];
  review?: boolean;
}) {
  const [hover, set] = useState<number>();
  const top = Math.max(
    40,
    ...data
      .flatMap((d) => [d.profit, d.gap])
      .map((x) => Math.ceil(x / 20) * 20),
  );
  const x = (i: number) => 6 + (91 * i) / (data.length - 1);
  const floor = Math.min(0, ...data.map((r) => Math.floor(r.profit / 20) * 20));
  const tick = (i: number) => floor + ((top - floor) * i) / 4;
  const y = (n: number) => 6 + (78 * (top - n)) / (top - floor);
  const d = hover === undefined ? undefined : data[hover];
  return (
    <div
      className="plot"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        set(
          Math.round(
            ((((e.clientX - box.left) / box.width) * 100 - 6) / 91) *
              (data.length - 1),
          ),
        );
      }}
      onPointerLeave={() => set(undefined)}
      onClick={() => set(undefined)}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        aria-label="各回合利润率与滞销率走势"
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1="6"
            x2="97"
            y1={y(tick(i))}
            y2={y(tick(i))}
            stroke="#b8b2a7"
            strokeDasharray={i ? "3 4" : ""}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {!review && (
          <line
            x1={x(4.5)}
            x2={x(4.5)}
            y1="3"
            y2="84"
            stroke="#777"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {(["gap", "profit"] as const).map((k) => (
          <polyline
            key={k}
            fill="none"
            stroke={k === "gap" ? "#2b4c59" : "#c8232c"}
            strokeWidth="2.4"
            strokeDasharray={k === "gap" ? "6 4" : ""}
            vectorEffect="non-scaling-stroke"
            points={data.map((r, i) => x(i) + "," + y(r[k])).join(" ")}
          />
        ))}
      </svg>
      {[0, 1, 2, 3, 4].map((i) => (
        <small key={i} style={{ top: y(tick(i)) + "%", right: "95%" }}>
          {tick(i)}%
        </small>
      ))}
      {data.map((r, i) => (
        <div key={i} style={{ left: x(i) + "%" }}>
          {(["gap", "profit"] as const).map((k) => (
            <i key={k} className={k} style={{ top: y(r[k]) + "%" }} />
          ))}
          {(i === data.length - 1 ||
            (i % Math.ceil(data.length / 8) === 0 &&
              data.length - i > Math.ceil(data.length / 8))) && (
            <small style={{ top: "96%" }}>
              {r.round <= 0 ? "试" + (i + 1) : pad(r.round)}
            </small>
          )}
        </div>
      ))}
      {d && (
        <b>
          利润率 {pct(d.profit)}　滞销率 {pct(d.gap)}
        </b>
      )}
    </div>
  );
}
