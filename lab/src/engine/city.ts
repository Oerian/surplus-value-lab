import { news } from "./story";
import { calculate, threshold, Policy } from "./economy";

export const chapters = [
  [
    "开工订单",
    "百货商行愿意预订新厂的第一批搪瓷杯。要不要为这份订单另开生产线？",
    "签批发单",
    "订单 +35 箱，设备耗费 +900 元",
    "加速流水线",
    "产能 +18%，疲劳 +6",
    "街坊联购",
    "加招 4 人，订单 +22 箱，设备 +450 元",
  ],
  [
    "车间请愿",
    "工人代表带来联名信。有人想要减少加班，也有人更需要一笔补贴。",
    "带薪轮休",
    "产能 −10%，疲劳 −18",
    "发放津贴",
    "日薪 +15 元，疲劳 −6",
    "开办夜校",
    "产量 −6%，疲劳 −8，教具 +500 元",
  ],
  [
    "新式冲床",
    "设备商推销自动冲床，老师傅提出把部分工位改成检验岗。",
    "换装冲床",
    "产能 +25%，岗位 −8，设备 +1800 元",
    "保留工位",
    "岗位 +8，设备 +600 元",
    "师徒带教",
    "岗位 +6，产量 −5%，培训 +800 元",
  ],
  [
    "粮价波动",
    "铁路运费上涨，三个回合的每日基本开销上升到 115 元。",
    "伙食补贴",
    "日薪 +20 元",
    "接受团购",
    "订单 +55 箱，设备耗费 +1200 元",
    "合办食堂",
    "日薪 +10 元，疲劳 −10，设备 +400 元",
  ],
  [
    "同行扩产",
    "东区两家工厂同时扩建。行业新增产能挤压了原有销路。",
    "错峰生产",
    "产能 −20%，疲劳 −12",
    "争取外销",
    "订单 +75 箱，设备耗费 +2200 元",
    "同业分单",
    "产量 −12%，订单 +30 箱，设备 +600 元",
  ],
  [
    "仓库告急",
    "仓库提出清理上期库存，工人代表则要求优先缓解疲劳。",
    "调往外埠",
    "外地收购旧库存，设备耗费 +1200 元",
    "增加轮休",
    "产能 −15%，疲劳 −22",
    "工人合作社",
    "日薪 +10 元，订单 +42 箱，设备 +700 元",
  ],
  [
    "招工季",
    "新工人来到工业区，厂里可以扩招学徒，也可以更新旧机床。",
    "招收学徒",
    "岗位 +12，产能 −8%",
    "更新机床",
    "产能 +20%，设备 +1600 元",
    "设技工班",
    "岗位 +9，日薪 +5 元，设备 +900 元",
  ],
  [
    "年末交货",
    "最后一季订单即将落定。要扩大销路，还是与工人分享收入？",
    "接下大单",
    "订单 +85 箱，设备耗费 +2500 元",
    "年末加薪",
    "日薪 +25 元，疲劳 −12",
    "自营商店",
    "岗位 +6，订单 +45 箱，设备 +1100 元",
  ],
] as const;
// cost, extra workers, wage supplement, physical throughput, fatigue change, orders
const plans = [
  [
    [900, 0, 0, 1, 0, 35],
    [0, 0, 0, 1.18, 6, 0],
    [450, 4, 0, 1, 0, 22],
  ],
  [
    [0, 0, 0, 0.9, -18, 0],
    [0, 0, 15, 1, -6, 0],
    [500, 0, 0, 0.94, -8, 0],
  ],
  [
    [1800, -8, 0, 1.25, 0, 0],
    [600, 8, 0, 1, 0, 0],
    [800, 6, 0, 0.95, 0, 0],
  ],
  [
    [0, 0, 20, 1, 0, 0],
    [1200, 0, 0, 1, 0, 55],
    [400, 0, 10, 1, -10, 0],
  ],
  [
    [0, 0, 0, 0.8, -12, 0],
    [2200, 0, 0, 1, 0, 75],
    [600, 0, 0, 0.88, 0, 30],
  ],
  [
    [1200, 0, 0, 1, 0, 0],
    [0, 0, 0, 0.85, -22, 0],
    [700, 0, 10, 1, 0, 42],
  ],
  [
    [0, 12, 0, 0.92, 0, 0],
    [1600, 0, 0, 1.2, 0, 0],
    [900, 9, 5, 1, 0, 0],
  ],
  [
    [2500, 0, 0, 1, 0, 85],
    [0, 0, 25, 1, -12, 0],
    [1100, 6, 0, 1, 0, 45],
  ],
];
type Memory = {
  streak: number;
  fatigue: number;
  stock: number;
  balance: number;
  policy: Policy;
  choice: number;
  chapter: number;
};
export function simulate(
  p: Policy,
  round: number,
  long: boolean,
  choice: number,
  prev?: Memory,
  draws: number[] = [],
) {
  const base = calculate(p, round, prev?.streak);
  const chapter = Math.floor((round - 1) / 3);
  const event = long && round % 3 === 2 ? news[draws[chapter]] : undefined;
  const plan = long ? (prev?.chapter === chapter ? prev.choice : choice) : 0;
  const [cost, jobs, extra, speed, stress, orders] = plan
    ? plans[chapter][plan - 1]
    : [0, 0, 0, 1, 0, 0];
  const expanding = long && !!p.expand;
  const workers =
      (expanding ? 75 + Math.round(p.equipment / 3) : base.workers) + jobs,
    pay = p.wage + extra,
    daily = (long && chapter === 3 ? 115 : 95) + (event?.living ?? 0);
  const balance = (prev?.balance || 0) + pay - daily;
  const fatigue = Math.min(
    100,
    Math.max(
      0,
      (prev?.fatigue || 0) +
        (p.hours - 10) * 5 +
        (pay < daily ? 7 : -2) +
        stress +
        (event?.stress ?? 0),
    ),
  );
  const stopped = long && fatigue >= 80 && p.hours >= 12;
  const hours = p.hours - (stopped ? 2 : 0);
  const c = base.c + cost + (event?.cost ?? 0),
    v = pay * workers,
    m = workers * hours * 20 - v;
  const output =
    ((workers * hours) / 8) *
    (1 + 0.014 * p.equipment) *
    speed *
    (event?.yield ?? 1);
  const other = prev?.policy ?? { equipment: 25, hours: 10, wage: 120 };
  const rivals = long
    ? [0, 1].map((i) =>
        calculate({
          equipment: Math.min(
            100,
            Math.round(other.equipment * 0.65 + round * 0.65 + 5 + 12 * i),
          ),
          wage: Math.round(other.wage * 0.7 + 32 + 6 * i),
          hours: Math.round(other.hours * 0.75 + 2 + i),
          reinvest: false,
        }),
      )
    : [];
  const rest =
    rivals.reduce((s, a) => s + a.supply, 0) *
    (chapter === 4 ? 1.2 : 1) *
    (event?.other ?? 1);
  const local = (v + rivals.reduce((s, a) => s + a.v, 0)) / 78;
  const carried = long ? prev?.stock || 0 : 0;
  const supply = output + rest + carried;
  const demand =
    local +
    orders +
    (event?.orders ?? 0) +
    (chapter === 5 && plan === 1 ? carried : 0);
  const sold = Math.min(supply, demand),
    stock = supply - sold;
  const gap = long ? (100 * stock) / supply : base.gap;
  const streak = gap > threshold ? (prev?.streak || 0) + 1 : 0;
  const crisis = streak >= 3;
  return {
    ...base,
    expanding,
    event,
    round,
    policy: p,
    chapter,
    long,
    choice: plan,
    workers,
    pay,
    daily,
    balance,
    fatigue,
    stopped,
    hours,
    c,
    v,
    m,
    W: c + v + m,
    rate: (m / v) * 100,
    composition: c / v,
    profit: (m / (c + v)) * 100,
    output,
    rest,
    local,
    carried,
    supply,
    demand,
    sold,
    stock,
    gap,
    streak,
    crisis,
    finished: crisis || round >= (long ? 24 : 12),
  };
}
export type Turn = ReturnType<typeof simulate>;
export function milestones(history: Turn[]) {
  return [
    [
      "八小时工作日",
      "至少一轮只安排 8 小时工作",
      history.some((r) => r.policy.hours === 8),
    ],
    [
      "机器与岗位",
      "设备提高至少 10 个百分点，观察用工变化",
      history.some(
        (r, i) =>
          i > 0 &&
          r.policy.equipment >= history[i - 1].policy.equipment + 10 &&
          r.workers !== history[i - 1].workers,
      ),
    ],
    [
      "消化库存",
      "一轮超限后，把滞销率降回 30% 以内",
      history.some((r, i) => i > 0 && history[i - 1].streak > 0 && !r.streak),
    ],
    [
      "收支平衡",
      "连续三轮日薪覆盖开销且工时不超 10 小时",
      history.some(
        (_, i) =>
          i >= 2 &&
          history
            .slice(i - 2, i + 1)
            .every((r) => r.pay >= r.daily && r.hours <= 10),
      ),
    ],
    [
      "稳健经营",
      "连续三轮利润率至少 10%，滞销不超限且日薪覆盖开销",
      history.some(
        (_, i) =>
          i >= 2 &&
          history
            .slice(i - 2, i + 1)
            .every((t) => t.profit >= 10 && !t.streak && t.pay >= t.daily),
      ),
    ],
    [
      "完成周期",
      "完成全部回合并避免危机",
      !!history.at(-1)?.finished && !history.at(-1)?.crisis,
    ],
  ] as const;
}
