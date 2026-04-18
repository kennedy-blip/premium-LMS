import { SearchResult, SourceType, SearchMode } from '../types';

function getModifiedQuery(query: string, mode: SearchMode): string {
  switch (mode) {
    case 'exam':
      return `${query} exam practice test study guide preparation`;
    case 'books':
      return `${query} textbook handbook guide`;
    case 'papers':
      return `${query} research paper academic journal`;
    case 'code':
      return `${query} tutorial code example implementation`;
    default:
      return query;
  }
}

async function searchWikipedia(query: string): Promise<SearchResult[]> {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=10`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wikipedia API error: ${res.status}`);
  const data = await res.json();
  return (data.query?.search || []).map((item: any) => ({
    id: `wiki-${item.pageid}`,
    source: 'wikipedia' as SourceType,
    title: item.title,
    description: (item.snippet || '').replace(/<[^>]*>/g, '').substring(0, 300),
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
    meta: { wordcount: item.wordcount, timestamp: item.timestamp },
  }));
}

async function searchGoogleBooks(query: string): Promise<SearchResult[]> {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=10&printType=books`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google Books API error: ${res.status}`);
  const data = await res.json();
  return (data.items || []).map((item: any) => ({
    id: `gb-${item.id}`,
    source: 'googlebooks' as SourceType,
    title: item.volumeInfo?.title || 'Untitled',
    description: (item.volumeInfo?.description || item.searchInfo?.textSnippet || '').substring(0, 400),
    url: item.volumeInfo?.infoLink || `https://books.google.com/books?id=${item.id}`,
    image: item.volumeInfo?.imageLinks?.thumbnail?.replace('http:', 'https:') || item.volumeInfo?.imageLinks?.smallThumbnail?.replace('http:', 'https:'),
    authors: item.volumeInfo?.authors?.join(', '),
    year: item.volumeInfo?.publishedDate?.substring(0, 4),
    meta: { categories: item.volumeInfo?.categories, pageCount: item.volumeInfo?.pageCount },
  }));
}

async function searchOpenLibrary(query: string): Promise<SearchResult[]> {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open Library API error: ${res.status}`);
  const data = await res.json();
  return (data.docs || []).slice(0, 10).map((item: any) => ({
    id: `ol-${item.key}`,
    source: 'openlibrary' as SourceType,
    title: item.title || 'Untitled',
    description: item.first_sentence?.[0] || `By ${item.author_name?.join(', ') || 'Unknown'}. First published ${item.first_publish_year || 'N/A'}.`,
    url: `https://openlibrary.org${item.key}`,
    image: item.cover_i ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg` : undefined,
    authors: item.author_name?.join(', '),
    year: item.first_publish_year,
    meta: { subjects: item.subject?.slice(0, 5) },
  }));
}

async function searchPapers(query: string): Promise<SearchResult[]> {
  const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=10&fields=title,abstract,authors,year,url,citationCount,openAccessPdf,venue`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Semantic Scholar API error: ${res.status}`);
  const data = await res.json();
  return (data.data || []).map((item: any) => ({
    id: `paper-${item.paperId}`,
    source: 'papers' as SourceType,
    title: item.title,
    description: (item.abstract || '').substring(0, 400),
    url: item.openAccessPdf?.url || item.url || `https://www.semanticscholar.org/paper/${item.paperId}`,
    authors: item.authors?.map((a: any) => a.name).join(', '),
    year: item.year,
    meta: { citationCount: item.citationCount, venue: item.venue },
  }));
}

async function searchGitHub(query: string): Promise<SearchResult[]> {
  const q = `${query} in:name,description,readme stars:>10`;
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=10`;
  const res = await fetch(url, {
    headers: { 'Accept': 'application/vnd.github.v3+json' }
  });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  const data = await res.json();
  return (data.items || []).map((item: any) => ({
    id: `gh-${item.id}`,
    source: 'github' as SourceType,
    title: item.full_name,
    description: item.description || 'No description',
    url: item.html_url,
    authors: item.owner?.login,
    year: new Date(item.updated_at).getFullYear(),
    meta: { stars: item.stargazers_count, language: item.language, forks: item.forks_count, topics: item.topics?.slice(0, 3) },
  }));
}

async function searchPodcasts(query: string): Promise<SearchResult[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=podcast&entity=podcast&limit=10`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes API error: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((item: any) => ({
    id: `pod-${item.collectionId}`,
    source: 'podcasts' as SourceType,
    title: item.collectionName,
    description: item.description || item.shortDescription || '',
    url: item.collectionViewUrl,
    image: item.artworkUrl600 || item.artworkUrl100,
    authors: item.artistName,
    meta: { genres: item.genres, trackCount: item.trackCount },
  }));
}

// YouTube via Invidious (no API key needed) - fallback to simulated data
async function searchYouTube(query: string): Promise<SearchResult[]> {
  try {
    // Try multiple Invidious instances
    const instances = [
      'https://vid.puffyan.us',
      'https://invidious.fdn.fr',
      'https://yewtu.be'
    ];
    
    for (const instance of instances) {
      try {
        const url = `${instance}/api/v1/search?q=${encodeURIComponent(query + ' tutorial')}&type=video&sortBy=relevance`;
        const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
        if (res.ok) {
          const data = await res.json();
          return (data || []).slice(0, 10).map((item: any) => ({
            id: `yt-${item.videoId}`,
            source: 'youtube' as SourceType,
            title: item.title,
            description: item.description || item.descriptionHtml?.replace(/<[^>]*>/g, '').substring(0, 200) || '',
            url: `https://www.youtube.com/watch?v=${item.videoId}`,
            image: item.videoThumbnails?.find((t: any) => t.quality === 'medium')?.url || item.videoThumbnails?.[0]?.url,
            authors: item.author,
            year: item.published ? new Date(item.published * 1000).getFullYear() : undefined,
            meta: { 
              duration: item.lengthSeconds, 
              views: item.viewCount,
              videoId: item.videoId 
            },
          }));
        }
      } catch {
        continue;
      }
    }
  } catch {}
  
  // Fallback: create simulated YouTube results based on query
  // These will link to YouTube search, which works without API
  const tutorialTopics = [
    'Complete Tutorial for Beginners',
    'Full Course - Learn from Scratch',
    'Crash Course',
    'Advanced Concepts Explained',
    'Step by Step Guide',
    'Project-Based Learning',
    'Best Practices',
    'Tips and Tricks',
  ];
  
  return tutorialTopics.slice(0, 8).map((suffix, i) => ({
    id: `yt-sim-${i}`,
    source: 'youtube' as SourceType,
    title: `${query} - ${suffix}`,
    description: `Learn ${query} with this comprehensive video tutorial. Perfect for ${i < 3 ? 'beginners' : i < 6 ? 'intermediate learners' : 'advanced users'}.`,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query + ' ' + suffix)}`,
    image: `https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg`, // placeholder
    authors: 'YouTube Tutorial',
    meta: { duration: 1800 + i * 300, views: 100000 - i * 10000, simulated: true },
  }));
}

export async function searchSource(source: SourceType, query: string, mode: SearchMode): Promise<SearchResult[]> {
  const modifiedQuery = getModifiedQuery(query, mode);
  
  switch (source) {
    case 'wikipedia':
      return searchWikipedia(modifiedQuery);
    case 'googlebooks':
      return searchGoogleBooks(modifiedQuery);
    case 'openlibrary':
      return searchOpenLibrary(modifiedQuery);
    case 'papers':
      return searchPapers(modifiedQuery);
    case 'github':
      return searchGitHub(modifiedQuery);
    case 'podcasts':
      return searchPodcasts(modifiedQuery);
    case 'youtube':
      return searchYouTube(modifiedQuery);
    default:
      return [];
  }
}

export async function searchAllSources(
  query: string,
  mode: SearchMode,
  onProgress?: (source: SourceType, results: SearchResult[], error?: string) => void
): Promise<Record<SourceType, SearchResult[]>> {
  const sources: SourceType[] = ['wikipedia', 'youtube', 'googlebooks', 'openlibrary', 'github', 'papers', 'podcasts'];
  const results: Partial<Record<SourceType, SearchResult[]>> = {};
  
  await Promise.all(
    sources.map(async (source) => {
      try {
        const sourceResults = await searchSource(source, query, mode);
        results[source] = sourceResults;
        onProgress?.(source, sourceResults);
      } catch (error) {
        results[source] = [];
        onProgress?.(source, [], error instanceof Error ? error.message : 'Failed');
      }
    })
  );
  
  return results as Record<SourceType, SearchResult[]>;
}