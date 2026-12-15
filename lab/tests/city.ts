import { test } from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/engine/economy.ts";
import { simulate, Turn } from "../src/engine/city.ts";
test("订单连续三个回合生效，库存守恒，换季解除", () => {
  let prev: Turn | undefined;
  for (let i = 1; i <= 4; i++) {
    const r: Turn = simulate(initial, i, true, i === 1 ? 1 : 0, prev);
    assert.equal(r.carried, prev?.stock || 0);
    assert.equal(r.choice, i <= 3 ? 1 : 0);
    assert.ok(Math.abs(r.sold + r.stock - r.supply) < 1e-8);
    assert.equal(r.demand, r.local + (i <= 3 ? 35 : 0));
    prev = r;
  }
});
test("长班累积疲劳后停工两小时，仍按日薪结算", () => {
  const p = { ...initial, hours: 16, wage: 60 };
  const a = simulate(p, 1, true, 0),
    b = simulate(p, 2, true, 0, a),
    c = simulate(p, 3, true, 0, b);
  assert.equal(c.hours, 14);
  assert.equal(c.v, c.workers * 60);
  assert.equal(c.stopped, true);
});
test("长局与短局完成回合独立，工资可超过当轮新价值", () => {
  for (const long of [true, false]) {
    let prev: Turn | undefined;
    for (let n = 1; n <= (long ? 24 : 12); n++) {
      const r: Turn = simulate(
        { ...initial, wage: 160, hours: 8 },
        n,
        long,
        n === 4 ? 2 : 0,
        prev,
      );
      assert.equal(r.finished, n === (long ? 24 : 12));
      assert.equal(r.W, r.c + r.v + r.m);
      if (n === 4 && long) assert.ok(r.m < 0);
      prev = r;
    }
  }
});
test("相同初始决策，长局计库存而短局不计", () => {
  for (const long of [true, false]) {
    let prev: Turn | undefined;
    for (let i = 1; i <= 5; i++) prev = simulate(initial, i, long, 0, prev);
    assert.equal(prev?.crisis, long);
  }
});
