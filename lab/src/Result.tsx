import { Sheet } from "./Sheet";
import { journal } from "./engine/reading";
import { lessons, lessonCitation } from "./Lessons";
import { ending, archive } from "./engine/story";
import type { LabArchive } from "./engine/storage";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, RotateCcw } from "lucide-react";
import { Turn } from "./engine/city";
import { collectibles } from "./engine/secrets";
import { RecordBook } from "./Desk";
import { Chart, pct, num, pad } from "./Chart";
const crisisQuote =
  "一切现实的危机的最终原因，总是群众的贫穷和他们的消费受到限制……";
const crisisSource = "马克思《资本论》第三卷 · 第三十章";
const sample = {
  total: 40,
  percent: 65,
  average: 8.6,
  endings: {
    生产过剩经济危机: 26,
    浦江边的守业者: 7,
    车间的联名信: 4,
    九小时内的约定: 3,
  } as Record<string, number>,
};
type Stats = {
  total: number;
  percent: number;
  average: number;
  endings?: Record<string, number>;
};
export function Result({
  history,
  archive: labArchive,
  score,
  reset,
  replay,
}: {
  history: Turn[];
  archive?: LabArchive;
  score: number;
  reset: () => void;
  replay: () => void;
}) {
  const r = history.at(-1)!,
    peak = history.reduce((a, b) => (a.profit >= b.profit ? a : b));
  const outcome = ending(history),
    title = outcome.title,
    doc = archive[outcome.ref];
  const [tab, open] = useState("");
  const lesson = lessons[outcome.lesson],
    cite = lessonCitation(outcome.lesson),
    quote = r.crisis
      ? crisisQuote
      : lesson[2] + (lesson[2].endsWith("。") ? "" : "……"),
    source = r.crisis ? crisisSource : cite.label;
  const notes = journal(history);
  const allAchievements = collectibles(history);
  const earnedAchievements = allAchievements.filter((a) => a.round > 0);
  const [stats, set] = useState<Stats>(),
    [image, show] = useState(""),
    [mock, fallback] = useState(false);
  useEffect(() => {
    const longSample: Stats = {
      total: 30,
      percent: 60,
      average: 15.2,
      endings: {
        生产过剩经济危机: 18,
        浦江边的守业者: 5,
        车间的联名信: 4,
        九小时内的约定: 3,
      },
    };
    if (location.protocol === "file:") {
      fallback(true);
      set(r.long ? longSample : sample);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    fetch("/api/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
        crisis: r.crisis,
        limit: r.long ? 24 : 12,
        round: r.round,
        ending: title,
      }),
    })
      .then(async (response) => {
        if (!response.ok) throw Error();
        const s = await response.json();
        if (![s.total, s.percent, s.average].every(Number.isFinite))
          throw Error();
        set(s);
      })
      .catch(() => {
        fallback(true);
        set(r.long ? longSample : sample);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [r]);
  const comparison = stats
    ? (mock ? "示例数据" : "班级记录") +
      " · " +
      stats.total +
      " 局　危机占比 " +
      pct(stats.percent) +
      "　平均 " +
      stats.average.toFixed(1) +
      " 回合"
    : "统计中…";
  const summary =
    "第 " +
    peak.round +
    " 回合利润率最高，达到 " +
    pct(peak.profit) +
    "。末轮为 " +
    pct(r.profit) +
    "，滞销率为 " +
    pct(r.gap) +
    "。";
  async function poster() {
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1760;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(2, 2);
    const ink = "#1a1a1a",
      red = "#c8232c";
    function box(x: number, y: number, w: number, h: number, color = ink) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function line(t: string, y: number, size = 17, color = ink, x = 32) {
      ctx.fillStyle = color;
      ctx.font =
        "bold " +
        size +
        'px "JetBrains Mono Variable","Noto Serif SC Variable",serif';
      ctx.fillText(t, x, y, 508 - x);
    }
    box(0, 0, 540, 880, "#f4f1ea");
    box(32, 32, 476, 5);
    line("剩余价值实验室      /      THE SURPLUS VALUE LAB", 66, 15);
    line(r.crisis ? "资本家破产结算单" : "资本家经营结算单", 132, 48);
    box(32, 158, 476, 52, red);
    line(title + "   /   ROUND " + pad(r.round), 193, 23, "white", 46);
    line("利润率走势  p′      研读 " + score + "/" + lessons.length, 252, 21);
    for (let i = 0; i <= 4; i++) box(36, 280 + 40 * i, 465, 1, "#ccc5bb");
    ctx.strokeStyle = red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    history.forEach((d, i) => {
      const x = 39 + (i * 458) / (history.length - 1),
        floor = Math.min(0, ...history.map((t) => t.profit)),
        y = 439 - ((d.profit - floor) * 150) / Math.max(1, peak.profit - floor);
      ctx.lineTo(x, y);
      box(x - 4, y - 4, 8, 8, red);
      if (history.length < 15 || i % 2 === 0 || i === history.length - 1)
        line(pad(d.round), 463, 13, ink, x - 8);
    });
    ctx.stroke();
    line(summary, 501, 16);
    line(
      "资本构成 c:v     " +
        r.composition.toFixed(2) +
        ":1       剩余价值 m    " +
        num(r.m) +
        " 元",
      552,
    );
    line(
      "有效需求    " +
        r.demand.toFixed(1) +
        "          总供给    " +
        r.supply.toFixed(1),
      590,
    );
    box(32, 615, 476, 2);
    line(comparison, 654, 17, red);
    box(32, 680, 476, 2);
    line(outcome.takeaway.slice(0, 26), 720, 16);
    line(outcome.takeaway.slice(26), 748, 16);
    line("“" + quote + "”", 795, 16);
    line("—— " + source, 820, 13);
    box(32, 840, 476, 5);
    show(canvas.toDataURL("image/png"));
    open("保存结算单");
  }
  return (
    <main className="result">
      <div className="banner">
        {r.crisis
          ? "危机警报　/　滞销率连续三回合超过 30%"
          : "实验结束　/　正常完赛"}
        　·　ROUND {pad(r.round)}
      </div>
      <section>
        <h1>{title}</h1>
        <motion.div
          initial={{ scale: 2, opacity: 0, rotate: -14 }}
          animate={{ scale: 1, opacity: 1, rotate: -14 }}
          transition={{ delay: 0.2, duration: 0.32 }}
          className="stamp"
        >
          {outcome.stamp}
        </motion.div>
        <p>{outcome.story}</p>
        <p className="conclusion">
          <b>本局小结　</b>
          {outcome.takeaway}
        </p>
        <div className="reportfacts">
          <div>
            峰值利润率<b>{pct(peak.profit)}</b>
          </div>
          <div>
            工人累计结余<b>{r.balance} 元</b>
          </div>
          <div>
            末轮滞销率<b>{pct(r.gap)}</b>
          </div>
        </div>
        <div className="resultAchievements">
          <div className="resultAchHead">
            <b>
              本局成就 · {earnedAchievements.length} / {allAchievements.length}
            </b>
            <button onClick={() => open("曲线与记录")}>查看全部成就 →</button>
          </div>
          {earnedAchievements.length ? (
            <div className="resultAchList">
              {earnedAchievements.map((a) => (
                <span key={a.id} title={a.story}>
                  <i>{a.symbol}</i>
                  {a.name}
                </span>
              ))}
            </div>
          ) : (
            <small>本局暂无新解锁成就。</small>
          )}
        </div>
        <div className="reportlinks">
          {["曲线与记录", "历史与原典", "研读足迹"].map((t) => (
            <button key={t} onClick={() => open(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab && (
          <Sheet title={tab} close={() => open("")} wide={tab === "曲线与记录"}>
            {tab === "曲线与记录" ? (
              <>
                <p>{summary}</p>{" "}
                <div className="trend">
                  <div className="flex gap-4">
                    <span>利润率</span>
                    <span>滞销率</span>
                  </div>
                  <Chart data={history} review />
                </div>
                <h3>
                  劳动者与市场 · 研读答对 {score} / {lessons.length}
                </h3>
                <p>
                  装配工累计结余 {r.balance} 元，累计实工{" "}
                  {history.reduce((s, x) => s + x.hours, 0)} 小时，停工{" "}
                  {history.filter((t) => t.stopped).length} 次。期末在岗{" "}
                  {r.workers} 人，市场剩余 {r.stock.toFixed(1)} 箱。
                </p>
                <RecordBook history={history} archive={labArchive} expanded />
              </>
            ) : tab === "历史与原典" ? (
              <>
                {" "}
                <div className="archive">
                  <h3>历史对照 · {doc.year}</h3>
                  <p>{doc.body}</p>
                  <a href={doc.url} target="_blank" rel="noreferrer">
                    {doc.source} ↗
                  </a>
                  <p>
                    <b>复盘思考　</b>
                    {outcome.question}
                  </p>
                  <small>本局结局为模拟推演，史料用于理解时代背景。</small>
                </div>
                <blockquote>
                  “{quote}”
                  <a
                    href={
                      r.crisis
                        ? "https://www.marxists.org/chinese/marx/memory/about-works-01.htm"
                        : cite.url
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    —— {source}
                  </a>
                </blockquote>
              </>
            ) : tab === "研读足迹" ? (
              notes.map((n) => (
                <section className="excerpt" key={n.round}>
                  <h3>
                    第 {n.round} 轮　{lessons[n.index][0]}
                  </h3>
                  <p>{n.prompt}</p>
                  <blockquote>“{lessons[n.index][2]}”</blockquote>
                  <small>{lessonCitation(n.index).label}</small>
                </section>
              ))
            ) : (
              <div className="poster">
                <a href={image} download="剩余价值实验室.png">
                  下载 PNG 长图 · 微信内可长按保存
                </a>
                <img src={image} alt="个人结算单" />
              </div>
            )}
          </Sheet>
        )}
        <h3>
          {r.long ? "长局" : "短局"} · {comparison}
        </h3>
        {stats?.endings && stats.total > 0 && (
          <div className="endingStats">
            {Object.entries(stats.endings)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([name, count]) => {
                const share = (100 * count) / stats.total;
                const mine = name === title;
                return (
                  <div
                    className={mine ? "endingStatRow mine" : "endingStatRow"}
                    key={name}
                  >
                    <span>
                      {name}
                      {mine ? "（本局）" : ""}
                    </span>
                    <div className="endingBar">
                      <i style={{ width: Math.max(4, share) + "%" }} />
                    </div>
                    <b>{share.toFixed(0)}%</b>
                  </div>
                );
              })}
          </div>
        )}
        <div className="actions flex gap-3">
          <button disabled={!stats} className="primary" onClick={poster}>
            <Download size={19} />
            生成{r.crisis ? "破产" : "经营"}结算单
          </button>
          <button onClick={reset}>
            <RotateCcw size={18} />
            重新实验
          </button>
        </div>
        {r.long && (
          <button className="replay" onClick={replay}>
            沿用本局事件，重做一次决策 →
          </button>
        )}
      </section>
    </main>
  );
}
