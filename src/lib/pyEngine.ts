import type { PyodideAPI } from 'pyodide';
import { PY_SETUP } from '../data/pyTasks';

let pyPromise: Promise<PyodideAPI> | null = null;
let out: string[] = [];

/** Python (Pyodide, WASM) загружается с CDN при первом заходе в песочницу (~10–20 МБ, кешируется браузером). */
export function getPy(): Promise<PyodideAPI> {
  if (!pyPromise) {
    pyPromise = (async () => {
      const { loadPyodide, version } = await import('pyodide');
      const py = await loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/` });
      await py.loadPackage(['numpy', 'pandas']);
      py.setStdout({ batched: (s: string) => out.push(s) });
      py.setStderr({ batched: (s: string) => out.push(s) });
      return py;
    })();
    pyPromise.catch(() => (pyPromise = null));
  }
  return pyPromise;
}

export interface PyRun {
  ok: boolean;
  output: string;
  result?: string;
  error?: string;
  checkError?: string;
}

function cleanError(e: unknown) {
  const msg = String((e as Error)?.message ?? e);
  const lines = msg.trim().split('\n');
  // Убираем внутренние кадры Pyodide, оставляем суть
  const idx = lines.findIndex((l) => l.includes('File "<exec>"'));
  return (idx >= 0 ? lines.slice(idx) : lines.slice(-4)).join('\n');
}

export async function runPython(code: string, check?: string): Promise<PyRun> {
  const py = await getPy();
  out = [];
  const ns = py.globals.get('dict')();
  try {
    await py.runPythonAsync(PY_SETUP, { globals: ns });
    await py.runPythonAsync(code, { globals: ns });
  } catch (e) {
    ns.destroy();
    return { ok: false, output: out.join('\n'), error: cleanError(e) };
  }
  let result: string | undefined;
  if (ns.has('result')) {
    try {
      result = py.runPython('repr(result)', { globals: ns }) as string;
    } catch {
      result = undefined;
    }
  }
  let checkError: string | undefined;
  if (check) {
    try {
      if (!ns.has('result')) throw new Error('AssertionError: переменная result не определена');
      await py.runPythonAsync(check, { globals: ns });
    } catch (e) {
      const m = cleanError(e).split('\n').filter(Boolean);
      checkError = m[m.length - 1].replace(/^AssertionError:?\s*/, '') || 'ответ не совпадает с ожидаемым';
    }
  }
  ns.destroy();
  return { ok: !checkError, output: out.join('\n'), result, checkError };
}
