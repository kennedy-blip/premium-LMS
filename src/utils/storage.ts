import { GeneratedCourse, EnrolledCourse, SavedItem, SearchHistoryEntry, LessonProgress } from '../types';

const COURSES_KEY = 'learnhub_generated_courses';
const ENROLLED_KEY = 'learnhub_enrolled';
const SAVED_ITEMS_KEY = 'learnhub_saved_items';
const HISTORY_KEY = 'learnhub_history';
const PROGRESS_KEY = 'learnhub_lesson_progress';
const SETTINGS_KEY = 'learnhub_settings';

interface AppSettings {
  theme: 'light' | 'dark';
}

const defaultSettings: AppSettings = {
  theme: 'dark',
};

// Generated Courses
export function saveGeneratedCourse(course: GeneratedCourse): void {
  try {
    const courses = loadGeneratedCourses();
    const filtered = courses.filter(c => c.id !== course.id);
    filtered.unshift(course);
    localStorage.setItem(COURSES_KEY, JSON.stringify(filtered.slice(0, 50))); // Keep last 50
  } catch (e) {
    console.error('Failed to save course:', e);
  }
}

export function loadGeneratedCourses(): GeneratedCourse[] {
  try {
    const stored = localStorage.getItem(COURSES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function getGeneratedCourse(id: string): GeneratedCourse | null {
  return loadGeneratedCourses().find(c => c.id === id) || null;
}

// Enrolled Courses
export function enrollInCourse(courseId: string, topic: string, level: 'beginner' | 'intermediate' | 'advanced'): EnrolledCourse {
  const enrolled = loadEnrolledCourses();
  const existing = enrolled.find(e => e.courseId === courseId && e.level === level);
  
  if (existing) {
    existing.lastAccessedAt = Date.now();
    saveEnrolledCourses(enrolled);
    return existing;
  }
  
  const newEnrollment: EnrolledCourse = {
    courseId,
    topic,
    level,
    enrolledAt: Date.now(),
    lastAccessedAt: Date.now(),
    completedLessons: [],
    currentModule: 0,
    currentLesson: 0,
    totalProgress: 0,
  };
  
  enrolled.unshift(newEnrollment);
  saveEnrolledCourses(enrolled);
  return newEnrollment;
}

export function loadEnrolledCourses(): EnrolledCourse[] {
  try {
    const stored = localStorage.getItem(ENROLLED_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveEnrolledCourses(courses: EnrolledCourse[]): void {
  localStorage.setItem(ENROLLED_KEY, JSON.stringify(courses));
}

export function updateEnrolledCourse(courseId: string, level: string, updates: Partial<EnrolledCourse>): void {
  const enrolled = loadEnrolledCourses();
  const idx = enrolled.findIndex(e => e.courseId === courseId && e.level === level);
  if (idx >= 0) {
    enrolled[idx] = { ...enrolled[idx], ...updates, lastAccessedAt: Date.now() };
    saveEnrolledCourses(enrolled);
  }
}

export function unenrollFromCourse(courseId: string, level: string): void {
  const enrolled = loadEnrolledCourses().filter(e => !(e.courseId === courseId && e.level === level));
  saveEnrolledCourses(enrolled);
}

export function isEnrolled(courseId: string, level?: string): boolean {
  const enrolled = loadEnrolledCourses();
  return level 
    ? enrolled.some(e => e.courseId === courseId && e.level === level)
    : enrolled.some(e => e.courseId === courseId);
}

// Lesson Progress
export function markLessonComplete(courseId: string, lessonId: string, timeSpent: number = 0): void {
  const progress = loadLessonProgress();
  const existing = progress.find(p => p.courseId === courseId && p.lessonId === lessonId);
  
  if (!existing) {
    progress.push({
      lessonId,
      courseId,
      completedAt: Date.now(),
      timeSpent,
    });
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }
  
  // Update enrolled course
  const enrolled = loadEnrolledCourses();
  const course = enrolled.find(e => e.courseId === courseId);
  if (course && !course.completedLessons.includes(lessonId)) {
    course.completedLessons.push(lessonId);
    // Recalculate progress (will be done in context)
    saveEnrolledCourses(enrolled);
  }
}

export function loadLessonProgress(): LessonProgress[] {
  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function isLessonComplete(courseId: string, lessonId: string): boolean {
  return loadLessonProgress().some(p => p.courseId === courseId && p.lessonId === lessonId);
}

// Saved Items
export function saveItem(item: SavedItem): void {
  const saved = loadSavedItems();
  if (!saved.find(s => s.id === item.id)) {
    saved.unshift(item);
    localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(saved.slice(0, 200)));
  }
}

export function loadSavedItems(): SavedItem[] {
  try {
    const stored = localStorage.getItem(SAVED_ITEMS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function unsaveItem(id: string): void {
  const saved = loadSavedItems().filter(s => s.id !== id);
  localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(saved));
}

export function isItemSaved(id: string): boolean {
  return loadSavedItems().some(s => s.id === id);
}

// Search History
export function addToHistory(entry: SearchHistoryEntry): void {
  const history = loadHistory();
  const filtered = history.filter(h => h.query !== entry.query);
  filtered.unshift(entry);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered.slice(0, 20)));
}

export function loadHistory(): SearchHistoryEntry[] {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}

// Settings
export function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: Partial<AppSettings>): void {
  const current = loadSettings();
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...settings }));
}