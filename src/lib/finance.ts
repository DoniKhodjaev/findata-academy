/** Финансовые расчёты для калькуляторов (совпадают с Excel). */

export function pmt(rate: number, n: number, pv: number) {
  if (rate === 0) return pv / n;
  return (pv * rate) / (1 - Math.pow(1 + rate, -n));
}

export interface Row { k: number; payment: number; interest: number; principal: number; balance: number }

export function annuitySchedule(P: number, annual: number, n: number): Row[] {
  const r = annual / 12;
  const p = pmt(r, n, P);
  let bal = P;
  const rows: Row[] = [];
  for (let k = 1; k <= n; k++) {
    const interest = bal * r;
    const principal = p - interest;
    bal = Math.max(0, bal - principal);
    rows.push({ k, payment: p, interest, principal, balance: bal });
  }
  return rows;
}

export function diffSchedule(P: number, annual: number, n: number): Row[] {
  const r = annual / 12;
  const body = P / n;
  let bal = P;
  const rows: Row[] = [];
  for (let k = 1; k <= n; k++) {
    const interest = bal * r;
    bal = Math.max(0, bal - body);
    rows.push({ k, payment: body + interest, interest, principal: body, balance: bal });
  }
  return rows;
}

export function npv(rate: number, flows: number[]) {
  return flows.reduce((a, cf, t) => a + cf / Math.pow(1 + rate, t), 0);
}

export function irr(flows: number[]): number | null {
  let lo = -0.99, hi = 10;
  const f = (r: number) => npv(r, flows);
  if (f(lo) * f(hi) > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}

/** Месячная ставка, при которой n платежей pay дают текущую стоимость pv. */
export function rate(n: number, pay: number, pv: number): number {
  let lo = 0, hi = 1;
  const f = (r: number) => (r === 0 ? pay * n : (pay * (1 - Math.pow(1 + r, -n))) / r) - pv;
  if (f(0) <= 0) return 0;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Нормальная функция распределения. */
export function normCdf(x: number) {
  // Абрамовиц–Стиган 7.1.26
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

export function normInv(p: number) {
  // Бисекция по normCdf — достаточно для калькулятора
  let lo = -10, hi = 10;
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2;
    if (normCdf(m) < p) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}
