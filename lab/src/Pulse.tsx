import { Turn } from "./engine/city";
import { trials } from "./engine/economy";
import { num, pct } from "./Chart";
import { collectibles } from "./engine/secrets";
import { endingCatalog } from "./engine/story";
import type { LabArchive } from "./engine/storage";
function Lines({ history, r }: { history: Turn[]; r: Turn }) {
  const data = [...trials, ...history, r];
  const high = Math.max(
    60,
    ...data.map((t) => 20 * Math.ceil(Math.max(t.gap, t.profit) / 20)),
  );
  const low = Math.min(0, ...data.map((t) => t.profit));
  const x = (i: number) => 1 + (97 * i) / (data.length - 1),
    y = (v: number) => 92 - ((v - low) * 84) / (high - low);
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-label="利润率和滞销率，最右一点为当前预览"
    >
      {[0, 30, high].map((v) => (
        <line
          key={v}
          x1="1"
          x2="99"
          y1={y(v)}
          y2={y(v)}
          stroke={v === 30 ? "#a69f91" : "#d5cfc2"}
          strokeDasharray={v === 30 ? "3 4" : undefined}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <line
        x1={x(4.5)}
        x2={x(4.5)}
        y1="2"
        y2="97"
        stroke="#8b857e"
        strokeDasharray="2 3"
        vectorEffect="non-scaling-stroke"
      />
      {(["profit", "gap"] as const).map((k) => (
        <g key={k} fill="none" stroke={k === "profit" ? "#c8232c" : "#2b4c59"}>
          <polyline
            points={data.map((t, i) => x(i) + "," + y(t[k])).join(" ")}
            strokeWidth="2"
            strokeDasharray={k === "gap" ? "5 3" : undefined}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={98}
            x2={98}
            y1={y(r[k])}
            y2={y(r[k]) + 0.05}
            strokeWidth="6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      ))}
    </svg>
  );
}
export function Pulse({
  r,
  history,
  open,
}: {
  r: Turn;
  history: Turn[];
  open: () => void;
}) {
  return (
    <button className="pulse" onClick={open} aria-label="放大实时经济账本">
      <span className="composition">
        <span className="line">
          <b>
            商品价值 <i>W</i>
          </b>
          <strong>{num(r.W)} 元</strong>
        </span>
        <span className="segments">
          {(["c", "v", "m"] as const).map((k) => (
            <i
              key={k}
              className={k}
              style={{
                width:
                  (100 *
                    (r.m < 0 && k === "v" ? r.v + r.m : Math.max(0, r[k]))) /
                    r.W +
                  "%",
              }}
            />
          ))}
        </span>
        <span className="amounts">
          {(["c", "v", "m"] as const).map((k, i) => (
            <span key={k}>
              <i className={k} />
              <em>{["不变", "可变", "剩余"][i]}</em>
              {k} <b>{num(r[k])}</b>
            </span>
          ))}
        </span>
      </span>
      <span className="rates">
        <span className="line">
          <b>
            剩余价值率 <i>m′</i>
          </b>
          <strong>{pct(r.rate)}</strong>
        </span>
        <span className="line">
          <b>
            资本有机构成 <i>c:v</i>
          </b>
          <strong>{r.composition.toFixed(2)}:1</strong>
        </span>
        <span className="line">
          <b>需求 / 供给</b>
          <strong>
            {Math.round(r.demand)} / {Math.round(r.supply)}
          </strong>
        </span>
      </span>
      <span className="spark">
        <span className="line">
          <b>试产与本局</b>
          <span className="keys">
            <span>利润率</span>
            <span>滞销率</span>
          </span>
        </span>
        <Lines history={history} r={r} />
      </span>
    </button>
  );
}
export function Album({
  history,
  archive,
}: {
  history: Turn[];
  archive?: LabArchive;
}) {
  const items = collectibles(history);
  const savedSet = new Set(archive?.achievements ?? []);
  const unlockedThisRun = items.filter((s) => s.round).length;
  const unlockedTotal = items.filter(
    (s) => s.round || savedSet.has(s.id),
  ).length;
  const endingSet = new Set(archive?.endings ?? []);
  return (
    <div className="album">
      <h3>
        实验室成就 · 本局 {unlockedThisRun}/{items.length}
        {archive ? ` · 累计 ${unlockedTotal}/${items.length}` : ""}
      </h3>
      <div className="achievementGrid">
        {items.map((s) => {
          const ever = savedSet.has(s.id);
          const got = Boolean(s.round) || ever;
          return (
            <div
              className={s.round ? "earned" : ever ? "earned savedOnly" : "locked"}
              key={s.id}
            >
              <b>{got ? s.symbol : "?"}</b>
              <div>
                <strong>
                  {got
                    ? s.name
                    : s.category === "隐藏成就"
                      ? "隐藏成就"
                      : s.name}
                  <em className="achTag">
                    {s.round
                      ? "第 " + s.round + " 轮"
                      : ever
                        ? "历史已解锁"
                        : s.category}
                  </em>
                </strong>
                <p>{got ? s.story : s.hint}</p>
              </div>
            </div>
          );
        })}
      </div>
      <h3>
        结局图鉴 · {endingSet.size} / {endingCatalog.length}
        {archive && archive.totalRuns > 0
          ? `（累计完赛 ${archive.totalRuns} 局）`
          : ""}
      </h3>
      <div className="endingGrid">
        {endingCatalog.map((e) => {
          const seen = endingSet.has(e.title);
          return (
            <div className={seen ? "earned" : "locked"} key={e.title}>
              <b>{seen ? e.stamp : "未"}</b>
              <div>
                <strong>{seen ? e.title : "未发现结局"}</strong>
                <p>{e.hint}</p>
              </div>
            </div>
          );
        })}
      </div>
      <h3>长局路线进度</h3>
      {[
        [1, 6, 8],
        [2, 3, 7],
      ].map((path, i) => (
        <p key={i}>
          {i
            ? "从夜校到师徒带教，再到技工班"
            : "从街坊联购到工人合作社，再到自营商店"}{" "}
          ·{" "}
          {
            path.filter((n) =>
              history.some(
                (t) => t.long && t.chapter === n - 1 && t.choice === 3,
              ),
            ).length
          }
          /3
        </p>
      ))}
      <p>
        扩建招工达到 95 人的回合 ·{" "}
        {history.filter((t) => t.expanding && t.workers >= 95).length}
        /6，完赛时还要卖出八成以上的货。
      </p>
    </div>
  );
}
