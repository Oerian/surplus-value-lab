import { test } from "node:test";
import assert from "node:assert/strict";
import { simulate, Turn } from "../src/engine/city.ts";
import { initial } from "../src/engine/economy.ts";
import { ending, news } from "../src/engine/story.ts";
import { collectibles } from "../src/engine/secrets.ts";
test("两种用工策略下设备和工资同步入账", () => {
  assert.equal(news.length, 16);
  for (const expand of [true, false]) {
    const run = (equipment: number, wage = 120) =>
      simulate({ ...initial, equipment, wage, expand }, 1, true, 0);
    const a = run(0),
      b = run(100),
      c = run(100, 150);
    assert.equal(b.workers > a.workers, expand);
    assert.equal(c.v, b.workers * 150);
    assert.ok(c.demand > b.demand && c.profit < b.profit);
    assert.equal(c.W, c.v + c.m + c.c);
  }
});
test("三条经营路线均能在带事件的长局完成", () => {
  for (const [title, plans] of Object.entries({
    街角的合作社: [1, 6, 8],
    夜校的毕业照: [2, 3, 7],
    新厂房的灯火: [],
  })) {
    const turns: Turn[] = [];
    for (let i = 1; i <= 24; i++) {
      const t = simulate(
        {
          ...initial,
          expand: true,
          equipment: !plans.length && i <= 6 ? 60 : 15,
          wage: 150,
          hours: 8,
        },
        i,
        true,
        plans.includes(Math.ceil(i / 3)) ? 3 : 0,
        turns.at(-1),
        [0, 1, 2, 3, 4, 5, 6, 7],
      );
      turns.push(t);
      if (t.finished) break;
    }
    assert.equal(turns.length, 24);
    assert.equal(ending(turns).title, title);
  }
});
test("预警后清库存并连续准时下班，解锁原彩蛋升级成就及新增成就", () => {
  const log: Turn[] = [];
  for (let i = 1; i <= 8; i++)
    log.push(
      simulate(
        {
          ...initial,
          equipment: i === 1 ? 88 : 0,
          wage: i === 1 ? 80 : 150,
          hours: 8,
        },
        i,
        true,
        0,
        log.at(-1),
      ),
    );
  const all = collectibles(log);
  assert.equal(all.length, 12);
  // 原 3 枚彩蛋均作为正式成就触发
  assert.ok(all.slice(0, 3).every((s) => s.round > 0));
  // 新增成就「体面的饭桌」也应被连续 150 元日薪触发
  assert.ok(all.find((s) => s.id === "decent-table")!.round > 0);
});
