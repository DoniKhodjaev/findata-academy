import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, setState, today } from '../lib/store';
import { celebrate } from '../lib/confetti';
import { Mascot, type Pose } from './Mascot';
import { Button } from './ui';

/** Знакомство с Бари при первом запуске: цель, дата старта, трек, имя. */
export function Onboarding() {
  const onboarded = useStore((s) => s.onboarded);
  const startDate = useStore((s) => s.startDate);
  const track = useStore((s) => s.track);
  const name = useStore((s) => s.profile?.name ?? '');
  const [step, setStep] = useState(0);
  if (onboarded) return null;

  const finish = () => {
    setState((s) => ({ ...s, onboarded: true }));
    celebrate();
  };
  const poses: Pose[] = ['hello', 'teach', 'cheer'];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
      <div className="animate-pop w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl md:p-8" role="dialog" aria-label="Знакомство">
        <div className="flex items-center gap-4">
          <Mascot pose={poses[step]} size={96} className="shrink-0 animate-float" />
          <div className="flex gap-1.5">{[0, 1, 2].map((k) => <span key={k} className={`h-2 rounded-full transition-all ${k === step ? 'w-8 bg-mint' : 'w-2 bg-slate-200'}`} />)}</div>
        </div>

        {step === 0 && (
          <div className="page-enter">
            <h2 className="mt-4 text-2xl font-extrabold">Привет! Я Бари 🐆</h2>
            <p className="mt-2 text-[15px] text-slate-700">Снежный барс и твой напарник на пути в финансовую аналитику. За 20 недель мы пройдём Excel, финансы, SQL, Power BI, Python и статистику — на реальных файлах и задачах с проверкой, соберём портфолио и подготовимся к собеседованиям в Uzum и других компаниях.</p>
            <ul className="mt-3 space-y-1 text-sm text-slate-600">
              <li>📅 Каждый день я собираю план на сегодня</li>
              <li>📂 Практикумы и большие проекты — на настоящих данных</li>
              <li>⭐ За прогресс ты получаешь опыт, уровни и достижения</li>
            </ul>
            <div className="mt-6 flex justify-between">
              <button onClick={finish} className="text-sm font-semibold text-slate-500 hover:text-slate-700">Пропустить</button>
              <Button onClick={() => setStep(1)}>Дальше →</Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="page-enter">
            <h2 className="mt-4 text-2xl font-extrabold">Когда стартуем?</h2>
            <p className="mt-1 text-sm text-slate-600">От даты старта зависит, какая неделя сейчас и что будет в плане на сегодня.</p>
            <label className="mt-4 block text-sm font-semibold">Дата старта</label>
            <input type="date" value={startDate} onChange={(e) => setState((s) => ({ ...s, startDate: e.target.value || today() }))} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            <label className="mt-4 block text-sm font-semibold">Темп</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(['standard', 'intensive'] as const).map((t) => (
                <button key={t} onClick={() => setState((s) => ({ ...s, track: t }))} className={`rounded-xl border p-3 text-left transition ${track === t ? 'border-mint bg-emerald-50' : 'border-line hover:bg-slate-50'}`}>
                  <div className="font-bold">{t === 'standard' ? 'Стандарт' : 'Интенсив'}</div>
                  <div className="text-xs text-slate-500">{t === 'standard' ? '20 недель · 20–25 ч в неделю' : '16 недель · 35–40 ч в неделю'}</div>
                </button>
              ))}
            </div>
            <div className="mt-6 flex justify-between">
              <button onClick={() => setStep(0)} className="text-sm font-semibold text-slate-500">← Назад</button>
              <Button onClick={() => setStep(2)}>Дальше →</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="page-enter">
            <h2 className="mt-4 text-2xl font-extrabold">Как тебя зовут?</h2>
            <p className="mt-1 text-sm text-slate-600">Имя появится в сертификатах курсов и на странице «Мой путь» для рекрутеров.</p>
            <input value={name} onChange={(e) => setState((s) => ({ ...s, profile: { ...s.profile, name: e.target.value } }))} placeholder="Имя Фамилия" className="mt-4 w-full rounded-xl border border-line px-3 py-2 text-[15px]" />
            <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm">
              💡 Чтобы прогресс сохранялся на всех устройствах, войди по email в <Link to="/settings" onClick={finish} className="font-semibold text-emerald-700 underline">Настройках</Link>. Там же — установка приложения на телефон и напоминания в Telegram.
            </div>
            <div className="mt-6 flex justify-between">
              <button onClick={() => setStep(1)} className="text-sm font-semibold text-slate-500">← Назад</button>
              <Button onClick={finish}>Поехали! 🚀</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
