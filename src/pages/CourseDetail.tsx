import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Clock, Calendar, BookOpen, Award, CheckCircle2, Play, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

export default function CourseDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const level = (searchParams.get('level') as 'beginner' | 'intermediate' | 'advanced') || 'beginner';
  
  const { generatedCourses, enrollInCourse, isEnrolled, updateProgress } = useApp();
  const course = generatedCourses.find(c => c.id === id);
  
  if (!course) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Course not found</h2>
          <Link to="/" className="text-violet-400 hover:underline">Go home</Link>
        </div>
      </div>
    );
  }
  
  const track = course.tracks[level];
  const enrolled = isEnrolled(course.id, level);

  const handleEnroll = () => {
    enrollInCourse(course.id, course.topic, level);
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{course.topic}</h1>
              <p className="text-sm text-zinc-400 mt-0.5">{track.title} • {track.totalHours} hours • {track.totalWeeks} weeks</p>
            </div>
            {!enrolled ? (
              <button
                onClick={handleEnroll}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 font-medium text-sm transition-colors"
              >
                Enroll Now
              </button>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-medium text-emerald-300">Enrolled</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Level tabs */}
            <div className="flex gap-2 p-1 bg-zinc-900 rounded-2xl border border-zinc-800 w-fit">
              {(Object.keys(course.tracks) as Array<keyof typeof course.tracks>).map(l => (
                <Link
                  key={l}
                  to={`/course/${course.id}?level=${l}`}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all",
                    level === l ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {l}
                </Link>
              ))}
            </div>

            {/* Overview */}
            <div className={cn("p-6 rounded-3xl border", "bg-gradient-to-br", track.gradient.replace('from-', 'from-').replace(' to-', '/10 to-') + "/10", "border-zinc-800")}>
              <h2 className="text-xl font-bold mb-3">{track.title}</h2>
              <p className="text-zinc-300 mb-4">{track.description}</p>
              
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Clock, label: 'Hours', value: track.totalHours },
                  { icon: Calendar, label: 'Weeks', value: track.totalWeeks },
                  { icon: BookOpen, label: 'Modules', value: track.modules.length },
                ].map(item => (
                  <div key={item.label} className="p-3 rounded-xl bg-black/30 border border-white/5">
                    <item.icon className={cn("w-4 h-4 mb-1", track.color)} />
                    <div className="text-xl font-bold">{item.value}</div>
                    <div className="text-xs text-zinc-500">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modules */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Curriculum</h3>
              <div className="space-y-3">
                {track.modules.map((mod, idx) => (
                  <div key={mod.id} className="group">
                    <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all">
                      <div className="flex items-start gap-4">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0", "bg-gradient-to-br", track.gradient, "text-white")}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h4 className="font-semibold">{mod.title}</h4>
                            <span className="text-xs text-zinc-500 whitespace-nowrap">{mod.hours}h</span>
                          </div>
                          <p className="text-sm text-zinc-500 mb-3">{mod.description}</p>
                          
                          <div className="space-y-1.5">
                            {mod.lessons.slice(0, 3).map(lesson => (
                              <Link
                                key={lesson.id}
                                to={`/lesson/${course.id}/${level}/${mod.id}/${lesson.id}`}
                                onClick={() => enrolled && updateProgress(course.id, level, lesson.id)}
                                className="flex items-center gap-2.5 p-2.5 -mx-2.5 rounded-xl hover:bg-zinc-800/50 group/lesson transition-colors"
                              >
                                <div className="w-7 h-7 rounded-lg bg-zinc-800 group-hover/lesson:bg-zinc-700 flex items-center justify-center transition-colors">
                                  <Play className="w-3 h-3 text-zinc-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm truncate group-hover/lesson:text-violet-400 transition-colors">{lesson.title}</div>
                                </div>
                                <div className="text-xs text-zinc-600">{lesson.duration}m</div>
                                <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-hover/lesson:text-zinc-400" />
                              </Link>
                            ))}
                            {mod.lessons.length > 3 && (
                              <div className="text-xs text-zinc-600 pl-9">+{mod.lessons.length - 3} more lessons</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 sticky top-28">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                What You'll Learn
              </h3>
              <ul className="space-y-2.5">
                {track.outcomes.map((outcome, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-zinc-300">{outcome}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-6 border-t border-zinc-800">
                <h4 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2.5">Prerequisites</h4>
                <ul className="space-y-1.5">
                  {track.prerequisites.map((pre, i) => (
                    <li key={i} className="text-xs text-zinc-500 flex items-start gap-1.5">
                      <span className="text-zinc-700">•</span>
                      {pre}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}