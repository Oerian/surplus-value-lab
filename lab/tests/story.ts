import { test } from "node:test";
import assert from "node:assert/strict";
import { deck, news, ending } from "../src/engine/story.ts";
import { simulate, Turn } from "../src/engine/city.ts";
import { initial } from "../src/engine/economy.ts";
test("抽取每季的事件，不重复，预览和重玩不会洗牌", () => {
  const cards = deck(() => 0.32);
  assert.equal(new Set(cards).size, news.length);
  for (let i = 1; i <= 24; i++) {
    const t = simulate(initial, i, true, 0, undefined, cards);
    assert.equal(
      t.event,
      i % 3 === 2 ? news[cards[Math.floor((i - 1) / 3)]] : undefined,
    );
    assert.equal(
      t.event,
      simulate({ ...initial, wage: 100 }, i, true, 1, undefined, cards).event,
    );
    assert.equal(
      simulate(initial, i, false, 0, undefined, cards).event,
      undefined,
    );
  }
});
test("全部消息均影响实际生产、市场或工人生活", () => {
  const shift = { ...initial, hours: 14 };
  const base = simulate(shift, 2, true, 0);
  for (let i = 0; i < news.length; i++) {
    const r = simulate(shift, 2, true, 0, undefined, [i]);
    assert.ok(
      r.demand !== base.demand ||
        r.supply !== base.supply ||
        r.c !== base.c ||
        r.daily !== base.daily ||
        r.fatigue !== base.fatigue,
    );
  }
});
test("六种结局都可通过实际经营触发", () => {
  const cases: [number, number, number, string][] = [
    [100, 60, 16, "生产过剩经济危机"],
    [0, 160, 13, "车间的联名信"],
    [30, 160, 8, "停滞的账本"],
    [70, 150, 8, "机器声中的空位"],
    [30, 120, 8, "九小时内的约定"],
    [30, 120, 10, "浦江边的守业者"],
  ];
  for (const [equipment, wage, hours, title] of cases) {
    const history: Turn[] = [];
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
    assert.equal(ending(history).title, title);
  }
});
