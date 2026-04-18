import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { GeneratedCourse, EnrolledCourse, SavedItem, SearchHistoryEntry, SearchMode, CourseLevel } from '../types';
import * as storage from '../utils/storage';

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  
  // Generated courses
  generatedCourses: GeneratedCourse[];
  currentCourse: GeneratedCourse | null;
  setCurrentCourse: (course: GeneratedCourse | null) => void;
  saveGeneratedCourse: (course: GeneratedCourse) => void;
  
  // Enrollments
  enrolledCourses: EnrolledCourse[];
  enrollInCourse: (courseId: string, topic: string, level: CourseLevel) => void;
  unenrollFromCourse: (courseId: string, level: CourseLevel) => void;
  isEnrolled: (courseId: string, level?: CourseLevel) => boolean;
  updateProgress: (courseId: string, level: CourseLevel, lessonId: string) => void;
  
  // Saved items
  savedItems: SavedItem[];
  saveItem: (item: SavedItem) => void;
  unsaveItem: (id: string) => void;
  isItemSaved: (id: string) => boolean;
  
  // History
  searchHistory: SearchHistoryEntry[];
  addToHistory: (entry: SearchHistoryEntry) => void;
  clearHistory: () => void;
  
  // Search state
  lastSearch: { query: string; mode: SearchMode } | null;
  setLastSearch: (search: { query: string; mode: SearchMode } | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [generatedCourses, setGeneratedCourses] = useState<GeneratedCourse[]>([]);
  const [currentCourse, setCurrentCourse] = useState<GeneratedCourse | null>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>([]);
  const [lastSearch, setLastSearch] = useState<{ query: string; mode: SearchMode } | null>(null);

  useEffect(() => {
    const settings = storage.loadSettings();
    setTheme(settings.theme);
    setGeneratedCourses(storage.loadGeneratedCourses());
    setEnrolledCourses(storage.loadEnrolledCourses());
    setSavedItems(storage.loadSavedItems());
    setSearchHistory(storage.loadHistory());
    
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    storage.saveSettings({ theme: newTheme });
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const saveGeneratedCourse = (course: GeneratedCourse) => {
    storage.saveGeneratedCourse(course);
    setGeneratedCourses(storage.loadGeneratedCourses());
    setCurrentCourse(course);
  };

  const enrollInCourse = (courseId: string, topic: string, level: CourseLevel) => {
    storage.enrollInCourse(courseId, topic, level);
    setEnrolledCourses(storage.loadEnrolledCourses());
  };

  const unenrollFromCourse = (courseId: string, level: CourseLevel) => {
    storage.unenrollFromCourse(courseId, level);
    setEnrolledCourses(storage.loadEnrolledCourses());
  };

  const isEnrolled = (courseId: string, level?: CourseLevel) => {
    return storage.isEnrolled(courseId, level);
  };

  const updateProgress = (courseId: string, level: CourseLevel, lessonId: string) => {
    storage.markLessonComplete(courseId, lessonId);
    
    // Update enrolled course progress
    const course = generatedCourses.find(c => c.id === courseId);
    if (course) {
      const track = course.tracks[level];
      const totalLessons = track.modules.reduce((sum, m) => sum + m.lessons.length, 0);
      const enrolled = enrolledCourses.find(e => e.courseId === courseId && e.level === level);
      if (enrolled) {
        const completedCount = enrolled.completedLessons.includes(lessonId) 
          ? enrolled.completedLessons.length 
          : enrolled.completedLessons.length + 1;
        const progress = Math.round((completedCount / totalLessons) * 100);
        storage.updateEnrolledCourse(courseId, level, { 
          totalProgress: progress,
          completedLessons: [...enrolled.completedLessons, lessonId]
        });
        setEnrolledCourses(storage.loadEnrolledCourses());
      }
    }
  };

  const saveItem = (item: SavedItem) => {
    storage.saveItem(item);
    setSavedItems(storage.loadSavedItems());
  };

  const unsaveItem = (id: string) => {
    storage.unsaveItem(id);
    setSavedItems(storage.loadSavedItems());
  };

  const isItemSaved = (id: string) => {
    return storage.isItemSaved(id);
  };

  const addToHistory = (entry: SearchHistoryEntry) => {
    storage.addToHistory(entry);
    setSearchHistory(storage.loadHistory());
  };

  const clearHistory = () => {
    storage.clearHistory();
    setSearchHistory([]);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        generatedCourses,
        currentCourse,
        setCurrentCourse,
        saveGeneratedCourse,
        enrolledCourses,
        enrollInCourse,
        unenrollFromCourse,
        isEnrolled,
        updateProgress,
        savedItems,
        saveItem,
        unsaveItem,
        isItemSaved,
        searchHistory,
        addToHistory,
        clearHistory,
        lastSearch,
        setLastSearch,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}