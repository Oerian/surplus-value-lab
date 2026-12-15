import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, initial, nextPolicy } from "../src/engine/economy.ts";
test("价值恒等式和利润率公式在所有滑块档位成立", () => {
  for (let equipment = 0; equipment <= 100; equipment++)
    for (let wage = 60; wage <= 160; wage += 5)
      for (let hours = 8; hours <= 16; hours++) {
        const r = calculate({ equipment, wage, hours, reinvest: false });
        assert.equal(r.W, r.c + r.v + r.m);
        assert.ok(Math.abs(r.profit - r.rate / (1 + r.composition)) < 1e-9);
        assert.ok(r.m >= 0 && r.gap >= 0 && r.gap <= 100);
      }
});
test("课堂路径先升后降，在第 5 轮触发危机", () => {
  let streak = 0;
  const results = [30, 30, 45, 65, 85].map((equipment, i) => {
    const r = calculate(
      { ...initial, equipment, wage: i ? 100 : 120 },
      i + 1,
      streak,
    );
    streak = r.streak;
    return r;
  });
  assert.deepEqual(
    results.map((r) => r.streak),
    [0, 0, 1, 2, 3],
  );
  assert.equal(results[4].crisis, true);
  assert.ok(results[1].profit > results[0].profit);
  for (let i = 2; i < 5; i++)
    assert.ok(results[i].profit < results[i - 1].profit);
});
test("恢复需求会重置计数，12 回合可正常结算", () => {
  assert.equal(calculate(initial, 5, 2).streak, 0);
  assert.equal(calculate(initial, 12).finished, true);
  assert.equal(calculate(initial, 12).crisis, false);
});
test("再投资预算不超过半数剩余价值", () => {
  const r = calculate({ ...initial, reinvest: true });
  const next = calculate(nextPolicy(r));
  assert.ok(next.c > r.c && next.c <= r.c + r.m / 2);
});
