export type SourceType = 'wikipedia' | 'googlebooks' | 'openlibrary' | 'papers' | 'github' | 'podcasts' | 'youtube';

export type SearchMode = 'general' | 'exam' | 'books' | 'papers' | 'code';

export type SourceFilter = 'all' | SourceType;

export type LessonType = 'video' | 'reading' | 'practice' | 'book' | 'paper' | 'interactive';

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export interface SearchResult {
  id: string;
  source: SourceType;
  title: string;
  description: string;
  url: string;
  image?: string;
  authors?: string;
  year?: string | number;
  meta?: Record<string, unknown>;
}

export interface SourceSearchState {
  source: SourceType;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  results: SearchResult[];
  loading: boolean;
  error: string | null;
  loadTime?: number;
}

export interface SavedItem extends SearchResult {
  savedAt: number;
  query: string;
}

export interface SearchHistoryEntry {
  query: string;
  timestamp: number;
  mode: SearchMode;
  totalResults: number;
}

// NEW: Structured Learning Path
export interface GeneratedCourse {
  id: string;
  topic: string;
  searchQuery: string;
  mode: SearchMode;
  generatedAt: number;
  
  overview: string;
  description: string;
  thumbnail: string;
  
  tracks: {
    beginner: CourseTrack;
    intermediate: CourseTrack;
    advanced: CourseTrack;
  };
  
  allResources: SearchResult[];
  sourceStats: Record<SourceType, number>;
}

export interface CourseTrack {
  level: CourseLevel;
  title: string;
  description: string;
  totalHours: number;
  totalWeeks: number;
  hoursPerWeek: number;
  difficulty: string;
  prerequisites: string[];
  outcomes: string[];
  modules: CourseModule[];
  color: string;
  gradient: string;
}

export interface CourseModule {
  id: string;
  week: number;
  title: string;
  description: string;
  hours: number;
  lessons: StructuredLesson[];
}

export interface StructuredLesson {
  id: string;
  title: string;
  type: LessonType;
  duration: number; // minutes
  source: SourceType;
  resource: SearchResult;
  description: string;
  objectives: string[];
  isCore: boolean;
}

export interface EnrolledCourse {
  courseId: string;
  topic: string;
  level: CourseLevel;
  enrolledAt: number;
  lastAccessedAt: number;
  completedLessons: string[];
  currentModule: number;
  currentLesson: number;
  totalProgress: number;
  estimatedCompletion?: number; // timestamp
}

export interface LessonProgress {
  lessonId: string;
  courseId: string;
  completedAt: number;
  timeSpent: number; // minutes
  notes?: string;
}

export const SOURCE_CONFIG: Record<SourceType, Omit<SourceSearchState, 'results' | 'loading' | 'error' | 'loadTime'>> = {
  wikipedia: {
    source: 'wikipedia',
    label: 'Wikipedia',
    color: 'text-slate-300',
    bgColor: 'bg-slate-500/20',
    borderColor: 'border-slate-400',
    icon: '📖',
  },
  googlebooks: {
    source: 'googlebooks',
    label: 'Google Books',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-400',
    icon: '📚',
  },
  openlibrary: {
    source: 'openlibrary',
    label: 'Open Library',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-400',
    icon: '📙',
  },
  papers: {
    source: 'papers',
    label: 'Research Papers',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/20',
    borderColor: 'border-emerald-400',
    icon: '📄',
  },
  github: {
    source: 'github',
    label: 'GitHub',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-400',
    icon: '💻',
  },
  podcasts: {
    source: 'podcasts',
    label: 'Podcasts',
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/20',
    borderColor: 'border-pink-400',
    icon: '🎙️',
  },
  youtube: {
    source: 'youtube',
    label: 'YouTube',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-400',
    icon: '▶️',
  },
};

export const SOURCE_ORDER: SourceType[] = ['wikipedia', 'youtube', 'googlebooks', 'openlibrary', 'github', 'papers', 'podcasts'];

export const SEARCH_MODES: { value: SearchMode; label: string; icon: string; description: string }[] = [
  { value: 'general', label: 'All Topics', icon: '🔍', description: 'Search across all sources' },
  { value: 'exam', label: 'Exam Prep', icon: '📝', description: 'Find practice tests & study guides' },
  { value: 'books', label: 'Textbooks', icon: '📚', description: 'Focus on books & textbooks' },
  { value: 'papers', label: 'Research', icon: '🔬', description: 'Academic papers & journals' },
  { value: 'code', label: 'Code Tutorials', icon: '💻', description: 'Hands-on coding examples' },
];

export const LEVEL_CONFIG = {
  beginner: {
    title: 'Beginner Path',
    description: 'Start from scratch, no prior knowledge needed',
    totalHours: 30,
    totalWeeks: 4,
    hoursPerWeek: 7.5,
    color: 'text-emerald-400',
    gradient: 'from-emerald-600 to-teal-600',
    bgGradient: 'from-emerald-500/20 to-teal-500/20',
    borderColor: 'border-emerald-500/30',
  },
  intermediate: {
    title: 'Intermediate Path',
    description: 'Build on fundamentals with practical projects',
    totalHours: 50,
    totalWeeks: 6,
    hoursPerWeek: 8.5,
    color: 'text-blue-400',
    gradient: 'from-blue-600 to-indigo-600',
    bgGradient: 'from-blue-500/20 to-indigo-500/20',
    borderColor: 'border-blue-500/30',
  },
  advanced: {
    title: 'Advanced Path',
    description: 'Master advanced concepts and specialization',
    totalHours: 80,
    totalWeeks: 10,
    hoursPerWeek: 8,
    color: 'text-purple-400',
    gradient: 'from-purple-600 to-pink-600',
    bgGradient: 'from-purple-500/20 to-pink-500/20',
    borderColor: 'border-purple-500/30',
  },
};