import type { Turn } from "./city";
export const news = [
  { title: "南洋来电", note: "外埠商号临时加订 65 箱。", orders: 65 },
  {
    title: "船期推迟",
    note: "货轮滞港，本轮 36 箱需求暂时流失。",
    orders: -36,
  },
  { title: "煤价上涨", note: "窑炉燃料多支出 1,400 元。", cost: 1400 },
  {
    title: "窑炉检修",
    note: "本厂合格品产量减少 15%，照常发薪。",
    yield: 0.85,
  },
  { title: "同行添机", note: "两家同行合计产量上升 12%。", other: 1.12 },
  { title: "米价回落", note: "工人家庭本轮开销减少 18 元。", living: -18 },
  { title: "商场展销", note: "国货专柜带来 48 箱额外订单。", orders: 48 },
  { title: "夏季酷暑", note: "窑边闷热，工人疲劳增加 16 点。", stress: 16 },

  { title: "庙会开市", note: "沿街商贩合订 38 箱茶缸。", orders: 38 },
  { title: "铁皮短缺", note: "本轮材料成本增加 950 元。", cost: 950 },
  { title: "合作运煤", note: "合租驳船，燃料成本减少 700 元。", cost: -700 },
  { title: "同行停炉", note: "两家同行合计减产 15%。", other: 0.85 },
  { title: "春汛封航", note: "码头停运，本轮订单减少 28 箱。", orders: -28 },
  { title: "新釉试烧", note: "成品率提高，本厂产量增加 9%。", yield: 1.09 },
  { title: "房租上调", note: "工人家庭基本开销增加 12 元。", living: 12 },
  { title: "换班互助", note: "师傅轮流顶班，疲劳减少 12 点。", stress: -12 },
];
// Each season draws once, in the second turn. Previewing a different policy keeps the same draw.
export function deck(random = Math.random) {
  const cards = news.map((_, i) => i);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
export function ending(turns: Turn[]) {
  const last = turns.at(-1)!;
  const average = (fn: (t: Turn) => number) =>
    turns.reduce((s, t) => s + fn(t), 0) / turns.length;
  const net = average((t) => t.m),
    hours = average((t) => t.policy.hours),
    jobs = average((t) => t.workers);
  const stable = turns.filter(
    (t) => t.pay >= t.daily && t.policy.hours <= 9,
  ).length;
  const tension = turns.filter(
    (t) => t.stopped || t.fatigue >= 80 || t.policy.hours >= 13,
  ).length;
  if (last.crisis)
    return {
      title: "生产过剩经济危机",
      stamp: "破产",
      story: `最后一船货没有等到买家。末轮可售 ${last.supply.toFixed(1)} 箱，仍有 ${last.stock.toFixed(1)} 箱压在仓库。连续三轮滞销率超过 30%，工厂停产。`,
      takeaway:
        "杯子依旧有用，工厂却收不回货款。生产中形成的价值，要通过出售才能转化为货币。",
      lesson: 7,
      question: "在第一次超限之前，缩短工时或增发工资，哪一种更能消化库存？",
      ref: 3,
    };
  if (tension >= turns.length / 4 || last.balance < 0)
    return {
      title: "车间的联名信",
      stamp: "交涉",
      story: `林师傅把一封联名信放在工头桌上。${last.balance < 0 ? "这段时间的工资比基本开销少了 " + Math.abs(last.balance) + " 元。" : "有 " + tension + " 轮出现长班或高疲劳。"}工人要求重新商量工资和工时。`,
      takeaway:
        "厂门仍然开着，维持生产的人却难以为继。讨论工作日的长度，也要算上劳动者休息和恢复的时间。",
      lesson: 1,
      question: "如果把劳动者恢复体力的时间也算进成本，原来的排班还划算吗？",
      ref: 1,
    };
  if (net <= 0)
    return {
      title: "停滞的账本",
      stamp: "改组",
      story: `年终盘点，平均每轮新创造的价值${net < 0 ? "比工资少 " + Math.abs(net).toFixed(0) + " 元" : "刚够支付工资"}。原定添置的冲床只能缓一缓。`,
      takeaway:
        "货卖得出去，未必就有剩余可供积累。先从新价值中扣除工资，才知道能拿出多少追加投资。",
      lesson: 5,
      question: "怎样在不延长工作日的情况下，为下一轮生产留出资金？",
      ref: 0,
    };

  const selected = (...seasons: number[]) =>
    seasons.every((season) =>
      turns.some((t) => t.long && t.chapter === season - 1 && t.choice === 3),
    );
  if (selected(1, 6, 8))
    return {
      title: "街角的合作社",
      stamp: "联营",
      story:
        "第一轮街坊联购留下的那本名册，如今成了合作社的订货簿。年末，工厂在里弄开出了第一家自营店。",
      takeaway:
        "把居民的需求组织起来，能让生产更贴近实际销路。稳定的购买力依然取决于劳动者的收入。",
      lesson: 7,
      question: "如果街坊的收入减少，订单还能维持吗？",
      ref: 1,
    };
  if (selected(2, 3, 7))
    return {
      title: "夜校的毕业照",
      stamp: "出师",
      story:
        "当年在夜校画下第一张图纸的学徒，今天带着新工人调试冲床。厂里把毕业照挂在了点名册旁。",
      takeaway:
        "学习占用了当下的生产时间，也给工人留下掌握新技术的机会。产量和技能的变化需要分开观察。",
      lesson: 4,
      question: "技术提高之后，谁能分享节省下来的工时？",
      ref: 0,
    };
  if (
    last.long &&
    turns.filter((t) => t.expanding && t.workers >= 95).length >= 6 &&
    last.gap < 20
  )
    return {
      title: "新厂房的灯火",
      stamp: "扩建",
      story:
        "至少六轮扩建招工让在岗人数达到 95 人以上。到最后一轮，码头仍能卖掉八成以上的货。",
      takeaway:
        "自动化节省单位产品所需的劳动，扩大生产规模又会增加用工。就业的净变化与两股力量的大小有关。",
      lesson: 6,
      question: "如果需求不再增长，新增岗位会怎样？",
      ref: 2,
    };
  if (jobs < 74)
    return {
      title: "机器声中的空位",
      stamp: "换机",
      story: `冲床照常转动，点名册却薄了。全局平均在岗 ${jobs.toFixed(1)} 人，最后一轮每人生产 ${(last.output / last.workers).toFixed(2)} 箱。`,
      takeaway:
        "机器节省了生产每箱杯子所需的工时。节省下来的时间能换来更短的工作日，也可能让一些人失去岗位。",
      lesson: 6,
      question: "设备节省下来的劳动时间，可以怎样在工人之间分配？",
      ref: 0,
    };
  if (stable >= turns.length * 0.75 && last.gap < 15)
    return {
      title: "九小时内的约定",
      stamp: "协约",
      story: `工人把新排班表贴在厂门口。${stable} 轮排班不超过九小时，日薪也够支付基本开销。末轮滞销率为 ${last.gap.toFixed(1)}%。`,
      takeaway:
        "较短的工作日给生活留出了时间。工资对工厂是成本，对市场却是购买力，稳定的收入也能帮助商品找到买家。",
      lesson: 1,
      question: "外部订单突然减少时，厂里能否守住这份约定？",
      ref: 1,
    };
  return {
    title: "浦江边的守业者",
    stamp: "续营",
    story: `汽笛再次响起，工厂接下了下一季的订单。平均每班 ${hours.toFixed(1)} 小时，期末库存 ${last.stock.toFixed(1)} 箱。`,
    takeaway:
      "工厂维持了经营。利润率衡量资本的增殖，日薪扣除开销才是林师傅能留下的钱。两笔账可能朝不同方向走。",
    lesson: 0,
    question: "本局利润率最高的一轮，是否也是工人结余最多的一轮？",
    ref: 2,
  };
}
export const endingCatalog = [
  {
    title: "生产过剩经济危机",
    stamp: "破产",
    hint: "滞销率连续三回合超过 30%，资金链断裂。",
  },
  {
    title: "车间的联名信",
    stamp: "交涉",
    hint: "高强度加班、停工频发或工人长期入不敷出。",
  },
  {
    title: "停滞的账本",
    stamp: "改组",
    hint: "平均每轮剩余价值为零或负数，难以扩大再生产。",
  },
  {
    title: "街角的合作社",
    stamp: "联营",
    hint: "长局第 1、6、8 季依次选择第 3 项联购/合作社/自营店路线。",
  },
  {
    title: "夜校的毕业照",
    stamp: "出师",
    hint: "长局第 2、3、7 季依次选择第 3 项夜校/师徒/技工班路线。",
  },
  {
    title: "新厂房的灯火",
    stamp: "扩建",
    hint: "长局至少 6 轮扩建招工达 95 人以上，且末轮滞销率低于 20%。",
  },
  {
    title: "机器声中的空位",
    stamp: "换机",
    hint: "高自动化替岗，全局平均在岗人数低于 74 人。",
  },
  {
    title: "九小时内的约定",
    stamp: "协约",
    hint: "至少四分之三回合排班不超过 9 小时且日薪覆盖开销，末轮滞销低于 15%。",
  },
  {
    title: "浦江边的守业者",
    stamp: "续营",
    hint: "平稳度过所有回合，维持工厂正常经营。",
  },
] as const;

export const archive = [
  {
    year: "1936",
    title: "一只杯子经过多少双手？",
    body: "《申报》把搪瓷生产分成九步。铁片先由冲床制成杯坯，还要洗坯、施釉、烧制，有些产品最后还要描花。画面把多道工序压缩为一条生产线。",
    source: "《申报》1936 年 11 月 23 日 · 上海之搪瓷业（续）",
    url: "https://zh.wikisource.org/zh-hans/申報/1936/11/23",
  },
  {
    year: "1925",
    title: "谁在推动国货市场？",
    body: "五卅运动后，抵制洋货带动了国产搪瓷的销路。游戏中的展销订单借用了这一行业背景。需求改变了，工人能否分到增长带来的收益，仍取决于厂内的工时和报酬安排。",
    source: "人民网 · 搪瓷：从“洋瓷”到国货，从工艺品到日用品",
    url: "https://art.people.com.cn/n1/2017/1030/c226026-29616414.html",
  },
  {
    year: "1930",
    title: "厂门之外还有关税和航路",
    body: "据行业回顾，1930 年搪瓷进口税率从 5% 调到 12.5%。国内厂商改进设备、拓展品类，产品也销往南洋。游戏用同行扩产、外埠订单和船期变化模拟这些联系。",
    source: "人民网 · 搪瓷：从“洋瓷”到国货，从工艺品到日用品",
    url: "https://art.people.com.cn/n1/2017/1030/c226026-29616414.html",
  },
  {
    year: "1936",
    title: "同一条街上，有人扩厂，有人关门",
    body: "《申报》记载，广达厂开办数月后便停业，后来有人接手，改组为益丰搪瓷厂。报道还列出多家短命的小厂。产业整体扩张时，个别企业也可能退出。报纸没有把这些厂的停业都归因于滞销。",
    source: "《申报》1936 年 11 月 23 日 · 上海之搪瓷业（续）",
    url: "https://zh.wikisource.org/zh-hans/申報/1936/11/23",
  },
];
