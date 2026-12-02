// Прогоняет эталонные решения (подсказки) Python-задач через локальный Python.
import { execFileSync } from 'node:child_process';
const { PY_SETUP, PY_TASKS } = await import('../src/data/pyTasks.ts');
const solutions = {
  py1: 'result = [a for a in amounts if a >= 1_000_000]',
  py2: "def bucket(dpd):\n    if dpd == 0: return '0'\n    if dpd <= 30: return '1-30'\n    if dpd <= 90: return '31-90'\n    return '90+'\nresult = [bucket(d) for d in [0, 15, 30, 31, 90, 91]]",
  py3: 'def annuity(principal, annual_rate, months):\n    r = annual_rate / 12\n    return principal / months if r == 0 else principal * r / (1 - (1 + r) ** -months)\nresult = annuity(12_000_000, 0.24, 12)',
  py4: "result = (orders['status'] == 'delivered').sum()",
  py5: "result = orders[orders.status == 'delivered'].groupby('city')['amount'].sum()",
  py6: "result = orders[orders.status == 'delivered'].groupby('category')['amount'].mean().round()",
  py7: "result = orders.assign(c=orders.status.eq('cancelled')).groupby('city')['c'].mean().mul(100).round(1)",
  py8: "d = orders[orders.status == 'delivered']\nresult = d.groupby(d.order_date.dt.to_period('M'))['amount'].sum().tolist()",
  py9: "d = orders[orders.status == 'delivered']\nresult = d.groupby(d.order_date.dt.to_period('M'))['amount'].sum().pct_change().mul(100).round(1).dropna().tolist()",
  py10: "result = orders[orders.status == 'delivered'].groupby('customer_id')['amount'].sum().nlargest(3).index.tolist()",
  py11: "s = orders[orders.status == 'delivered'].groupby('customer_id').size()\nresult = round((s >= 2).mean() * 100, 1)",
  py12: "import math\np=(400+460)/20000; se=math.sqrt(p*(1-p)*(1/10000+1/10000)); z=(0.046-0.04)/se\nresult = 2*(1-0.5*(1+math.erf(abs(z)/math.sqrt(2))))",
  py13: "x = orders.loc[orders.status == 'delivered', 'amount'].to_numpy()\nrng = np.random.default_rng(0)\nmeans = [rng.choice(x, size=len(x), replace=True).mean() for _ in range(2000)]\nresult = tuple(np.percentile(means, [2.5, 97.5]))",
  py14: 'flows = [-1_000_000_000, 300_000_000, 450_000_000, 500_000_000, 400_000_000]\nresult = sum(cf / 1.18 ** t for t, cf in enumerate(flows))',
};
let bad = 0;
for (const t of PY_TASKS) {
  const code = PY_SETUP + '\n' + solutions[t.id] + '\n' + t.check + '\nprint("OK")';
  try {
    const out = execFileSync('python', ['-c', code], { encoding: 'utf8' }).trim();
    console.log(t.id, out);
  } catch (e) { bad++; console.log('FAIL', t.id, String(e.stderr).split('\n').slice(-3).join(' ')); }
}
console.log('bad', bad);
