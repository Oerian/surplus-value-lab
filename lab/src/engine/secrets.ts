import type { Turn } from "./city";

export interface AchievementDef {
  id: string;
  name: string;
  category: string;
  hint: string;
  story: string;
  symbol: string;
  check: (history: Turn[], r: Turn, i: number) => boolean;
}

export const achievements: AchievementDef[] = [
  // 原 3 项彩蛋正式升级为成就（保持索引 0..2 兼容金边杯皮肤与测试）
  {
    id: "eight-hour-bell",
    name: "八小时的钟声",
    category: "劳动与民生",
    hint: "连续 3 轮只排 8 小时且日薪覆盖日常开销。",
    story: "傍晚四点，林师傅第一次赶上了接孩子放学的渡船。",
    symbol: "钟",
    check: (history, _r, i) =>
      i >= 2 &&
      history
        .slice(i - 2, i + 1)
        .every((t) => t.policy.hours === 8 && t.pay >= t.daily),
  },
  {
    id: "empty-warehouse",
    name: "满仓到空仓",
    category: "危机与转折",
    hint: "出现过滞销预警后，成功将仓库库存清零。",
    story: "守仓人终于看清墙上的粉笔画，原来是个孩子画的轮船。",
    symbol: "舟",
    check: (history, r, i) =>
      r.stock < 0.001 && history.slice(0, i).some((t) => t.streak > 0),
  },
  {
    id: "gold-rim-cup",
    name: "金边搪瓷杯",
    category: "隐藏成就",
    hint: "把“八”写进设备（88%）、日薪（80 元）和工时（8 小时）。",
    story: "冲床师傅给第八只杯子描了金边，产线上的茶缸从此换了新花纹。",
    symbol: "金",
    check: (_history, r) =>
      r.policy.equipment === 88 &&
      r.policy.hours === 8 &&
      r.policy.wage === 80,
  },
  // 新增 9 项成就
  {
    id: "profit-mirage",
    name: "利润率的幻象",
    category: "资本与增殖",
    hint: "单轮利润率 p′ 达到 40% 及以上。",
    story: "账面上的利润率一时冲到高位，仓库里却渐渐堆起了未出手的茶缸。",
    symbol: "峰",
    check: (_history, r) => r.profit >= 40,
  },
  {
    id: "iron-giant",
    name: "机器的代价",
    category: "资本与增殖",
    hint: "自动化设备投入达到 90% 以上，且资本有机构成 c:v ≥ 2.0。",
    story: "新装的冲床接替了大半工位，车间里机器声更响，点名册却薄了。",
    symbol: "机",
    check: (_history, r) => r.policy.equipment >= 90 && r.composition >= 2,
  },
  {
    id: "decent-table",
    name: "体面的饭桌",
    category: "劳动与民生",
    hint: "连续 3 轮工人当日结余达到 +40 元及以上。",
    story: "发薪日多出了一笔结余，晚饭添了荤菜，孩子也换上了新课本。",
    symbol: "丰",
    check: (history, _r, i) =>
      i >= 2 &&
      history.slice(i - 2, i + 1).every((t) => t.pay - t.daily >= 40),
  },
  {
    id: "pull-back-from-brink",
    name: "悬崖勒马",
    category: "危机与转折",
    hint: "连续 2 轮滞销超限（2/3）后，下一轮将滞销率拉回 30% 以内。",
    story: "在连续第三轮超限前及时调头，货栈里的积压慢慢清了出去。",
    symbol: "悬",
    check: (history, r, i) =>
      i > 0 && history[i - 1].streak === 2 && r.streak === 0,
  },
  {
    id: "silent-protest",
    name: "无声的抗议",
    category: "危机与转折",
    hint: "在城市长局中触发过因过度疲劳导致的停工。",
    story: "连轴加班过后，装配车间停机两小时，大家坐在冲床边歇了口气。",
    symbol: "停",
    check: (_history, r) => r.stopped,
  },
  {
    id: "zero-alert-run",
    name: "全程稳航",
    category: "经营精通",
    hint: "完成全部回合并避免危机，且整局从未触发滞销预警。",
    story: "从开厂到收官，出货一直跟得上销路，码头上没有压下成堆旧货。",
    symbol: "清",
    check: (history, r, i) =>
      r.finished &&
      !r.crisis &&
      history.slice(0, i + 1).every((t) => t.streak === 0),
  },
  {
    id: "street-coop",
    name: "街角合作社",
    category: "长局路线",
    hint: "长局走通「街坊联购 → 工人合作社 → 自营商店」并避免危机完赛。",
    story: "里弄口的自营铺子开了张，街坊们直接到店里买厂里的新茶缸。",
    symbol: "社",
    check: (history, r, i) => {
      if (!r.long || !r.finished || r.crisis) return false;
      const slice = history.slice(0, i + 1);
      return [0, 5, 7].every((ch) =>
        slice.some((t) => t.chapter === ch && t.choice === 3),
      );
    },
  },
  {
    id: "night-school-photo",
    name: "夜校毕业照",
    category: "长局路线",
    hint: "长局走通「开办夜校 → 师徒带教 → 设技工班」并避免危机完赛。",
    story: "第一期技工班的合影挂在车间墙上，不少学徒已经能独立调校冲床。",
    symbol: "校",
    check: (history, r, i) => {
      if (!r.long || !r.finished || r.crisis) return false;
      const slice = history.slice(0, i + 1);
      return [1, 2, 6].every((ch) =>
        slice.some((t) => t.chapter === ch && t.choice === 3),
      );
    },
  },
  {
    id: "new-factory-lights",
    name: "新厂房灯火",
    category: "长局路线",
    hint: "长局扩建招工在岗 ≥ 95 人累计 6 轮，且完赛末轮滞销率低于 20%。",
    story: "新厂房亮起了灯，扩建留住了老工友，产出的杯子也顺利发往外埠。",
    symbol: "灯",
    check: (history, r, i) => {
      if (!r.long || !r.finished || r.crisis || r.gap >= 20) return false;
      const slice = history.slice(0, i + 1);
      return slice.filter((t) => t.expanding && t.workers >= 95).length >= 6;
    },
  },
];

// 保留 stamps 别名兼容原有引用
export const stamps = achievements;

export function collectibles(history: Turn[]) {
  return achievements.map((a) => {
    const found = history.findIndex((r, i) => a.check(history, r, i));
    return {
      id: a.id,
      name: a.name,
      category: a.category,
      hint: a.hint,
      story: a.story,
      symbol: a.symbol,
      round: found + 1,
    };
  });
}
