import { SwitchCamera } from "lucide-react";
import { collectibles } from "./engine/secrets";
type AchievementItem = ReturnType<typeof collectibles>[number];
import { Sheet } from "./Sheet";
import { Interlude } from "./Interlude";
import { journal, readingFor, Note } from "./engine/reading";
import {
  loadArchive,
  mergeAchievements,
  recordAnswer,
  recordEnding,
  setGuidedPreference,
  clearArchive,
  type LabArchive,
} from "./engine/storage";

import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  RotateCcw,
  Activity,
  Settings,
  Coins,
  Clock3,
  ArrowRight,
  RefreshCw,
  Factory,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import "@fontsource-variable/noto-serif-sc";
import "@fontsource-variable/noto-sans-sc";
import "@fontsource-variable/jetbrains-mono";
import "./style.css";
import { Desk, RecordBook } from "./Desk";
import { Lessons, lessons } from "./Lessons";
import { simulate, Turn } from "./engine/city";
import { play } from "./sound";
import "./city.css";
import "./edition.css";
import "./panels.css";
import "./ledger.css";
import "./sync.css";
import { deck, ending } from "./engine/story";
import {
  nextPolicy,
  calculate,
  initial,
  threshold,
  trials,
  Policy,
} from "./engine/economy";
import { Chart, pct, pad, num } from "./Chart";
import { Result } from "./Result";

const inputs = [
  ["equipment", "自动化设备投入", Settings, 0, 100, 1, "%", "低投入", "高投入"],
  ["wage", "工人日薪水平", Coins, 60, 160, 5, "元", "60 元", "160 元"],
  ["hours", "每日劳动时长", Clock3, 8, 16, 1, "小时", "8 h", "16 h"],
] as const;
function Console({
  r,
  update,
  advance,
}: {
  r: Turn;
  update: (p: Policy) => void;
  advance: () => void;
}) {
  const p = r.policy;
  return (
    <section className="controls">
      {inputs.map(([k, label, Icon, min, max, step, unit, low, high]) => (
        <label className={"slider " + k} key={k}>
          <span className="flex items-center gap-2">
            <Icon size={19} />
            {label}
            {k === "wage" && r.pay !== p.wage && (
              <small>另补 {r.pay - p.wage} 元</small>
            )}
            <strong className="ml-auto">
              {p[k]}
              <em>{unit}</em>
            </strong>
          </span>
          <input
            type="range"
            aria-label={label}
            aria-valuetext={p[k] + unit}
            min={min}
            max={max}
            step={step}
            value={p[k]}
            style={
              {
                "--pos": ((p[k] - min) / (max - min)) * 100 + "%",
              } as React.CSSProperties
            }
            onChange={(e) => update({ ...p, [k]: +e.target.value })}
          />
          <span className="ends flex justify-between">
            <span>{low}</span>
            {k === "hours" && (
              <span className={r.risk > 50 ? "red" : ""}>
                抗议风险 {r.risk}%
              </span>
            )}
            <span>{high}</span>
          </span>
        </label>
      ))}
      <button
        className="toggle"
        role="switch"
        aria-checked={p.reinvest}
        onClick={() => update({ ...p, reinvest: !p.reinvest })}
      >
        <RefreshCw size={18} />
        利润再投资 <small>50% 用于下轮设备</small>
        <i />
      </button>
      <p
        className={r.streak ? "forecast red" : "forecast"}
        title="滞销率连续三轮超过 30% 会触发危机"
      >
        <span>滞销 {pct(r.gap)}　·　</span>
        {r.crisis
          ? "提交将触发危机"
          : r.streak
            ? "滞销超限 " + r.streak + " / 3"
            : "危机线 30% × 3 轮"}
      </p>
      <button className="primary" onClick={advance}>
        {r.finished ? "提交并查看结算" : "推进回合"}
        <ArrowRight size={23} />
      </button>
    </section>
  );
}
function Monitor({ r, history }: { r: Turn; history: Turn[] }) {
  return (
    <section className="monitor" aria-label="实时经济账本">
      <h2>
        <Activity />
        实时经济指标<small>LIVE DATA</small>
      </h2>
      <div className="metrics grid grid-cols-3">
        <div>
          利润率 <b>p′</b>
          <strong className="red">{pct(r.profit)}</strong>
        </div>
        <div>
          剩余价值率 <b>m′</b>
          <strong>{pct(r.rate)}</strong>
        </div>
        <div>
          资本有机构成 <b>c:v</b>
          <strong>{r.composition.toFixed(2)}:1</strong>
        </div>
      </div>
      <div className="values">
        <h3>
          商品总价值 <span>W = c + v + m</span>
          <b className="ml-auto">{num(r.W)} 元</b>
        </h3>
        {r.m < 0 && (
          <p className="forecast red">工资超过新价值，缺口 {-r.m} 元</p>
        )}
        <div className="bar flex">
          {(["c", "v", "m"] as const).map((k) => (
            <motion.div
              key={k}
              animate={{
                width:
                  ((r.m < 0 && k === "v" ? r.v + r.m : Math.max(0, r[k])) /
                    r.W) *
                    100 +
                  "%",
              }}
              transition={{ duration: 0.18 }}
              className={k}
            >
              {r[k] / r.W > 0.08 ? (r.m < 0 && k === "v" ? "v + m" : k) : ""}
            </motion.div>
          ))}
        </div>
        <div className="legend flex justify-between">
          {["不变资本", "可变资本", "剩余价值"].map((s, i) => (
            <div key={s}>
              <i className={["c", "v", "m"][i]} />
              {s} <b>{num([r.c, r.v, r.m][i])}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="trend">
        <div className="curveHead">
          <h3>经营趋势</h3>
          <small>末点为预览</small>
          <div className="flex items-center gap-3 ml-auto">
            <span>利润率</span>
            <span>滞销率 {pct(r.gap)}</span>
          </div>
        </div>
        <Chart data={[...trials, ...history, r]} />
      </div>
      <div className={r.gap > threshold ? "market danger" : "market"}>
        <h3>
          社会消费力 <span>有效需求 / 总供给</span>
          <b className="ml-auto">
            {r.demand.toFixed(1)} / {r.supply.toFixed(1)}
          </b>
        </h3>
        <meter min={0} max={100} value={100 - r.gap} />
        <p className={r.gap > threshold ? "red" : ""}>
          滞销率 {pct(r.gap)}　·　连续超限 {r.streak} / 3 回合
        </p>
      </div>
    </section>
  );
}
function App() {
  React.useEffect(() => {
    const prevent = (e: WheelEvent) => {
      if (
        e.target instanceof HTMLInputElement &&
        e.target.type === "range" &&
        (e.ctrlKey || e.metaKey)
      )
        e.preventDefault();
    };
    document.addEventListener("wheel", prevent, { passive: false });
    return () => document.removeEventListener("wheel", prevent);
  }, []);

  const [labArchive, setLabArchive] = useState<LabArchive>(() => loadArchive());
  const [toasts, setToasts] = useState<AchievementItem[]>([]);
  const [panel, show] = useState(""),
    [note, announce] = useState<Note | null>(null),
    [context, link] = useState<Turn>();
  const [closeup, changeCamera] = useState(false);
  const [guided, guideState] = useState(() => labArchive.guided ?? true);
  const [lastPrompt, mark] = useState(-1);
  const [prior, keep] = useState<Turn[]>([]);
  const [draws, deal] = useState(() => deck());
  const [p, set] = useState<Policy>({ ...initial, expand: true }),
    [history, save] = useState<Turn[]>([]);
  const [long, city] = useState(true),
    [choice, choose] = useState(0),
    [sound, toggle] = useState(false);
  const [lesson, read] = useState(-1),
    [answers, answerState] = useState<number[]>(() => {
      const arr: number[] = [];
      for (const [k, v] of Object.entries(labArchive.answers)) {
        arr[Number(k)] = v;
      }
      return arr;
    }),
    [switching, switchMode] = useState(false);
  const score = lessons.filter((x, i) => answers[i] === x[7]).length;
  const [resetting, mode] = useState(false);
  const notes = journal(history);
  const last = history.at(-1),
    r = simulate(p, history.length + 1, long, choice, last, draws);

  React.useEffect(() => {
    if (!toasts.length) return;
    const id = window.setTimeout(() => setToasts([]), 4500);
    return () => window.clearTimeout(id);
  }, [toasts]);

  function guide(next: boolean) {
    guideState(next);
    setLabArchive((prev) => setGuidedPreference(prev, next));
  }
  function reset(again = false) {
    keep(again ? history : []);
    if (!again) deal(deck());
    mark(-1);
    save([]);
    choose(0);
    if (switching) city(!long);
    switchMode(false);
    set({ ...initial, expand: true });
    closePanel();
    announce(null);
    window.scrollTo(0, 0);
  }
  function closePanel() {
    show("");
    switchMode(false);
    link(undefined);
  }
  function modal(reset: boolean, change = false, chapter = -1, source?: Turn) {
    link(source);
    read(chapter);
    switchMode(change);
    mode(reset);
    show(chapter >= 0 ? "经典研读" : reset ? "实验设置" : "实验指南");
  }
  const warning = r.gap > threshold;
  return last?.finished ? (
    <Result
      history={history}
      archive={labArchive}
      reset={() => reset()}
      replay={() => reset(true)}
      score={score}
    />
  ) : (
    <main className="edition">
      <header className="flex items-center">
        <div className="logo">
          <Factory size={34} strokeWidth={2.2} />
        </div>
        <div>
          <h1>剩余价值实验室</h1>
          <aside>THE SURPLUS VALUE LAB</aside>
        </div>
        <nav className="ml-auto flex">
          <button onClick={() => modal(false)}>
            <BookOpen />
            实验指南
          </button>
          <button onClick={() => modal(true)}>
            <RotateCcw />
            重置
          </button>
        </nav>
      </header>
      <div className="stickybar">
        <b>
          回合 {pad(r.round)}/{long ? 24 : 12}
        </b>
        <b>p′ {pct(r.profit)}</b>
        <div className={warning ? "danger" : ""}>
          消费力 {pct(100 - r.gap)}
          <meter value={100 - r.gap} max={100} />
        </div>
      </div>
      <Desk
        closeup={closeup}
        archive={labArchive}
        showLedger={() => show("经济账本")}
        staffing={() => set({ ...p, expand: !p.expand })}
        notes={notes}
        prior={prior}
        r={r}
        history={history}
        sound={sound}
        toggle={() => {
          if (!sound) play("right");
          toggle(!sound);
        }}
        read={(n, turn) => modal(false, false, n, turn)}
        choose={choose}
        score={score}
        mode={() => {
          if (history.length) modal(true, true);
          else {
            keep([]);
            city(!long);
            choose(0);
          }
        }}
        apply={() => {
          set({ ...p, hours: 8, wage: Math.max(120, p.wage) });
          if (sound) play("right");
        }}
      />
      <div className="operation">
        <Console
          r={r}
          update={set}
          advance={() => {
            if (sound)
              play(
                r.crisis
                  ? "stamp"
                  : r.finished
                    ? "end"
                    : r.streak
                      ? "danger"
                      : "turn",
              );
            const nextHistory = [...history, r];
            const prevAch = new Set(
              collectibles(history)
                .filter((a) => a.round > 0)
                .map((a) => a.id),
            );
            const newlyUnlocked = collectibles(nextHistory).filter(
              (a) => a.round > 0 && !prevAch.has(a.id),
            );
            if (newlyUnlocked.length) {
              setToasts(newlyUnlocked);
              setLabArchive((prev) =>
                mergeAchievements(
                  prev,
                  newlyUnlocked.map((a) => a.id),
                ),
              );
              if (sound && !r.crisis && !r.finished) play("right");
            }
            if (r.finished) {
              const out = ending(nextHistory);
              setLabArchive((prev) => recordEnding(prev, out.title));
            }
            const seenNotes = new Set(notes.map((n) => n.index));
            const chosen = readingFor(r, last, seenNotes);
            if (
              guided &&
              chosen &&
              !r.finished &&
              lastPrompt !== r.round - 1
            ) {
              announce(chosen);
              mark(r.round);
            }
            save(nextHistory);
            choose(0);
            set(nextPolicy({ ...r, c: calculate(p).c }));
            if (r.finished) window.scrollTo(0, 0);
          }}
        />
      </div>

      <div className="dock">
        <button
          className="camera"
          aria-pressed={closeup}
          onClick={() => {
            changeCamera(!closeup);
            if (sound) play("tab");
          }}
        >
          <SwitchCamera size={18} /> {closeup ? "切回全景" : "切换近景"}{" "}
          <span>{closeup ? "冲床 · 饭桌 · 商店" : "车间 · 工人 · 码头"}</span>
        </button>
        {(() => {
          const all = collectibles(history);
          const got = all.filter((s) => s.round > 0).length;
          const fresh = all.some(
            (s) => s.round === history.length && s.round > 0,
          );
          return (
            <button
              className={fresh ? "achNew" : undefined}
              onClick={() => show("任务与成就")}
            >
              {fresh ? "解锁新成就！" : "任务与成就"}
              <span>
                成就 {got}/{all.length} · {history.length} 轮
              </span>
            </button>
          );
        })()}
        <button onClick={() => show("研读足迹")}>
          研读足迹　{notes.length}/{lessons.length}
        </button>
      </div>
      {toasts.length > 0 && (
        <div className="achToastStack" role="status" aria-live="polite">
          {toasts.map((a) => (
            <button
              key={a.id}
              className="achToast"
              onClick={() => {
                setToasts([]);
                show("任务与成就");
              }}
            >
              <b>{a.symbol}</b>
              <div>
                <span>解锁成就 · {a.category}</span>
                <strong>{a.name}</strong>
              </div>
            </button>
          ))}
        </div>
      )}
      {note && (
        <Interlude
          note={note}
          close={() => announce(null)}
          open={() => {
            announce(null);
            modal(false, false, note.index, history[note.round - 1]);
          }}
        />
      )}
      {panel && (
        <Sheet title={panel} wide={panel === "经济账本"} close={closePanel}>
          {panel === "经济账本" ? (
            <Monitor r={r} history={history} />
          ) : panel === "任务与成就" ? (
            <>
              <RecordBook history={history} archive={labArchive} expanded />
              {(labArchive.achievements.length > 0 ||
                labArchive.endings.length > 0 ||
                labArchive.totalRuns > 0) && (
                <div className="archiveFooter">
                  <small>成就与结局图鉴已自动保存在本机浏览器中。</small>
                  <button
                    className="outline"
                    onClick={() => {
                      if (window.confirm("确定清空本地保存的历史成就、结局图鉴与研读答题记录吗？")) {
                        setLabArchive(clearArchive());
                        answerState([]);
                      }
                    }}
                  >
                    清空本地图鉴存档
                  </button>
                </div>
              )}
            </>
          ) : panel === "研读足迹" ? (
            <div className="notebook">
              <button
                role="switch"
                aria-checked={guided}
                className="toggle"
                onClick={() => guide(!guided)}
              >
                回合间自动研读
                <i />
              </button>
              <p>
                首次触发的专题会留在这里，已读专题会自动顺延匹配新专题。自动展示至少间隔一轮，已答对{" "}
                {score}/{lessons.length} 题（答题记录自动跨局保存）。
              </p>
              {notes.map((n) => (
                <button
                  key={n.round}
                  onClick={() =>
                    modal(false, false, n.index, history[n.round - 1])
                  }
                >
                  <b>
                    第 {n.round} 轮 · {lessons[n.index][0]}
                  </b>
                  <span>{n.prompt}</span>
                </button>
              ))}
              <button
                className="outline"
                onClick={() => modal(false, false, 0)}
              >
                浏览全部经典
              </button>
            </div>
          ) : lesson >= 0 ? (
            <Lessons
              key={lesson}
              r={context ?? r}
              index={lesson}
              go={(n) => {
                read(n);
              }}
              answers={answers}
              answer={(n) => {
                const copy = answers.slice();
                copy[lesson] = n;
                answerState(copy);
                setLabArchive((prev) => recordAnswer(prev, lesson, n));
                if (sound) play(lessons[lesson][7] === n ? "right" : "danger");
              }}
            />
          ) : resetting ? (
            <>
              <h2>{switching ? "切换模式并重置？" : "重置实验？"}</h2>
              <p>本局已提交的 {history.length} 回合记录将被清除。</p>
              <button className="primary" onClick={() => reset()}>
                确认重置
              </button>
            </>
          ) : (
            <>
              <h3>经营与决策</h3>
              <h3>{long ? "城市长局 · 24 回合" : "课堂短局 · 12 回合"}</h3>
              <p>
                背景取材于 1930
                年代上海搪瓷业，人物、金额与经营事件均为教学设定。拖动下方滑块调整设备、日薪与工时，三幅画面与账本会实时同步变化；点击任意画面可放大查看细节，下方「切换近景」可查看冲床、饭桌和商店。
              </p>
              <p>
                钱币金色代表结余，红色代表缺口；市场货箱与滞销水牌随滞销率变化。推进回合后会按决策穿插原典研读，历史成就、结局图鉴与答题记录会自动保存在本机浏览器中。
              </p>
              {long ? (
                <>
                  <p>
                    每季第二轮从 16
                    条消息中随机抽取一条，只影响当轮。结局页可重走同一批事件。重玩时默认与上局同轮比较，点击对比文字可切回本局上轮。每季首轮点击「本季决策」选择一项措施，提交后持续三轮。两家同行参考你上一轮的工资、工时与设备决策。全市可售量含三厂新产出和旧库存，需求来自三厂工资与外部订单。库存持续增加时，试试缩短工时，或在新季争取外销。
                  </p>
                  <p>
                    每轮按一个代表性工作日记账。排班每高于 10
                    小时一小时，疲劳增加 5，低于则减少。工资不足以覆盖开销再加
                    7，否则减 2。疲劳至少 80 且排班至少 12 小时会停工 2
                    小时。停工照付工资。疲劳和家庭预算为教学假设。
                  </p>
                </>
              ) : null}
              <h3>课堂短局 · 倒 U 形演示</h3>
              <p>
                第 1 回合保留初始值，第 2 回合把日薪降到 100
                元，此后逐轮把设备投入调到
                45%、65%、85%。观察利润率何时转向。当同行都采取同样的策略，谁来买下更多商品？也可以提高工资或缩短工时，观察危机能否解除。
              </p>
              <p>
                滞销率为供给中未被需求覆盖的比例。连续 3 回合严格超过 30%
                就会触发危机，降回阈值内则重新计数。试 1 至试 5
                为预设试产，不参与结算。
              </p>
              <h3>本回合测算</h3>
              <p>
                每人每小时创造 20
                元新价值。设备提高人均实物产量。长局默认扩建招工，可以点击用工策略切换到机器替岗。短局固定使用替岗模型。工资总额决定有效需求。延长工作日增加绝对剩余价值，抗议风险只作提示。日薪含本季补贴，实际工时扣除停工。长局每季可能出现一次突发消息，仅影响当天。
              </p>
              <p>
                剩余价值　m = {r.workers} × {r.hours} × 20 − {r.v} = {r.m}
                <br />
                剩余价值率　m′ = m / v = {pct(r.rate)}
                <br />
                利润率　p′ = m / (c + v) = m′ / (c/v + 1) = {pct(r.profit)}
              </p>
              <p>
                本实验采用一次周转、按价值计算的简化模型。利润率衡量潜在增殖，商品滞销会阻碍价值实现。再投资以半数潜在利润为预算，自动设置下轮可负担的设备水平，可手动修改。
              </p>
              <p style={{ fontSize: "12px", opacity: 0.68, marginTop: "14px" }}>
                服务异常或问题反馈：QQ 204173018 ·{" "}
                <a
                  href="mailto:2847439483@qq.com"
                  style={{ color: "inherit", textDecoration: "underline" }}
                >
                  2847439483@qq.com
                </a>
              </p>
            </>
          )}
        </Sheet>
      )}
      <footer
        style={{
          marginTop: "18px",
          padding: "8px 0 4px",
          borderTop: "1px solid rgba(26,26,26,0.12)",
          display: "flex",
          justifyContent: "flex-end",
          fontSize: "11.5px",
          color: "var(--muted, #6B655B)",
          opacity: 0.65,
        }}
      >
        <span>
          服务异常反馈：QQ 204173018 ·{" "}
          <a
            href="mailto:2847439483@qq.com"
            style={{ color: "inherit", textDecoration: "none" }}
          >
            2847439483@qq.com
          </a>
        </span>
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="never">
    <App />
  </MotionConfig>,
);
