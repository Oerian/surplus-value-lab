import { useState } from "react";
import { Check, ArrowRight, BookOpen } from "lucide-react";
import { Turn } from "./engine/city";

export type LessonEntry = readonly [
  title: string,
  chapter: string,
  quote: string,
  explanation: string,
  question: string,
  optionA: string,
  optionB: string,
  correct: 0 | 1,
  reason: string,
  volume?: "一" | "二" | "三",
  url?: string,
];

export const lessons: readonly LessonEntry[] = [
  [
    "商品的两面",
    "01",
    "物的有用性使物成为使用价值。",
    "能盛水是杯子的使用价值。形成商品价值的是凝结在商品中的抽象人类劳动，价值量由社会必要劳动时间决定。",
    "同一只搪瓷杯，哪一项描述了使用价值？",
    "它可以用来盛水",
    "它在商店卖 8 元",
    0,
    "售价是价格，不能用它来说明杯子有什么用。",
    "一",
  ],
  [
    "工作日之争",
    "08",
    "在你是资本价值的增殖，在我则是劳动力的过多的支出。",
    "工人卖出一定时间内劳动力的使用权。延长工作日可增加剩余劳动，却也挤占恢复劳动力所需的时间。引文是马克思笔下工人向资本家的申辩片段。",
    "日薪不变，工作从 8 小时延长到 10 小时，增加的是哪一种剩余价值？",
    "相对剩余价值",
    "绝对剩余价值",
    1,
    "延长了工作日，原来补偿工资的时间没有变。",
    "一",
  ],
  [
    "剩余价值率",
    "07",
    "我把可变资本的这种相对的价值增殖或剩余价值的相对量，称为剩余价值率。",
    "把工作日画成两段。假定工资等于劳动力价值，第一段补偿它，第二段提供剩余价值。两段的比值揭示剩余劳动相对必要劳动的大小。",
    "必要劳动 6 小时，剩余劳动 3 小时，剩余价值率是多少？",
    "33.3%",
    "50%",
    1,
    "3 ÷ 6 = 50%。用整个工作日作分母得到的是剩余劳动占比。",
    "一",
  ],
  [
    "相对剩余价值",
    "10",
    "我把通过缩短必要劳动时间、相应地改变工作日的两个组成部分的量的比例而生产的剩余价值，叫做相对剩余价值。",
    "工作日固定，生产生活资料的部门普遍提高生产率，让维持同样生活水平所需的劳动时间缩短。这与直接把工资压到劳动力价值以下有本质区别。",
    "哪种情形最能说明相对剩余价值的生产？",
    "生活资料变便宜，必要劳动缩短",
    "生活开销不变，工厂单方面扣薪",
    0,
    "前者在维持原有消费篮子的同时降低了劳动力价值。",
    "一",
  ],
  [
    "机器与活劳动",
    "13",
    "机器不创造价值，但它把自身的价值转移到它所生产的产品上。",
    "冲床让同样工时生产更多杯子。生产资料耗费转入 c，活劳动创造 v + m。若是多年使用的机器，每轮只转移其损耗部分。",
    "保持人数和工时不变，只提高设备效率，新价值一定变多吗？",
    "一定增加",
    "不一定",
    1,
    "本模型中劳动强度不变，每小时创造的新价值仍是 20 元。",
    "一",
  ],
  [
    "资本积累",
    "22",
    "把剩余价值当作资本使用，或者说，把剩余价值再转化为资本，叫做资本积累。",
    "把一部分剩余价值投入下一轮生产，就是这里的再投资。当 m′ 不变而 c/v 上升，p′ = m′ / (1 + c/v) 下降。现实中提高剩余价值率等因素也可能抵消这一趋势。",
    "m′ 固定为 100%，c/v 从 1 升到 3，利润率如何变化？",
    "50% 降至 25%",
    "50% 升至 75%",
    0,
    "100% ÷ (1+3) = 25%。利润率与剩余价值率的分母不同。",
    "一",
  ],
  [
    "产业后备军",
    "23",
    "过剩的工人人口形成一支可供支配的产业后备军",
    "机器替代部分岗位时，劳动者相对于资本的用工需要成为多余。扩张又可能吸收部分劳动者。这里用岗位变化近似表现这一过程。",
    "生产规模扩大时，工人的就业人数一定同比例增加吗？",
    "一定",
    "不一定",
    1,
    "技术构成变化后，用更少的人也可能生产更多商品。",
    "一",
  ],
  [
    "从商品到货币",
    "03",
    "这个跳跃如果不成功，摔坏的不是商品，但一定是商品所有者。",
    "商品要卖出去，生产中形成的价值才能以货币形式实现。相对于有支付能力的需求出现过剩时，仍可能有很多人需要这些商品。",
    "市场有 500 箱货，有支付能力的需求为 350 箱，滞销率是多少？",
    "30%",
    "约 43%",
    0,
    "150 ÷ 500 = 30%。本实验以全部可售量为分母。",
    "一",
  ],
  [
    "利润率趋向下降",
    "13",
    "可变资本同不变资本相比的日益减少，必然导致一般利润率在剩余价值率不变甚至提高的情况下趋向下降。",
    "单个工厂换装新机器可以压低个别成本，但全行业普遍提高自动化后，不变资本 c 相对可变资本 v 增大。由于只有活劳动创造剩余价值，一般利润率 p′ = m′ / (1 + c/v) 会面临下行压力。",
    "当剩余价值率 m′ 从 100% 升至 120%，而 c:v 从 1:1 升至 3:1，利润率会怎样？",
    "从 50% 降至 30%",
    "从 50% 升至 60%",
    0,
    "120% ÷ (1 + 3) = 30%，仍低于原来的 100% ÷ (1 + 1) = 50%。",
    "三",
    "https://www.marxists.org/chinese/marx/capital/vol3/13.htm",
  ],
  [
    "社会总资本的实现",
    "20",
    "社会总产品的实现，不仅要求价值补偿，而且要求物质替换。",
    "站在单个工厂看，压低工资、扩产抢单似乎划算；但放到全社会看，各厂工人同时也是消费者。如果同行一起裁员降薪并扩产，社会总供给就会超过有支付能力的需求，导致普遍滞销。",
    "为什么“单厂压低工资”在全行业模仿后反而容易导致滞销？",
    "工资总额收缩，削弱了全社会有效需求",
    "工人变少导致机器无法开机",
    0,
    "工资对单厂是成本，对社会市场却是核心购买力来源。",
    "二",
    "https://www.marxists.org/chinese/marx/capital/vol2/20.htm",
  ],
];

export function lessonCitation(index: number) {
  const entry = lessons[index];
  const vol = entry[9] ?? "一";
  const ch = Number(entry[1]);
  const url =
    entry[10] ??
    "https://www.marxists.org/chinese/marx/capital/" + entry[1] + ".htm";
  return {
    label: `马克思《资本论》第${vol}卷 第 ${ch} 章`,
    url,
  };
}

function Example({ r, i }: { r: Turn; i: number }) {
  const [basket, setBasket] = useState(120);
  const [day, changeDay] = useState(10);
  const [rateM, setRateM] = useState(100);
  const [orgComp, setOrgComp] = useState(1.5);
  const [socSupply, setSocSupply] = useState(480);
  const [socWage, setSocWage] = useState(110);

  if (i === 3 || i === 1) {
    return (
      <div className="experiment">
        <h3>对照实验 · 工作日切分（不改动本局）</h3>
        <label>
          工作日 <b>{day} h</b>
          <input
            type="range"
            min="8"
            max="16"
            value={day}
            onChange={(e) => changeDay(+e.target.value)}
          />
        </label>
        <label>
          同一篮子生活资料的价值 <b>{basket} 元</b>
          <input
            type="range"
            min="60"
            max="160"
            step="10"
            value={basket}
            onChange={(e) => setBasket(+e.target.value)}
          />
        </label>
        <div className="division">
          <i className="v" style={{ width: (basket / 20 / day) * 100 + "%" }} />
        </div>
        必要劳动 {basket / 20} h　剩余劳动 {day - basket / 20} h
        <p>
          假定日薪随生活资料价值同步变化，每小时创造 20
          元。分别只动一个滑块，看看哪段时间变了。
        </p>
      </div>
    );
  }

  if (i === 5 || i === 8) {
    const pRate = rateM / (1 + orgComp);
    return (
      <div className="experiment">
        <h3>对照实验 · 利润率公式推演（不改动本局）</h3>
        <label>
          剩余价值率 m′ <b>{rateM}%</b>
          <input
            type="range"
            min="40"
            max="200"
            step="10"
            value={rateM}
            onChange={(e) => setRateM(+e.target.value)}
          />
        </label>
        <label>
          资本有机构成 c:v <b>{orgComp.toFixed(1)}:1</b>
          <input
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={orgComp}
            onChange={(e) => setOrgComp(+e.target.value)}
          />
        </label>
        <div className="division">
          <i
            className="c"
            style={{ width: (orgComp / (1 + orgComp)) * 100 + "%" }}
          />
          <i
            className="v"
            style={{ width: (1 / (1 + orgComp)) * 100 + "%" }}
          />
        </div>
        利润率 p′ = {rateM}% ÷ (1 + {orgComp.toFixed(1)}) ={" "}
        <b className="red">{pRate.toFixed(1)}%</b>
        <p>
          先拉高 c:v，再调高 m′，观察不变资本占比扩大如何拉低利润率。
        </p>
      </div>
    );
  }

  if (i === 7 || i === 9) {
    const socDemand = Math.round((socWage * 255) / 78);
    const gap = Math.max(0, ((socSupply - socDemand) / socSupply) * 100);
    const danger = gap > 30;
    return (
      <div className="experiment">
        <h3>对照实验 · 社会总供求与危机线（不改动本局）</h3>
        <label>
          全社会供给量 <b>{socSupply} 箱</b>
          <input
            type="range"
            min="300"
            max="750"
            step="30"
            value={socSupply}
            onChange={(e) => setSocSupply(+e.target.value)}
          />
        </label>
        <label>
          行业平均日薪 <b>{socWage} 元</b>
          <input
            type="range"
            min="60"
            max="160"
            step="5"
            value={socWage}
            onChange={(e) => setSocWage(+e.target.value)}
          />
        </label>
        <div className="division">
          <i
            className="v"
            style={{ width: Math.min(100, (socDemand / socSupply) * 100) + "%" }}
          />
          <i
            className="m"
            style={{ width: Math.max(0, gap) + "%" }}
          />
        </div>
        工资购买力约 {socDemand} 箱 · 滞销率{" "}
        <b className={danger ? "red" : ""}>
          {gap.toFixed(1)}%{danger ? "（已超 30% 危机线）" : ""}
        </b>
        <p>
          扩大供给的同时压低行业日薪，滞销率会迅速越过 30% 警戒线。
        </p>
      </div>
    );
  }

  return (
    <p className="evidence">
      本轮观察　
      {
        [
          "车间产出 " +
            r.output.toFixed(1) +
            " 箱杯子，商品总价值为 " +
            r.W +
            " 元。",
          "",
          "每人每日创造 " +
            r.hours * 20 +
            " 元，日薪 " +
            r.pay +
            " 元，差额为 " +
            (r.hours * 20 - r.pay) +
            " 元。",
          "",
          "生产资料转移 " + r.c + " 元，活劳动创造 " + (r.v + r.m) + " 元。",
          "",
          "在岗 " +
            r.workers +
            " 人，每人产出 " +
            (r.output / r.workers).toFixed(2) +
            " 箱。提高设备投入后再读一次。",
          "",
          "",
          "",
        ][i]
      }
    </p>
  );
}

export function Lessons({
  r,
  index,
  go,
  answers,
  answer,
}: {
  r: Turn;
  index: number;
  go: (n: number) => void;
  answers: number[];
  answer: (n: number) => void;
}) {
  const entry = lessons[index];
  const [title, , q, why, ask, a, b, right, reason] = entry;
  const cite = lessonCitation(index);
  const picked = answers[index];
  return (
    <div className="reader">
      <h2>
        <BookOpen />
        原典研读
      </h2>
      <div className="catalog">
        {lessons.map(([t], i) => (
          <button key={t} aria-pressed={index === i} onClick={() => go(i)}>
            {answers[i] === lessons[i][7] && <Check size={13} />}
            {t}
          </button>
        ))}
      </div>
      <h3>
        {index + 1} / {lessons.length}　{title}
      </h3>
      <blockquote>
        “{q}
        {q.endsWith("。") ? "" : "……"}”
        <a href={cite.url} target="_blank" rel="noreferrer">
          {cite.label} · 查看原文
        </a>
      </blockquote>
      <p>{why}</p>
      <Example r={r} i={index} />
      <h3>{ask}</h3>
      {[a, b].map((s, i) => (
        <button
          className="response"
          key={s}
          aria-pressed={picked === i}
          onClick={() => answer(i)}
        >
          {i ? "B" : "A"}　{s}
        </button>
      ))}
      {picked !== undefined && (
        <p aria-live="polite">
          <b className="red">{picked === right ? "回答正确" : "再想一想"}</b>　
          {reason}
        </p>
      )}
      <button className="next" onClick={() => go((index + 1) % lessons.length)}>
        下一篇 <ArrowRight size={17} />
      </button>
    </div>
  );
}
