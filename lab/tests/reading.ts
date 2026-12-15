import { test } from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/engine/economy.ts";
import { readingFor, journal } from "../src/engine/reading.ts";
import { simulate } from "../src/engine/city.ts";
import { ending } from "../src/engine/story.ts";
test("同一轮的八种决策可以对应八篇不同的研读", () => {
  const cases = [
    {},
    { hours: 12 },
    { wage: 145 },
    { wage: 90 },
    { equipment: 40 },
    { reinvest: true },
    { equipment: 70 },
  ];
  cases.forEach((change, i) =>
    assert.equal(
      readingFor(simulate({ ...initial, ...change }, 1, true, 0))?.index,
      i,
    ),
  );
  const t = simulate({ ...initial, hours: 15 }, 1, false, 0);
  const next = simulate(t.policy, 2, false, 0, { ...t, streak: 0 });
  assert.equal(readingFor(next, t)?.index, 7);
});
test("重复专题只收录首次触发的回合，已读时顺延匹配新专题且预览不修改历史", () => {
  // 连续调整工时且未触发滞销时，同一专题 1 不重复收录
  const s1 = simulate({ ...initial, hours: 9 }, 1, true, 0);
  const s2 = simulate({ ...initial, hours: 8 }, 2, true, 0, s1);
  const s3 = simulate({ ...s2.policy, reinvest: true }, 3, true, 0, s2);
  assert.deepEqual(
    journal([s1, s2, s3]).map((n) => [n.round, n.index]),
    [
      [1, 1],
      [3, 5],
    ],
  );
  assert.equal(journal([s1]).length, 1);

  // 第 2 轮同时触发已读专题 1 和滞销超限 7 时，顺延收录 7
  const a = simulate({ ...initial, hours: 11 }, 1, true, 0);
  const b = simulate({ ...initial, hours: 12 }, 2, true, 0, a);
  const c = simulate({ ...b.policy, reinvest: true }, 3, true, 0, b);
  assert.deepEqual(
    journal([a, b, c]).map((n) => [n.round, n.index]),
    [
      [1, 1],
      [2, 7],
      [3, 5],
    ],
  );
});
test("不同经营路径具有独立小结和可访问的引文索引", () => {
  const summaries = new Set<string>();
  for (const [equipment, wage, hours] of [
    [100, 60, 16],
    [0, 160, 13],
    [30, 160, 8],
    [70, 150, 8],
    [30, 120, 8],
    [30, 120, 10],
  ]) {
    const history = [];
    for (let i = 1; i <= 12; i++) {
      const t = simulate(
        { ...initial, equipment, wage, hours },
        i,
        false,
        0,
        history.at(-1),
      );
      history.push(t);
      if (t.finished) break;
    }
    const out = ending(history);
    assert.ok(out.lesson >= 0 && out.lesson < 8);
    assert.ok(out.story.length > 10);
    summaries.add(out.takeaway);
  }
  assert.equal(summaries.size, 6);
});

test("原典顺延触发：已读专题自动跳过，且新增二、三卷专题可正常触发", () => {
  // 第 1 轮改工时触发 1（工作日之争）
  const r1 = simulate({ ...initial, hours: 12 }, 1, true, 0);
  // 第 2 轮继续改工时同时把设备调至 80%（提高有机构成且拉低利润率），
  // 若已读集合包含 1、4，应顺延命中 8（利润率趋向下降）
  const r2 = simulate(
    { ...r1.policy, hours: 13, equipment: 80, expand: false },
    2,
    true,
    0,
    r1,
  );
  const seen = new Set<number>([1, 4, 6]);
  const note8 = readingFor(r2, r1, seen);
  assert.equal(note8?.index, 8);

  // 米价回落（生活开销下降）应优先触发 3（相对剩余价值）且文案提及生活开销
  const r3 = simulate(
    { ...initial, hours: 10, wage: 120 },
    2,
    true,
    0,
    simulate(initial, 1, true, 0),
    [5], // news[5] 为「米价回落」
  );
  const note3 = readingFor(r3, simulate(initial, 1, true, 0));
  assert.equal(note3?.index, 3);
  assert.ok(note3?.prompt.includes("生活开销"));

  // 高滞销率且已读 7 时，应顺延命中 9（社会总资本的实现）
  const r4 = simulate({ ...initial, equipment: 90, wage: 60, hours: 14 }, 1, false, 0);
  const note9 = readingFor(r4, undefined, new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]));
  assert.equal(note9?.index, 9);
});
