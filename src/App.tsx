import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
// Все страницы, кроме дашборда, грузятся по требованию — первый экран открывается быстрее
const RoadmapList = lazy(() => import('./pages/Roadmap').then((m) => ({ default: m.RoadmapList })));
const WeekPage = lazy(() => import('./pages/Roadmap').then((m) => ({ default: m.WeekPage })));
const LearnList = lazy(() => import('./pages/Learn').then((m) => ({ default: m.LearnList })));
const LessonPage = lazy(() => import('./pages/Learn').then((m) => ({ default: m.LessonPage })));
const Reference = lazy(() => import('./pages/Reference'));
const QuizList = lazy(() => import('./pages/Quiz').then((m) => ({ default: m.QuizList })));
const QuizPage = lazy(() => import('./pages/Quiz').then((m) => ({ default: m.QuizPage })));
const Certs = lazy(() => import('./pages/Career').then((m) => ({ default: m.Certs })));
const Portfolio = lazy(() => import('./pages/Career').then((m) => ({ default: m.Portfolio })));
const Brand = lazy(() => import('./pages/Career').then((m) => ({ default: m.Brand })));
const Jobs = lazy(() => import('./pages/Career').then((m) => ({ default: m.Jobs })));
const Journal = lazy(() => import('./pages/Journal'));
const Settings = lazy(() => import('./pages/Settings'));
const PracticeList = lazy(() => import('./pages/Practice').then((m) => ({ default: m.PracticeList })));
const LabPage = lazy(() => import('./pages/Practice').then((m) => ({ default: m.LabPage })));
const Present = lazy(() => import('./pages/Present'));
const ProjectsList = lazy(() => import('./pages/Projects').then((m) => ({ default: m.ProjectsList })));
const ProjectPage = lazy(() => import('./pages/Projects').then((m) => ({ default: m.ProjectPage })));
const CoursesList = lazy(() => import('./pages/Courses').then((m) => ({ default: m.CoursesList })));
const CoursePage = lazy(() => import('./pages/Courses').then((m) => ({ default: m.CoursePage })));
const Certificate = lazy(() => import('./pages/Courses').then((m) => ({ default: m.Certificate })));
const AchievementsPage = lazy(() => import('./components/Gamification'));
const Resume = lazy(() => import('./pages/Resume'));
const Interview = lazy(() => import('./pages/Interview'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));

// Тяжёлые песочницы грузятся только при открытии
const SqlLab = lazy(() => import('./pages/SqlLab'));
const PyLab = lazy(() => import('./pages/PyLab'));
const ExcelLab = lazy(() => import('./pages/ExcelLab'));

function Shell() {
  const loc = useLocation();
  // Публичная страница для рекрутеров — без меню платформы
  if (loc.pathname.startsWith('/u/')) {
    return (
      <Suspense fallback={<div className="p-10 text-slate-500">Загрузка…</div>}>
        <Routes>
          <Route path="/u/:slug" element={<PublicProfile />} />
        </Routes>
      </Suspense>
    );
  }
  return (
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
            <Route path="/courses" element={<CoursesList />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/courses/:id" element={<CoursePage />} />
            <Route path="/courses/:id/certificate" element={<Certificate />} />
            <Route path="/projects" element={<ProjectsList />} />
            <Route path="/projects/:id" element={<ProjectPage />} />
            <Route path="/interview" element={<Interview />} />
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
  );
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
