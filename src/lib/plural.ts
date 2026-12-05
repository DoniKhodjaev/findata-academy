/** Русские склонения: plural(5, ['урок', 'урока', 'уроков']) → «5 уроков». */
export function plural(n: number, forms: [string, string, string]): string {
  const a = Math.abs(Math.round(n)) % 100;
  const b = a % 10;
  const w = a > 10 && a < 20 ? forms[2] : b > 1 && b < 5 ? forms[1] : b === 1 ? forms[0] : forms[2];
  return `${Math.round(n)} ${w}`;
}
