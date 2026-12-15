export type Policy = {
  equipment: number;
  wage: number;
  hours: number;
  reinvest: boolean;
  expand?: boolean;
};
export const initial: Policy = {
  equipment: 30,
  wage: 120,
  hours: 10,
  reinvest: false,
};
export const limit = 12,
  threshold = 30;
export function calculate(policy: Policy, round = 1, previousStreak = 0) {
  const { equipment: e, wage, hours } = policy;
  const workers = 100 - Math.round(e * 0.5);
  const c = 6000 + e * 100 + e * e * 4;
  const v = workers * wage;
  // At a common hourly value, machinery raises physical productivity only.
  const m = workers * hours * 20 - v;
  const supply = ((workers * hours) / 8) * (1 + e * 0.014);
  const demand = v / 78;
  const gap = 100 * Math.max(0, 1 - demand / supply);
  const streak = gap > threshold ? previousStreak + 1 : 0;
  const crisis = streak >= 3;
  return {
    policy,
    round,
    workers,
    c,
    v,
    m,
    W: c + v + m,
    rate: (m / v) * 100,
    composition: c / v,
    profit: (m / (c + v)) * 100,
    supply,
    demand,
    gap,
    streak,
    crisis,
    finished: crisis || round >= limit,
    risk: (hours - 8) * 11,
  };
}
export type Report = ReturnType<typeof calculate>;
export function nextPolicy(r: Report) {
  const { policy, c, m } = r;
  if (!policy.reinvest) return policy;
  const budget = c + Math.max(0, m) * 0.5;
  let equipment = policy.equipment;
  while (
    equipment < 100 &&
    calculate({ ...policy, equipment: equipment + 1 }).c <= budget
  )
    equipment++;
  return { ...policy, equipment };
}
export const trials = [
  [6, 144, 8],
  [10, 110, 10],
  [15, 130, 10],
  [20, 110, 11],
  [25, 120, 10],
].map(([equipment, wage, hours], i) =>
  calculate({ ...initial, equipment, wage, hours }, i - 4),
);
