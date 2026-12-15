import { Hall, Home, Bazaar, machines } from "./Scenes";
import { collectibles } from "./engine/secrets";
import type { LabArchive } from "./engine/storage";
import { Pulse, Album } from "./Pulse";
import { Sheet } from "./Sheet";
import { readingFor, Note } from "./engine/reading";
import { useEffect, useState } from "react";
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  BookOpen,
  Check,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { Turn, chapters, milestones } from "./engine/city";
import { pad, pct } from "./Chart";
import { Shift, Port } from "./Prints";
import { archive } from "./engine/story";
import { ChevronDown, Newspaper, Settings2 } from "lucide-react";
import { Workshop } from "./Workshop";
import { play } from "./sound";
import { lessons } from "./Lessons";
function Worker({
  r,
  previous,
  apply,
}: {
  r: Turn;
  previous?: Turn;
  apply: () => void;
}) {
  const delta = r.workers - (previous?.workers ?? 85);
  const speech = r.stopped
    ? "我们停工两小时，想把班次缩短。"
    : r.pay < r.daily
      ? "这班的工钱还不够付房租和饭钱。"
      : r.hours > 10
        ? "到家天都黑了。我想把工作日缩短些。"
        : delta < 0
          ? "从前站在我旁边的师傅，今天没有排上班。"
          : "今天能准点收工，扣掉开销还剩 " + (r.pay - r.daily) + " 元。";
  return (
    <div className="detail-view">
      <div>
        <div className="tag">装配工 · 林师傅 / 模拟日记</div>
        <h3>“{speech}”</h3>
        <p>
          日薪 {r.pay} − 开销 {r.daily} = <b>{r.pay - r.daily} 元</b>　累计结余{" "}
          {r.balance} 元
        </p>
        <button className="outline" onClick={apply}>
          采纳工人提案 · 8 小时，底薪至少 120 元 <ArrowRight size={15} />
        </button>
      </div>
      <div>
        <b>我的一天</b>　排班 {r.policy.hours} h · 班外 {24 - r.policy.hours} h
        <div className="division">
          <i
            className="v"
            style={{ width: (Math.min(r.hours, r.pay / 20) / 24) * 100 + "%" }}
          />
          <i
            className="m"
            style={{
              width: (Math.max(0, r.hours - r.pay / 20) / 24) * 100 + "%",
            }}
          />
          {r.stopped && <i className="c" style={{ width: 100 / 12 + "%" }} />}
        </div>
        <p>
          {r.m < 0
            ? "工资超出新价值 " + (r.pay - 20 * r.hours) + " 元"
            : "工资等值劳动 " +
              r.pay / 20 +
              " h　剩余劳动 " +
              (r.hours - r.pay / 20) +
              " h"}{" "}
          {r.stopped ? "　停工 2 h" : ""}
        </p>
        <p>
          岗位变化 {delta > 0 ? "+" : ""}
          {delta} 人　累积疲劳 {r.fatigue} / 100
        </p>
        <small>
          {r.long
            ? "疲劳达到 80 且排班至少 12 小时，停工 2 小时，照付日薪。"
            : "课堂模式中疲劳只作提示。"}
          假定工资等于劳动力价值时，黄色部分对应必要劳动。
        </small>
      </div>
    </div>
  );
}
function City({ r }: { r: Turn }) {
  const scale = Math.max(r.demand, r.supply);
  return (
    <div className="detail-view city">
      <div>
        <div className="tag">
          {r.long ? "全市交易所 · 三厂合计" : "代表性工厂 · 课堂模型"}
        </div>
        <h3>
          {r.stock > 0
            ? "仓库剩下 " + r.stock.toFixed(1) + " 箱"
            : "本轮全部售出"}
        </h3>
        <p>
          本厂 {r.output.toFixed(1)}　同行 {r.rest.toFixed(1)}　旧库存{" "}
          {r.carried.toFixed(1)} 箱
        </p>
        <p>
          工资需求 {r.local.toFixed(1)}　订单净变化{" "}
          {(r.demand - r.local).toFixed(1)} 箱
        </p>
        <small>
          {r.long
            ? "两家同行模仿上轮策略，未售商品全部转入下轮。"
            : "用一家工厂代表社会整体，不结转库存。"}
          每 78 元工资折合 1 箱购买力。
        </small>
      </div>
      <div>
        {[
          ["可售量", r.supply, "c"],
          ["有效需求", r.demand, "v"],
          ["已售出", r.sold, "c"],
          ["滞销库存", r.stock, "m"],
        ].map(([s, n, c]) => (
          <div className="market-row" key={s}>
            <span>{s}</span>
            <div>
              <motion.div
                className={String(c)}
                animate={{ width: (Number(n) / scale) * 100 + "%" }}
              />
            </div>
            <b>{Number(n).toFixed(1)}</b>
          </div>
        ))}
        <small>
          滞销率 {pct(r.gap)}　连续超限 {r.streak} / 3 回合
        </small>
      </div>
    </div>
  );
}
import { initial } from "./engine/economy";
import { simulate } from "./engine/city";
import { useRef } from "react";
function Change({ amount, unit }: { amount: number; unit: string }) {
  const n = Number(amount.toFixed(1));
  return (
    <span className={"change " + (n ? "moved" : "")}>
      {n ? (n > 0 ? "↑ " : "↓ ") + Math.abs(n) + unit : "持平"}
    </span>
  );
}
function Strips({ r }: { r: Turn }) {
  return (
    <div className="factorydetail">
      <div>
        <h3>生产线 · 当班记录</h3>
        <p>
          每人产出 {(r.output / r.workers).toFixed(2)} 箱，在岗 {r.workers}{" "}
          人，共生产 {r.output.toFixed(1)} 箱。
        </p>
        <p>
          {r.expanding
            ? "本轮扩建招工，增加生产线和岗位。"
            : "本轮机器替岗，自动化越高，用工越少。"}
          全景按比例示意工位，近景聚焦冲床。每人每小时创造 20 元新价值。
        </p>
      </div>
      <div>
        <h3>商品总价值 {r.W.toLocaleString()} 元</h3>
        <div className="division">
          {(["c", "v", "m"] as const).map((k) => (
            <i key={k} className={k} style={{ flex: Math.max(0, r[k]) }} />
          ))}
        </div>
        <p>
          设备与原料 {r.c}　工资总额 {r.v}　剩余价值 {r.m}
        </p>
        <small>
          {r.m < 0
            ? "工资超出本轮新价值，图示只列预付资本。"
            : "工资和剩余价值之和等于本轮新价值。"}
        </small>
      </div>
    </div>
  );
}
export function Desk({
  closeup,
  archive: labArchive,
  showLedger,
  staffing,
  notes,
  r,
  history,
  prior,
  sound,
  toggle,
  read,
  choose,
  apply,
  score,
  mode,
}: {
  r: Turn;
  prior: Turn[];
  closeup: boolean;
  archive?: LabArchive;
  showLedger: () => void;
  staffing: () => void;
  history: Turn[];
  sound: boolean;
  toggle: () => void;
  notes: Note[];
  read: (i: number, t?: Turn) => void;
  choose: (n: number) => void;
  apply: () => void;
  score: number;
  mode: () => void;
}) {
  const [view, look] = useState(-1),
    [paused, pause] = useState(false);
  const [museum, visit] = useState(false);
  const [compare, swap] = useState(true);
  const last = history.at(-1),
    peer = prior[r.round - 1],
    base = (compare && peer) || last || simulate(initial, 1, r.long, 0);
  const task = chapters[r.chapter],
    fresh = (r.round - 1) % 3 === 0;
  const current = notes.find((n) => n.round === last?.round);
  const seenNotes = new Set(notes.map((n) => n.index));
  const lesson = current?.index ?? readingFor(r, last, seenNotes)?.index ?? 0;
  const today = r.pay - r.daily;
  const rare =
    !!collectibles(history)[2].round ||
    Boolean(labArchive?.achievements.includes("gold-rim-cup"));
  const info = [
    {
      label: "工厂",
      caption: "利润率",
      value: pct(r.profit),
      diff: r.profit - base.profit,
      unit: "pp",
      foot: r.workers + " 人在岗 · " + r.output.toFixed(1) + " 箱",
      art: closeup ? (
        <Workshop
          r={r}
          sound={sound}
          paused={paused || museum || view !== -1}
        />
      ) : (
        <Hall r={r} rare={rare} />
      ),
    },
    {
      label: "劳动者",
      caption: "当日结余",
      value: (today > 0 ? "+" : "") + today + " 元",
      diff: today - base.pay + base.daily,
      unit: "元",
      foot: r.stopped
        ? "停工 2 小时 · 照付日薪"
        : r.hours + " 小时 · 到手 " + r.pay + " 元",
      art: closeup ? <Home r={r} rare={rare} /> : <Shift r={r} rare={rare} />,
    },
    {
      label: "市场",
      caption: "滞销率",
      value: pct(r.gap),
      diff: r.gap - base.gap,
      unit: "pp",
      foot:
        "售出 " +
        r.sold.toFixed(0) +
        " 箱 · 库存 " +
        r.stock.toFixed(0) +
        " 箱",
      art: closeup ? <Bazaar r={r} rare={rare} /> : <Port r={r} />,
    },
  ];
  useEffect(() => {
    look(-1);
  }, [r.round, r.long]);
  function select(n: number) {
    look(view === n ? -1 : n);
    if (sound) play("tab");
  }
  return (
    <>
      <div className="dateline">
        <div className="issue">
          <b>
            第{" "}
            <motion.strong
              key={r.round}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {pad(r.round)}
            </motion.strong>{" "}
            回合
          </b>
          <div className="progress">
            {Array.from({ length: r.long ? 24 : 12 }, (_, i) => (
              <i className={i < r.round ? "filled" : ""} key={i} />
            ))}
          </div>
          <button onClick={() => visit(true)}>
            <Newspaper size={16} />
            上海 · 1930 年代 <span>史料</span>
          </button>
        </div>
        <div className="actions3">
          <button onClick={mode} title="切换长短局">
            {r.long ? "城市长局 · 24" : "课堂短局 · 12"}{" "}
            <ChevronDown size={15} />
          </button>
          <button
            aria-label={paused ? "播放动画" : "暂停动画"}
            title={paused ? "播放动画" : "暂停动画"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
          <button
            aria-pressed={sound}
            aria-label={sound ? "关闭音效" : "开启音效"}
            onClick={toggle}
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>{sound ? "音效开" : "音效关"}</span>
          </button>
        </div>
      </div>
      <div className={"plates sync " + (paused ? "paused" : "")}>
        {info.map((a, i) => (
          <button
            key={i}
            aria-haspopup="dialog"
            aria-pressed={view === i}
            onClick={() => select(i)}
          >
            <span className="plateTitle">
              <small>0{i + 1}</small>
              {a.label}
              {i === 0 && !closeup && (
                <em className="machineCount">{machines(r)} 台</em>
              )}
              <ChevronDown size={17} />
            </span>
            <span
              className="print"
              onAnimationIteration={(e) => {
                if (
                  i === 0 &&
                  sound &&
                  !paused &&
                  !museum &&
                  view === -1 &&
                  !closeup &&
                  !document.hidden &&
                  e.target === e.currentTarget.querySelector(".die")
                )
                  play("press");
              }}
              key={String(closeup)}
            >
              {a.art}
            </span>
            <span
              className="reading"
              key={r.round}
              style={{ animationDelay: i * 75 + "ms" }}
            >
              <span>{a.caption}</span>
              <b
                className={
                  i === 0 || (i === 2 && r.streak) || (i === 1 && today < 0)
                    ? "red"
                    : ""
                }
              >
                {a.value}
              </b>
              <Change amount={a.diff} unit={a.unit} />
            </span>
            <span className="under">
              {a.foot.split(" · ").map((t) => (
                <span key={t}>{t}</span>
              ))}
            </span>
          </button>
        ))}
        <Pulse r={r} history={history} open={showLedger} />
      </div>
      {view >= 0 && view < 3 && (
        <Sheet
          title={info[view].label + " · 第 " + r.round + " 回合"}
          wide
          close={() => look(-1)}
        >
          {peer && (
            <p>
              上局同轮　设备 {peer.policy.equipment}% · 日薪 {peer.pay} 元 ·
              排班 {peer.policy.hours} h · 利润率 {pct(peer.profit)} · 结余{" "}
              {peer.pay - peer.daily} 元 · 滞销率 {pct(peer.gap)}
            </p>
          )}
          <div className="sceneTabs">
            {info.map((x, i) => (
              <button key={i} aria-pressed={view === i} onClick={() => look(i)}>
                {x.label}
              </button>
            ))}
          </div>
          <motion.div
            className="inside"
            key={view}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className={"zoomPrint " + (paused ? "paused" : "")}>
              {view === 0 && closeup ? (
                <Workshop r={r} sound={sound} paused={paused} />
              ) : (
                info[view].art
              )}
            </div>
            {view === 0 ? (
              <Strips r={r} />
            ) : view === 1 ? (
              <Worker
                r={r}
                previous={last}
                apply={() => {
                  apply();
                  look(-1);
                }}
              />
            ) : (
              <City r={r} />
            )}
          </motion.div>
        </Sheet>
      )}
      <div className={"compareline " + (peer ? "hasPeer" : "")}>
        {peer ? (
          <button className="swap" onClick={() => swap(!compare)}>
            {compare ? "对比上局同轮" : last ? "对比本局上轮" : "对比初始方案"}{" "}
            ⇄
          </button>
        ) : (
          <span className="basis">
            {last ? "对比上轮" : "对比初始方案"} · pp 为百分点
          </span>
        )}
        {r.long ? (
          <div className="staffing" role="group" aria-label="用工策略">
            {["扩建招工", "机器替岗"].map((label, i) => {
              const active = r.expanding === (i === 0);
              return (
                <button
                  key={label}
                  aria-pressed={active}
                  onClick={() => {
                    if (!active) staffing();
                  }}
                >
                  <span className={active ? "on" : ""}>{label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <span className="shortinfo">课堂短局 · 机器替岗</span>
        )}
        <button
          className="studyShortcut"
          onClick={() => read(lesson, current ? last : undefined)}
        >
          <BookOpen size={16} />
          {current ? "上轮研读" : "经典研读"}
          <span> · {lessons[lesson][0]}</span>
          <small>
            {score}/{lessons.length}
          </small>
        </button>
      </div>
      {r.long && (
        <div className="bulletin">
          <div>
            <motion.div
              key={r.round}
              initial={{ opacity: 0, x: 5 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <b>{r.event ? "临时快讯" : task[0]}</b>{" "}
              {r.event
                ? r.event.title + " · " + r.event.note
                : fresh
                  ? task[1]
                  : r.choice
                    ? task[r.choice * 2] + " · " + task[r.choice * 2 + 1]
                    : "本季沿用原计划。工厂的决策会影响下一轮同行的生产。"}
            </motion.div>
          </div>
          <button onClick={() => select(3)} aria-expanded={view === 3}>
            <Settings2 size={16} />
            {fresh ? "本季决策" : "本季执行"}
            <span className="separator"> · </span>
            <span className="optionName">
              {r.choice ? task[2 * r.choice] : "原计划"}
            </span>{" "}
            <ChevronDown size={14} />
          </button>
        </div>
      )}
      {r.long && view === 3 && (
        <Sheet title={task[0]} close={() => look(-1)}>
          <div className="contract">
            <p>
              {fresh
                ? "点击预览，提交后连续三轮生效。"
                : "本季措施已锁定，" +
                  (3 - ((r.round - 1) % 3)) +
                  " 轮后可重新选择。"}
            </p>
            <div className="options">
              {[0, 1, 2, 3].map((n) => (
                <button
                  key={n}
                  disabled={!fresh}
                  aria-pressed={r.choice === n}
                  onClick={() => {
                    choose(n);
                    look(-1);
                    if (sound) play("tab");
                  }}
                >
                  {r.choice === n && <Check size={14} />}
                  {n ? task[2 * n] : "维持原计划"}
                  <small>{n ? task[2 * n + 1] : "无额外投入"}</small>
                </button>
              ))}
            </div>
          </div>
        </Sheet>
      )}
      {museum && (
        <Sheet title="浦江工业档案" close={() => visit(false)}>
          <div className="archive">
            <p>
              你经营的是一家虚构的搪瓷厂。下列记录取自报刊，轮次不对应真实年份，游戏数值也不代表当年的工资和物价。
            </p>
            {[1, 2, 0, 3].map((i) => (
              <section key={i}>
                <h3>
                  {archive[i].year}　{archive[i].title}
                </h3>
                <p>{archive[i].body}</p>
                <a target="_blank" rel="noreferrer" href={archive[i].url}>
                  {archive[i].source} ↗
                </a>
              </section>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}

export function RecordBook({
  history,
  archive,
  expanded = false,
}: {
  history: Turn[];
  archive?: LabArchive;
  expanded?: boolean;
}) {
  const goals = milestones(history);
  return (
    <details className="records" open={expanded}>
      <summary>
        实验任务 {goals.filter((a) => a[2]).length} / {goals.length}
        　·　回合记录 {history.length}
      </summary>
      <Album history={history} archive={archive} />{" "}
      {goals.map(([t, d, done]) => (
        <p key={t}>
          <b className={done ? "red" : ""}>
            {done ? "✓" : "○"} {t}
          </b>
          　{d}
        </p>
      ))}
      {!!history.length && (
        <table>
          <thead>
            <tr>
              {["回合", "日薪", "实工时", "岗位", "利润率", "滞销率"].map(
                (t) => (
                  <th key={t}>{t}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {history.map((t) => (
              <tr key={t.round}>
                <td>
                  {pad(t.round)}
                  {t.event ? " *" : ""}
                </td>
                <td>{t.pay}</td>
                <td>{t.hours}</td>
                <td>{t.workers}</td>
                <td>{pct(t.profit)}</td>
                <td>{pct(t.gap)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {history
        .filter((x) => x.event)
        .map((t) => (
          <p key={t.round}>
            * 第 {t.round} 轮 · {t.event?.title}　{t.event?.note}
          </p>
        ))}{" "}
    </details>
  );
}
