import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { searchAllSources } from '../services/api';
import { generateCourse } from '../services/courseGenerator';
import { useApp } from '../context/AppContext';
import { GeneratedCourse, SourceType, SOURCE_CONFIG, SearchMode, SOURCE_ORDER } from '../types';
import { Clock, BookOpen, Award, TrendingUp, Zap, Calendar, Users, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '../utils/cn';

export default function Browse() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { saveGeneratedCourse, addToHistory, setLastSearch } = useApp();
  
  const query = searchParams.get('q') || '';
  const mode = (searchParams.get('mode') as SearchMode) || 'general';
  
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [course, setCourse] = useState<GeneratedCourse | null>(null);
  const [sourceStatus, setSourceStatus] = useState<Record<SourceType, { loading: boolean; count: number; time?: number }>>({} as any);
  const [selectedLevel, setSelectedLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');

  useEffect(() => {
    if (!query) {
      navigate('/');
      return;
    }
    
    setLastSearch({ query, mode });
    performSearch();
  }, [query, mode]);

  const performSearch = async () => {
    setLoading(true);
    setProgress(0);
    setCourse(null);
    
    const startTimes: Record<string, number> = {};
    const status: Record<string, any> = {};
    
    SOURCE_ORDER.forEach(source => {
      status[source] = { loading: true, count: 0 };
      startTimes[source] = Date.now();
    });
    setSourceStatus(status);
    
    let completedSources = 0;
    
    const results = await searchAllSources(query, mode, (source, sourceResults) => {
      completedSources++;
      const loadTime = (Date.now() - startTimes[source]) / 1000;
      
      setSourceStatus(prev => ({
        ...prev,
        [source]: {
          loading: false,
          count: sourceResults.length,
          time: loadTime,
        }
      }));
      
      setProgress(Math.round((completedSources / SOURCE_ORDER.length) * 100));
    });
    
    // Generate structured course
    const generated = generateCourse(query, query, mode, results);
    setCourse(generated);
    saveGeneratedCourse(generated);
    
    // Add to history
    const totalResults = Object.values(results).reduce((sum, arr) => sum + arr.length, 0);
    addToHistory({
      query,
      timestamp: Date.now(),
      mode,
      totalResults,
    });
    
    setLoading(false);
  };

  if (loading || !course) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20 mb-6">
              <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" />
              <span className="text-sm font-medium text-violet-300">Generating Your Learning Path</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              Building <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">"{query}"</span> Course
            </h1>
            <p className="text-zinc-400">Fetching from 7 sources and structuring into 3 learning paths...</p>
          </div>

          {/* Progress */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-zinc-400">Progress</span>
              <span className="text-violet-400 font-medium">{progress}%</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Source status grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 max-w-5xl mx-auto">
            {SOURCE_ORDER.map((source) => {
              const config = SOURCE_CONFIG[source];
              const status = sourceStatus[source];
              return (
                <div key={source} className={cn(
                  "p-4 rounded-2xl border transition-all",
                  status?.loading 
                    ? "bg-zinc-900/50 border-zinc-800 animate-pulse" 
                    : "bg-zinc-900 border-zinc-800"
                )}>
                  <div className="text-2xl mb-2">{config.icon}</div>
                  <div className="text-xs font-medium mb-1">{config.label}</div>
                  <div className={cn(
                    "text-[10px]",
                    status?.loading ? "text-zinc-500" : "text-emerald-400"
                  )}>
                    {status?.loading ? 'Searching...' : status?.count ? `${status.count} found` : 'No results'}
                    {status?.time && ` • ${status.time.toFixed(1)}s`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const track = course.tracks[selectedLevel];

  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <div className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-xl sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <button
                  onClick={() => navigate('/')}
                  className="text-sm text-zinc-500 hover:text-zinc-300"
                >
                  Search
                </button>
                <span className="text-zinc-700">/</span>
                <span className="text-sm text-violet-400 truncate">{course.topic}</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold truncate">
                {course.topic} Learning Path
              </h1>
              <p className="text-zinc-400 text-sm mt-1 line-clamp-1">{course.overview}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-300">
                  {Object.values(course.sourceStats).reduce((a, b) => a + b, 0)} resources
                </span>
              </div>
              <button
                onClick={() => navigate(`/course/${course.id}?level=${selectedLevel}`)}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 font-medium text-sm transition-colors flex items-center gap-2"
              >
                View Full Path
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Tracks */}
          <div className="lg:col-span-2 space-y-6">
            {/* Level selector */}
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-violet-400" />
                Choose Your Level
              </h2>
              <div className="grid md:grid-cols-3 gap-3">
                {(Object.keys(course.tracks) as Array<keyof typeof course.tracks>).map((level) => {
                  const t = course.tracks[level];
                  const isActive = selectedLevel === level;
                  return (
                    <button
                      key={level}
                      onClick={() => setSelectedLevel(level)}
                      className={cn(
                        "p-4 rounded-2xl border-2 text-left transition-all",
                        isActive
                          ? "bg-zinc-900 border-violet-500/50 shadow-lg shadow-violet-500/10"
                          : "bg-zinc-900/50 border-zinc-800 hover:border-zinc-700"
                      )}
                    >
                      <div className={cn("text-xs font-medium mb-1", t.color)}>
                        {t.title.toUpperCase()}
                      </div>
                      <div className="font-semibold mb-2">{t.difficulty}</div>
                      <div className="flex items-center gap-3 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {t.totalHours}h
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {t.totalWeeks}w
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected track details */}
            <div className={cn("rounded-3xl border p-6 md:p-8 border-zinc-800", "bg-gradient-to-br " + track.gradient.replace('from-', 'from-').replace(' to-', '/5 to-') + "/5")}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium mb-3 border border-zinc-700", track.color.replace('text-', 'bg-').replace('-400', '-500/20'), track.color)}>
                    <Award className="w-3 h-3" />
                    {track.level}
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{track.title}</h3>
                  <p className="text-zinc-400">{track.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'Total Hours', value: `${track.totalHours}h`, icon: Clock },
                  { label: 'Duration', value: `${track.totalWeeks} weeks`, icon: Calendar },
                  { label: 'Per Week', value: `${track.hoursPerWeek}h`, icon: TrendingUp },
                ].map((stat) => (
                  <div key={stat.label} className="p-3 rounded-xl bg-black/20 border border-white/5">
                    <stat.icon className={cn("w-4 h-4 mb-1.5", track.color)} />
                    <div className="text-lg font-bold">{stat.value}</div>
                    <div className="text-[11px] text-zinc-500">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Timeline */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Learning Timeline
                </h4>
                <div className="space-y-2.5">
                  {track.modules.slice(0, 5).map((mod) => (
                    <div key={mod.id} className="flex gap-3 p-3 rounded-xl bg-black/20 border border-white/5 hover:bg-black/30 transition-colors">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5", "bg-gradient-to-br", track.gradient, "text-white")}>
                        {mod.week}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{mod.title.replace(`Week ${mod.week}: `, '')}</div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-zinc-500">{mod.lessons.length} lessons</span>
                          <span className="text-xs text-zinc-500">•</span>
                          <span className="text-xs text-zinc-500">{mod.hours}h</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {track.modules.length > 5 && (
                    <div className="text-center py-2">
                      <span className="text-xs text-zinc-500">+{track.modules.length - 5} more modules</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => navigate(`/course/${course.id}?level=${selectedLevel}`)}
                className={cn(
                  "w-full mt-6 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2",
                  "bg-gradient-to-r text-white shadow-lg",
                  track.gradient
                )}
              >
                Start {track.level} Path
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: Resources */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-violet-400" />
              Curated Resources
            </h2>
            
            {SOURCE_ORDER.map(source => {
              const count = course.sourceStats[source] || 0;
              if (count === 0) return null;
              const config = SOURCE_CONFIG[source];
              const resources = course.allResources.filter(r => r.source === source).slice(0, 3);
              
              return (
                <div key={source} className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{config.icon}</span>
                      <span className="font-medium text-sm">{config.label}</span>
                    </div>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full", config.bgColor, config.color)}>
                      {count}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {resources.map(res => (
                      <a
                        key={res.id}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group"
                      >
                        <div className="text-xs font-medium group-hover:text-violet-400 line-clamp-1 transition-colors">
                          {res.title}
                        </div>
                        <div className="text-[11px] text-zinc-500 line-clamp-1">
                          {res.authors || res.description.substring(0, 60)}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="p-4 rounded-2xl bg-violet-500/5 border border-violet-500/20">
              <div className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-medium text-violet-300 mb-1">AI-Curated Path</div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    We analyzed {Object.values(course.sourceStats).reduce((a, b) => a + b, 0)} resources from 7 sources to build your personalized {course.topic} curriculum.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}