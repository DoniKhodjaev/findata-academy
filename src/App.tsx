import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import { RoadmapList, WeekPage } from './pages/Roadmap';
import { LearnList, LessonPage } from './pages/Learn';

import Reference from './pages/Reference';
import { QuizList, QuizPage } from './pages/Quiz';
import { Certs, Portfolio, Brand, Jobs } from './pages/Career';
import Journal from './pages/Journal';
import Settings from './pages/Settings';
import { PracticeList, LabPage } from './pages/Practice';
import Present from './pages/Present';

// Тяжёлые песочницы грузятся только при открытии
const SqlLab = lazy(() => import('./pages/SqlLab'));
const PyLab = lazy(() => import('./pages/PyLab'));
const ExcelLab = lazy(() => import('./pages/ExcelLab'));

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Suspense fallback={<div className="p-10 text-slate-500">Загрузка…</div>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/roadmap" element={<RoadmapList />} />
            <Route path="/roadmap/:n" element={<WeekPage />} />
            <Route path="/learn" element={<LearnList />} />
            <Route path="/learn/:id" element={<LessonPage />} />
            <Route path="/sql" element={<SqlLab />} />
            <Route path="/excel" element={<ExcelLab />} />
            <Route path="/python" element={<PyLab />} />
            <Route path="/reference" element={<Reference />} />
            <Route path="/practice" element={<PracticeList />} />
            <Route path="/practice/:id" element={<LabPage />} />
            <Route path="/present" element={<Present />} />
            <Route path="/quiz" element={<QuizList />} />
            <Route path="/quiz/:id" element={<QuizPage />} />
            <Route path="/certs" element={<Certs />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/brand" element={<Brand />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </Suspense>
      </Layout>
    </HashRouter>
  );
}
