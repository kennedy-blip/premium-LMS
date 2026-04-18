import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Saved from './pages/Saved';
import CourseDetail from './pages/CourseDetail';
import LessonPlayer from './pages/LessonPlayer';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/course/:id" element={<CourseDetail />} />
            <Route path="/lesson/:courseId/:level/:moduleId/:lessonId" element={<LessonPlayer />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/saved" element={<Saved />} />
          </Routes>
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
}
