import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, ExternalLink, Clock, CheckCircle2 } from 'lucide-react';
import { isLessonComplete } from '../utils/storage';

export default function LessonPlayer() {
  const { courseId, level, moduleId, lessonId } = useParams();
  const { generatedCourses, updateProgress } = useApp();
  
  const course = generatedCourses.find(c => c.id === courseId);
  const track = course?.tracks[level as 'beginner' | 'intermediate' | 'advanced'];
  const module = track?.modules.find(m => m.id === moduleId);
  const lesson = module?.lessons.find(l => l.id === lessonId);
  
  if (!course || !track || !module || !lesson) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Lesson not found</h2>
          <Link to="/" className="text-violet-400 hover:underline">Go home</Link>
        </div>
      </div>
    );
  }
  
  const completed = isLessonComplete(courseId!, lessonId!);
  
  const handleComplete = () => {
    updateProgress(courseId!, level as any, lessonId!);
  };

  const getEmbedUrl = () => {
    if (lesson.source === 'youtube' && lesson.resource.meta?.videoId) {
      return `https://www.youtube.com/embed/${lesson.resource.meta.videoId}`;
    }
    return null;
  };

  const embedUrl = getEmbedUrl();

  return (
    <div className="min-h-screen pt-20">
      <div className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            to={`/course/${courseId}?level=${level}`}
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to course
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-500 hidden sm:block">
              {module.title.replace(`Week ${module.week}: `, '')}
            </span>
            {!completed ? (
              <button
                onClick={handleComplete}
                className="px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark Complete
              </button>
            ) : (
              <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                Completed
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-xs font-medium capitalize">{lesson.type}</span>
                <span className="text-xs text-zinc-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {lesson.duration} min
                </span>
                <span className="text-xs text-zinc-600">•</span>
                <span className="text-xs text-zinc-500">{lesson.source}</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{lesson.title}</h1>
              <p className="text-zinc-400">{lesson.description}</p>
            </div>

            {/* Content */}
            <div className="rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800">
              {embedUrl ? (
                <div className="aspect-video bg-black">
                  <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allowFullScreen
                    title={lesson.title}
                  />
                </div>
              ) : lesson.resource.image ? (
                <div className="aspect-video bg-zinc-950 flex items-center justify-center p-8">
                  <img src={lesson.resource.image} alt="" className="max-w-full max-h-full object-contain rounded-xl" />
                </div>
              ) : (
                <div className="aspect-video bg-zinc-950 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="text-5xl mb-4">
                      {lesson.source === 'wikipedia' ? '📖' : lesson.source === 'github' ? '💻' : lesson.source === 'papers' ? '📄' : '📚'}
                    </div>
                    <p className="text-zinc-500 mb-4">Open in new tab to view content</p>
                  </div>
                </div>
              )}
              
              <div className="p-6 border-t border-zinc-800">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold mb-1">{lesson.resource.title}</h3>
                    <p className="text-sm text-zinc-500 line-clamp-2">{lesson.resource.description}</p>
                    {lesson.resource.authors && (
                      <p className="text-xs text-zinc-600 mt-2">by {lesson.resource.authors}</p>
                    )}
                  </div>
                  <a
                    href={lesson.resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-medium transition-colors flex items-center gap-1.5"
                  >
                    Open
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Objectives */}
            <div className="mt-6 p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold mb-3 text-sm">Learning Objectives</h3>
              <ul className="space-y-2">
                {lesson.objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 shrink-0" />
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar: Lesson list */}
          <div>
            <div className="sticky top-28 p-5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <h3 className="font-semibold mb-3 text-sm">{module.title}</h3>
              <div className="space-y-1">
                {module.lessons.map((l) => {
                  const isActive = l.id === lessonId;
                  const isDone = isLessonComplete(courseId!, l.id);
                  return (
                    <Link
                      key={l.id}
                      to={`/lesson/${courseId}/${level}/${moduleId}/${l.id}`}
                      className={`flex items-center gap-2.5 p-2.5 -mx-2.5 rounded-xl transition-all ${
                        isActive ? 'bg-violet-500/10 text-violet-300' : 'hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                        isDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800'
                      }`}>
                        {isDone ? <CheckCircle2 className="w-3 h-3 fill-current" /> : <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs truncate">{l.title}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}