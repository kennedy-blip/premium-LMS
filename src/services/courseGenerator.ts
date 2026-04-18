import { GeneratedCourse, SearchResult, SourceType, CourseTrack, CourseModule, StructuredLesson, CourseLevel, SearchMode } from '../types';
import { LEVEL_CONFIG } from '../types';

function capitalizeWords(str: string): string {
  return str.replace(/\b\w/g, c => c.toUpperCase());
}

function generateId(topic: string): string {
  return topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function selectBestThumbnail(results: Record<SourceType, SearchResult[]>): string {
  // Priority: YouTube > Google Books > Open Library > Wikipedia
  const youtube = results.youtube?.[0];
  if (youtube?.image && !youtube.meta?.simulated) return youtube.image;
  
  const book = results.googlebooks?.[0];
  if (book?.image) return book.image;
  
  const openLib = results.openlibrary?.[0];
  if (openLib?.image) return openLib.image;
  
  const podcast = results.podcasts?.[0];
  if (podcast?.image) return podcast.image;
  
  // Fallback gradient
  return '';
}

function generateOverview(topic: string, wikipedia: SearchResult[], mode: SearchMode): { overview: string; description: string } {
  const wikiDesc = wikipedia[0]?.description || '';
  
  const modeDescriptions = {
    general: `Master ${topic} through a comprehensive learning path curated from Wikipedia, books, research papers, GitHub projects, and video tutorials.`,
    exam: `Prepare for ${topic} exams with practice materials, study guides, textbooks, and solved examples from multiple authoritative sources.`,
    books: `Deep dive into ${topic} with curated textbooks, reference materials, and in-depth readings from Open Library and Google Books.`,
    papers: `Explore cutting-edge research in ${topic} through academic papers, journals, and peer-reviewed publications.`,
    code: `Learn ${topic} by building with hands-on tutorials, GitHub repositories, code examples, and practical projects.`,
  };
  
  const overview = wikiDesc.length > 50 
    ? wikiDesc 
    : `A comprehensive learning journey through ${topic}, covering fundamentals to advanced concepts.`;
    
  return {
    overview: overview.substring(0, 200),
    description: modeDescriptions[mode],
  };
}

function createLessons(
  topic: string,
  level: CourseLevel,
  weekNum: number,
  moduleIndex: number,
  resources: {
    videos: SearchResult[];
    articles: SearchResult[];
    books: SearchResult[];
    repos: SearchResult[];
    papers: SearchResult[];
  }
): StructuredLesson[] {
  const lessons: StructuredLesson[] = [];
  const levelMultiplier = level === 'beginner' ? 1 : level === 'intermediate' ? 1.5 : 2;
  
  // Lesson 1: Video tutorial (always first for engagement)
  if (resources.videos.length > 0) {
    const videoIndex = (weekNum - 1 + moduleIndex) % resources.videos.length;
    const video = resources.videos[videoIndex];
    lessons.push({
      id: `l-${level}-w${weekNum}-m${moduleIndex}-v1`,
      title: level === 'beginner' 
        ? `${topic} Fundamentals - Video Guide` 
        : level === 'intermediate'
          ? `Building with ${topic} - Practical Tutorial`
          : `Advanced ${topic} Techniques`,
      type: 'video',
      duration: Math.round((video.meta?.duration as number || 1800) / 60) || (25 + Math.round(levelMultiplier * 10)),
      source: 'youtube',
      resource: video,
      description: `Watch and follow along with this ${level} tutorial`,
      objectives: [
        `Understand core ${topic} concepts`,
        `See practical examples in action`,
        level === 'beginner' ? 'Set up your environment' : 'Implement best practices'
      ],
      isCore: true,
    });
  }
  
  // Lesson 2: Reading (Wikipedia or article)
  if (resources.articles.length > 0) {
    const articleIndex = (weekNum - 1 + moduleIndex) % resources.articles.length;
    const article = resources.articles[articleIndex];
    lessons.push({
      id: `l-${level}-w${weekNum}-m${moduleIndex}-r1`,
      title: article.title,
      type: 'reading',
      duration: 20 + Math.round(levelMultiplier * 5),
      source: 'wikipedia',
      resource: article,
      description: `Deep dive reading to solidify concepts`,
      objectives: [
        'Read and understand theoretical foundations',
        'Take notes on key concepts',
      ],
      isCore: true,
    });
  }
  
  // Lesson 3: Book chapter or deep reading
  if (resources.books.length > 0 && (weekNum % 2 === 1 || level !== 'beginner')) {
    const bookIndex = (weekNum + moduleIndex) % resources.books.length;
    const book = resources.books[bookIndex];
    lessons.push({
      id: `l-${level}-w${weekNum}-m${moduleIndex}-b1`,
      title: `From: ${book.title}`,
      type: 'book',
      duration: 30 + Math.round(levelMultiplier * 10),
      source: book.source,
      resource: book,
      description: `Study chapter from recommended textbook`,
      objectives: [
        'Learn from authoritative source',
        'Complete practice exercises',
      ],
      isCore: level !== 'beginner',
    });
  }
  
  // Lesson 4: Practice (GitHub or hands-on)
  if (resources.repos.length > 0) {
    const repoIndex = (weekNum - 1 + moduleIndex) % resources.repos.length;
    const repo = resources.repos[repoIndex];
    lessons.push({
      id: `l-${level}-w${weekNum}-m${moduleIndex}-p1`,
      title: level === 'beginner' ? 'Hands-on Practice' : 'Build a Project',
      type: 'practice',
      duration: 40 + Math.round(levelMultiplier * 15),
      source: 'github',
      resource: repo,
      description: `Code along with ${repo.title}`,
      objectives: [
        'Clone and explore the repository',
        level === 'beginner' ? 'Run the examples' : 'Modify and extend the code',
        'Push your version to GitHub'
      ],
      isCore: true,
    });
  }
  
  // Lesson 5: Research paper (intermediate/advanced only)
  if (level !== 'beginner' && resources.papers.length > 0 && weekNum % 2 === 0) {
    const paperIndex = (weekNum + moduleIndex) % resources.papers.length;
    const paper = resources.papers[paperIndex];
    lessons.push({
      id: `l-${level}-w${weekNum}-m${moduleIndex}-pap1`,
      title: `Research: ${paper.title.substring(0, 60)}...`,
      type: 'paper',
      duration: 35 + Math.round(levelMultiplier * 5),
      source: 'papers',
      resource: paper,
      description: 'Explore cutting-edge research and applications',
      objectives: [
        'Read abstract and conclusions',
        'Understand real-world applications',
      ],
      isCore: false,
    });
  }
  
  return lessons;
}

function generateTrack(
  topic: string,
  level: CourseLevel,
  resources: Record<SourceType, SearchResult[]>
): CourseTrack {
  const config = LEVEL_CONFIG[level];
  const videos = resources.youtube || [];
  const articles = resources.wikipedia || [];
  const books = [...(resources.googlebooks || []), ...(resources.openlibrary || [])];
  const repos = resources.github || [];
  const papers = resources.papers || [];
  
  const modules: CourseModule[] = [];
  const modulesPerWeek = level === 'beginner' ? 1 : level === 'intermediate' ? 1.5 : 2;
  const totalModules = Math.ceil(config.totalWeeks * modulesPerWeek);
  
  const moduleTopics = {
    beginner: [
      'Introduction and Setup',
      'Core Fundamentals',
      'Basic Concepts',
      'First Project',
      'Essential Skills',
      'Practice and Review',
    ],
    intermediate: [
      'Intermediate Concepts',
      'Data Structures & Patterns',
      'Building Applications',
      'Best Practices',
      'Debugging & Testing',
      'Performance Optimization',
      'Integration',
      'Real-World Project',
      'Deployment',
    ],
    advanced: [
      'Advanced Architecture',
      'System Design',
      'Scalability Patterns',
      'Security Deep Dive',
      'Performance Engineering',
      'Distributed Systems',
      'Advanced Algorithms',
      'Research Frontiers',
      'Industry Case Studies',
      'Capstone Project',
      'Optimization Mastery',
      'Expert Techniques',
      'Innovation Lab',
      'Final Mastery',
    ],
  };
  
  const topics = moduleTopics[level];
  
  for (let week = 1; week <= config.totalWeeks; week++) {
    const modulesThisWeek = week <= totalModules - Math.floor(config.totalWeeks * (modulesPerWeek - 1)) ? 1 : 2;
    
    for (let m = 0; m < modulesThisWeek && modules.length < totalModules; m++) {
      const moduleIndex = modules.length;
      const topicIndex = moduleIndex % topics.length;
      
      const lessons = createLessons(topic, level, week, moduleIndex, {
        videos,
        articles,
        books,
        repos,
        papers,
      });
      
      const moduleHours = lessons.reduce((sum, l) => sum + l.duration, 0) / 60;
      
      modules.push({
        id: `m-${level}-${week}-${m}`,
        week,
        title: `Week ${week}: ${topics[topicIndex]}`,
        description: level === 'beginner'
          ? `Learn the basics of ${topic} focusing on ${topics[topicIndex].toLowerCase()}`
          : level === 'intermediate'
            ? `Apply ${topic} to build ${topics[topicIndex].toLowerCase()}`
            : `Master ${topics[topicIndex].toLowerCase()} in ${topic}`,
        hours: Math.round(moduleHours * 10) / 10,
        lessons,
      });
    }
  }
  
  const prerequisites = level === 'beginner' 
    ? ['No prior experience needed', 'Computer with internet access', 'Willingness to learn']
    : level === 'intermediate'
      ? [`Basic ${topic} knowledge`, 'Completed beginner track or equivalent', 'Programming fundamentals']
      : [`Strong ${topic} proficiency`, 'Completed intermediate track', '2+ years experience recommended'];
  
  const outcomes = level === 'beginner'
    ? [
        `Understand ${topic} fundamentals`,
        'Build your first projects',
        'Read and write basic code',
        'Debug common issues',
      ]
    : level === 'intermediate'
      ? [
          `Build production-ready ${topic} applications`,
          'Implement advanced patterns',
          'Optimize performance',
          'Work with real-world datasets',
        ]
      : [
          `Architect complex ${topic} systems`,
          'Lead technical decisions',
          'Contribute to open source',
          'Mentor other developers',
        ];
  
  return {
    level,
    title: config.title,
    description: config.description,
    totalHours: config.totalHours,
    totalWeeks: config.totalWeeks,
    hoursPerWeek: config.hoursPerWeek,
    difficulty: level === 'beginner' ? 'Beginner Friendly' : level === 'intermediate' ? 'Intermediate' : 'Advanced',
    prerequisites,
    outcomes,
    modules,
    color: config.color,
    gradient: config.gradient,
  };
}

export function generateCourse(
  topic: string,
  query: string,
  mode: SearchMode,
  results: Record<SourceType, SearchResult[]>
): GeneratedCourse {
  const id = generateId(topic);
  const { overview, description } = generateOverview(topic, results.wikipedia || [], mode);
  const thumbnail = selectBestThumbnail(results);
  
  const allResources = Object.values(results).flat();
  
  const sourceStats = {} as Record<SourceType, number>;
  (Object.keys(results) as SourceType[]).forEach(source => {
    sourceStats[source] = results[source]?.length || 0;
  });
  
  return {
    id,
    topic: capitalizeWords(topic),
    searchQuery: query,
    mode,
    generatedAt: Date.now(),
    overview,
    description,
    thumbnail,
    tracks: {
      beginner: generateTrack(topic, 'beginner', results),
      intermediate: generateTrack(topic, 'intermediate', results),
      advanced: generateTrack(topic, 'advanced', results),
    },
    allResources,
    sourceStats,
  };
}