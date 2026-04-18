import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { enrolledCourses, generatedCourses } = useApp();

  const enrolledWithData = enrolledCourses.map(enrollment => {
    const course = generatedCourses.find(c => c.id === enrollment.courseId);
    const track = course?.tracks[enrollment.level];
    return { enrollment, course, track };
  }).filter(item => item.course && item.track);

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Learning</h1>
          <p className="text-zinc-400">Continue where you left off</p>
        </div>

        {enrolledWithData.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl bg-zinc-900/50 border border-zinc-800">
            <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No courses yet</h3>
            <p className="text-zinc-500 mb-6">Search for a topic to generate your first learning path</p>
            <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 font-medium transition-colors">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrolledWithData.map(({ enrollment, course, track }) => (
              <Link
                key={`${enrollment.courseId}-${enrollment.level}`}
                to={`/course/${enrollment.courseId}?level=${enrollment.level}`}
                className="group p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`px-2.5 py-1 rounded-lg text-xs font-medium ${track?.color} bg-zinc-800`}>
                    {enrollment.level}
                  </div>
                  <div className="text-xs text-zinc-500">
                    {enrollment.totalProgress}%
                  </div>
                </div>
                
                <h3 className="font-semibold mb-1 group-hover:text-violet-400 transition-colors">
                  {course?.topic}
                </h3>
                <p className="text-sm text-zinc-500 mb-4 line-clamp-2">{track?.description}</p>
                
                <div className="space-y-2">
                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-violet-600 transition-all"
                      style={{ width: `${enrollment.totalProgress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {track?.totalHours}h
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {enrollment.completedLessons.length} lessons
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {generatedCourses.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold mb-4">Recently Generated</h2>
            <div className="grid md:grid-cols-3 gap-3">
              {generatedCourses.slice(0, 6).map(course => (
                <Link
                  key={course.id}
                  to={`/browse?q=${encodeURIComponent(course.searchQuery)}&mode=${course.mode}`}
                  className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-colors"
                >
                  <div className="font-medium text-sm mb-1">{course.topic}</div>
                  <div className="text-xs text-zinc-500">
                    {Object.values(course.sourceStats).reduce((a, b) => a + b, 0)} resources
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}