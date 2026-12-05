import { Link, useParams } from 'react-router-dom';
import { LESSONS, MODULES, lessonById, moduleById } from '../data/modules';
import { useStore, toggleDone } from '../lib/store';
import { Card, Page, Progress, Md, Button } from '../components/ui';
import { Mascot } from '../components/Mascot';

export function LearnList() {
  const done = useStore((s) => s.done);
  return (
    <Page actions={<Mascot pose="teach" size={88} className="hidden md:block" />} title="Уроки" subtitle="Теория по каждому навыку: коротко, с примерами из маркетплейса и финтеха. Уроки лежат в папке src/data/lessons — их легко дополнять.">
      <div className="grid gap-5 md:grid-cols-2">
        {MODULES.map((m) => {
          const ls = LESSONS.filter((l) => l.module === m.id);
          const d = ls.filter((l) => done[`lesson:${l.id}`]).length;
          return (
            <Card key={m.id}>
              <div className="flex items-start gap-3">
                <div className="text-3xl">{m.icon}</div>
                <div className="flex-1">
                  <h2 className="text-lg font-extrabold">{m.title}</h2>
                  <p className="text-sm text-slate-600">{m.desc}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Progress value={ls.length ? (d / ls.length) * 100 : 0} />
                    <span className="shrink-0 text-xs font-bold tabular-nums text-slate-500">{d}/{ls.length}</span>
                  </div>
                </div>
              </div>
              <ul className="mt-3 space-y-0.5">
                {ls.map((l) => (
                  <li key={l.id}>
                    <Link to={`/learn/${l.id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] hover:bg-emerald-50">
                      <span>{done[`lesson:${l.id}`] ? '✅' : '○'}</span>
                      <span className="font-semibold">{l.title}</span>
                      <span className="ml-auto shrink-0 text-xs text-slate-400">{l.minutes} мин</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </Page>
  );
}

export function LessonPage() {
  const { id = '' } = useParams();
  const l = lessonById(id);
  const done = useStore((s) => !!s.done[`lesson:${id}`]);
  if (!l) return <Page title="Урок не найден"><Link to="/learn">← к урокам</Link></Page>;
  const m = moduleById(l.module);
  const siblings = LESSONS.filter((x) => x.module === l.module);
  const i = siblings.findIndex((x) => x.id === id);
  const next = siblings[i + 1];
  const prev = siblings[i - 1];
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <Link to="/learn" className="text-sm font-semibold text-emerald-700 hover:underline">← {m?.icon} {m?.title}</Link>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">{l.title}</h1>
      <div className="mt-1 text-sm text-slate-500">⏱ {l.minutes} мин · урок {i + 1} из {siblings.length}</div>
      <Card className="mt-6 md:p-8">
        <Md>{l.body}</Md>
      </Card>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Button variant={done ? 'ghost' : 'primary'} onClick={() => toggleDone(`lesson:${id}`)}>
          {done ? '✓ Урок пройден (отменить)' : 'Отметить урок пройденным'}
        </Button>
        <div className="flex gap-2">
          {prev && <Link to={`/learn/${prev.id}`} className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50">← {prev.title}</Link>}
          {next && <Link to={`/learn/${next.id}`} className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50">{next.title} →</Link>}
        </div>
      </div>
    </div>
  );
}
