import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QUIZZES } from '../data/quizzes';
import { useStore, setState, today } from '../lib/store';
import { Button, Card, Page, Progress } from '../components/ui';
import { Mascot } from '../components/Mascot';
import { celebrate } from '../lib/confetti';

export function QuizList() {
  const scores = useStore((s) => s.quiz);
  return (
    <Page title="Тесты" subtitle="Короткие тесты по каждому модулю с объяснениями. Цель — 80%+ перед переходом к следующему месяцу.">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {QUIZZES.map((q) => {
          const sc = scores[q.id];
          const p = sc ? Math.round((sc.best / sc.total) * 100) : 0;
          return (
            <Link key={q.id} to={`/quiz/${q.id}`}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="text-3xl">{q.icon}</div>
                <h2 className="mt-2 text-lg font-extrabold">{q.title}</h2>
                <p className="text-sm text-slate-500">{q.questions.length} вопросов</p>
                <div className="mt-3 flex items-center gap-2">
                  <Progress value={p} color={p >= 80 ? 'bg-mint' : 'bg-amber-400'} />
                  <span className="text-xs font-bold tabular-nums">{sc ? `${p}%` : '—'}</span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </Page>
  );
}

export function QuizPage() {
  const { id } = useParams();
  const quiz = QUIZZES.find((q) => q.id === id);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  if (!quiz) return <Page title="Тест не найден"><Link to="/quiz">← к тестам</Link></Page>;
  const q = quiz.questions[i];

  function next() {
    const s = score + (picked === q.answer ? 1 : 0);
    if (i + 1 < quiz!.questions.length) {
      setScore(s);
      setI(i + 1);
      setPicked(null);
    } else {
      setScore(s);
      setFinished(true);
      if (s / quiz!.questions.length >= 0.8) celebrate();
      setState((st) => {
        const prev = st.quiz[quiz!.id];
        const best = Math.max(prev?.best ?? 0, s);
        return { ...st, quiz: { ...st.quiz, [quiz!.id]: { best, total: quiz!.questions.length, date: today() } } };
      });
    }
  }

  if (finished) {
    const p = Math.round((score / quiz.questions.length) * 100);
    return (
      <Page title={`${quiz.icon} ${quiz.title}`}>
        <Card className="mx-auto max-w-xl p-8 text-center">
          <Mascot pose={p >= 80 ? 'celebrate' : p >= 50 ? 'cheer' : 'oops'} size={140} className="mx-auto" />
          <div className="mt-3 text-3xl font-extrabold">{score} / {quiz.questions.length}</div>
          <p className="mt-2 text-slate-600">{p >= 80 ? 'Отлично — модуль освоен!' : 'Повтори уроки модуля и попробуй ещё раз.'}</p>
          <div className="mt-5 flex justify-center gap-2">
            <Button onClick={() => { setI(0); setPicked(null); setScore(0); setFinished(false); }}>Пройти ещё раз</Button>
            <Link to="/quiz" className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-bold">Все тесты</Link>
          </div>
        </Card>
      </Page>
    );
  }

  return (
    <Page title={`${quiz.icon} ${quiz.title}`} subtitle={`Вопрос ${i + 1} из ${quiz.questions.length}`}>
      <Card className="mx-auto max-w-2xl">
        <Progress value={(i / quiz.questions.length) * 100} />
        <h2 className="mt-5 text-lg font-extrabold leading-snug">{q.q}</h2>
        <div className="mt-4 space-y-2">
          {q.options.map((o, k) => {
            const state = picked === null ? '' : k === q.answer ? 'border-emerald-500 bg-emerald-50' : k === picked ? 'border-rose-400 bg-rose-50' : 'opacity-60';
            return (
              <button key={k} disabled={picked !== null} onClick={() => setPicked(k)} className={`block w-full rounded-xl border border-line px-4 py-3 text-left text-[15px] font-medium transition hover:border-slate-400 ${state}`}>
                {o}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className="mt-4 rounded-xl bg-slate-50 p-4 text-[15px]">
            <div className="font-bold">{picked === q.answer ? '✅ Верно' : '❌ Неверно'}</div>
            <p className="mt-1 text-slate-700">{q.why}</p>
            <Button className="mt-3" onClick={next}>{i + 1 < quiz.questions.length ? 'Дальше →' : 'Завершить'}</Button>
          </div>
        )}
      </Card>
    </Page>
  );
}
