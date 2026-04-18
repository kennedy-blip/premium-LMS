import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, BookOpen, Code, FileText, GraduationCap, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEARCH_MODES, SearchMode } from '../types';

export default function Home() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('general');
  const navigate = useNavigate();
  const { searchHistory } = useApp();

  const handleSearch = (q: string = query, m: SearchMode = mode) => {
    if (!q.trim()) return;
    navigate(`/browse?q=${encodeURIComponent(q.trim())}&mode=${m}`);
  };

  const examples = [
    { q: 'Python programming', icon: Code, color: 'from-blue-600 to-cyan-600' },
    { q: 'Machine Learning', icon: Zap, color: 'from-violet-600 to-purple-600' },
    { q: 'Web Development', icon: BookOpen, color: 'from-emerald-600 to-teal-600' },
    { q: 'Data Science', icon: FileText, color: 'from-amber-600 to-orange-600' },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-24">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-medium text-violet-300">AI-Powered Learning Paths</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
            Learn Anything.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              Instantly Curated.
            </span>
          </h1>
          
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Search any topic. We fetch from Wikipedia, YouTube, GitHub, books, and papers—then build you a complete structured course with timeline, in seconds.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-3xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity" />
            <div className="relative bg-zinc-900 border border-zinc-800 rounded-3xl p-2 shadow-2xl">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-zinc-500 ml-4" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search for Python, Machine Learning, Calculus, History..."
                  className="flex-1 bg-transparent py-4 px-2 text-lg placeholder-zinc-600 outline-none"
                  autoFocus
                />
                <button
                  onClick={() => handleSearch()}
                  disabled={!query.trim()}
                  className="px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                >
                  Generate Course
                </button>
              </div>
            </div>
          </div>

          {/* Modes */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {SEARCH_MODES.map((m) => (
              <button
                key={m.value}
                onClick={() => setMode(m.value)}
                className={`px-3.5 py-1.5 rounded-xl text-sm border transition-all ${
                  mode === m.value
                    ? 'bg-violet-500/20 border-violet-500/50 text-violet-300'
                    : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <span className="mr-1.5">{m.icon}</span>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Examples */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto mb-16">
          {examples.map((ex) => (
            <button
              key={ex.q}
              onClick={() => handleSearch(ex.q)}
              className="group relative p-[1px] rounded-2xl overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${ex.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="relative bg-zinc-900 group-hover:bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 text-left transition-colors">
                <ex.icon className="w-5 h-5 text-zinc-500 group-hover:text-white mb-2 transition-colors" />
                <div className="font-medium text-sm">{ex.q}</div>
                <div className="text-xs text-zinc-600 mt-1">Generate path →</div>
              </div>
            </button>
          ))}
        </div>

        {/* How it works */}
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Search Any Topic', desc: 'Type "Python", "Calculus", or any subject you want to learn', icon: Search },
              { step: '2', title: 'We Fetch Live Data', desc: 'Real-time search across 7 sources: Wikipedia, YouTube, GitHub, books, papers, podcasts', icon: Zap },
              { step: '3', title: 'Get Structured Path', desc: 'AI organizes into Beginner (4w), Intermediate (6w), Advanced (10w) tracks with calendar', icon: GraduationCap },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="p-6 rounded-3xl bg-zinc-900/50 border border-zinc-800">
                  <div className="w-10 h-10 rounded-2xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center mb-4">
                    <item.icon className="w-5 h-5 text-violet-400" />
                  </div>
                  <div className="text-xs font-mono text-violet-400 mb-2">STEP {item.step}</div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent */}
        {searchHistory.length > 0 && (
          <div className="max-w-3xl mx-auto mt-16">
            <h3 className="text-sm font-medium text-zinc-500 mb-3">Recent searches</h3>
            <div className="flex flex-wrap gap-2">
              {searchHistory.slice(0, 6).map((h) => (
                <button
                  key={h.timestamp}
                  onClick={() => handleSearch(h.query, h.mode)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  {h.query}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}