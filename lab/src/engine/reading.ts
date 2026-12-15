import type { Turn } from "./city";
import { initial } from "./economy";
export type Note = { index: number; round: number; prompt: string };

/**
 * 根据本轮已提交数据与上一轮对比，收集所有命中的原典专题候选，
 * 并按优先级顺延返回第一个尚未阅读（不在 seen 中）的专题。
 */
export function readingFor(
  t: Turn,
  previous?: Turn,
  seen?: ReadonlySet<number>,
): Note | null {
  const before = previous?.policy ?? initial,
    p = t.policy;
  const candidates: Note[] = [];
  const push = (index: number, prompt: string) => {
    if (!candidates.some((c) => c.index === index)) {
      candidates.push({ index, round: t.round, prompt });
    }
  };

  if (
    t.crisis ||
    (t.streak === 1 &&
      previous?.streak === 0 &&
      p.hours === before.hours &&
      p.wage === before.wage &&
      p.equipment === before.equipment)
  ) {
    push(
      7,
      "可售 " +
        t.supply.toFixed(1) +
        " 箱，卖出 " +
        t.sold.toFixed(1) +
        " 箱。余下的杯子仍然能盛水，为什么收不回货款？",
    );
  }

  if (t.stopped || p.hours !== before.hours) {
    push(
      1,
      t.stopped
        ? "工人停工两小时，厂里照付日薪。损失的生产时间由谁承担？"
        : "排班从 " +
            before.hours +
            " 小时改为 " +
            p.hours +
            " 小时。林师傅每天留给自己的时间" +
            (p.hours > before.hours ? "少" : "多") +
            "了 " +
            Math.abs(p.hours - before.hours) +
            " 小时。",
    );
  }

  if (p.reinvest && !before.reinvest && t.m > 0) {
    push(
      5,
      "你给下一轮设备留下了 " +
        (t.m / 2).toLocaleString("en-US") +
        " 元预算。新机器会让利润率同步提高吗？",
    );
  }

  // 相对剩余价值：优先由生活资料降价（如米价回落导致生活开销较上轮下降）触发，
  // 若直接降薪则以辨析提示引导区分“压低工资”与“缩短必要劳动时间”
  if (previous && t.daily < previous.daily) {
    push(
      3,
      "本轮生活开销降至 " +
        t.daily +
        " 元。当生活资料变便宜、维持同样生活所需的必要劳动缩短时，剩余价值如何变化？",
    );
  } else if (p.wage < before.wage) {
    push(
      3,
      "底薪从 " +
        before.wage +
        " 元直接压低到 " +
        p.wage +
        " 元。直接扣薪与通过提高生活资料生产率来缩短必要劳动（相对剩余价值）有何区别？",
    );
  }

  if (
    p.wage > before.wage ||
    (t.pay !== p.wage && t.chapter !== previous?.chapter)
  ) {
    push(
      2,
      "每人创造 " +
        t.hours * 20 +
        " 元新价值，到手 " +
        t.pay +
        " 元。工资变化后，剩余价值占工资的比例是多少？",
    );
  }

  const lost = (previous?.workers ?? 85) - t.workers;
  if (
    lost >= 8 ||
    (t.chapter === 6 && t.choice === 1 && previous?.chapter !== 6)
  ) {
    push(
      6,
      "本厂用工" +
        (lost > 0 ? "减少" : "增加") +
        Math.abs(lost) +
        " 人。产量与就业为什么可能不同步？",
    );
  }

  if (
    p.equipment !== before.equipment ||
    (t.choice === 1 && t.chapter === 2 && previous?.chapter !== 2)
  ) {
    push(
      4,
      "设备投入为 " +
        p.equipment +
        "%，人均生产 " +
        (t.output / t.workers).toFixed(2) +
        " 箱。多做出的杯子和新创造的价值能画等号吗？",
    );
  }

  // 《资本论》第三卷：利润率趋向下降规律
  if (
    (t.composition >= 2.2 && previous && t.profit < previous.profit) ||
    (p.equipment >= 65 && t.composition >= 2.0 && t.rate >= 40)
  ) {
    push(
      8,
      "资本有机构成已升至 " +
        t.composition.toFixed(2) +
        ":1，利润率为 " +
        t.profit.toFixed(1) +
        "%。为什么提高自动化反而可能拉低利润率？",
    );
  }

  if (t.streak === 1) {
    push(
      7,
      "仓库里还有 " + t.stock.toFixed(1) + " 箱货。需要杯子的人一定有钱买吗？",
    );
  }

  // 《资本论》第二卷：社会总资本的再生产与实现（在严重滞销或持续积压时顺延触发）
  if (
    (t.stock > 0 && t.gap >= 30) ||
    t.streak >= 2 ||
    (t.long && t.rest > t.output * 2.1 && t.gap >= 25)
  ) {
    push(
      9,
      "全社会可售 " +
        t.supply.toFixed(1) +
        " 箱，工资与订单合计仅能买走 " +
        t.demand.toFixed(1) +
        " 箱。单个工厂的降本策略为何会拖累全社会实现？",
    );
  }

  if (t.round === 1) {
    push(
      0,
      "第一批 " +
        t.output.toFixed(1) +
        " 箱搪瓷杯出厂了。林师傅看到杯子可以盛水，商行关心它能卖多少钱。",
    );
  }

  for (const item of candidates) {
    if (!seen || !seen.has(item.index)) return item;
  }
  return null;
}

export function journal(turns: Turn[]) {
  const seen = new Set<number>(),
    notes: Note[] = [];
  turns.forEach((t, i) => {
    const n = readingFor(t, turns[i - 1], seen);
    if (n) {
      notes.push(n);
      seen.add(n.index);
    }
  });
  return notes;
}
