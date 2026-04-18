import { useApp } from '../context/AppContext';
import { Bookmark, ExternalLink } from 'lucide-react';

export default function Saved() {
  const { savedItems, unsaveItem } = useApp();

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Bookmark className="w-8 h-8 text-violet-400" />
            Saved Resources
          </h1>
          <p className="text-zinc-400">{savedItems.length} items saved</p>
        </div>

        {savedItems.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl bg-zinc-900/50 border border-zinc-800">
            <Bookmark className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No saved items</h3>
            <p className="text-zinc-500">Save resources while browsing to access them here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedItems.map(item => (
              <div key={item.id} className="group p-4 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all">
                <div className="flex gap-4">
                  {item.image && (
                    <img src={item.image} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <h3 className="font-semibold group-hover:text-violet-400 transition-colors line-clamp-1">
                        {item.title}
                      </h3>
                      <button
                        onClick={() => unsaveItem(item.id)}
                        className="text-zinc-600 hover:text-red-400 transition-colors shrink-0"
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                    <p className="text-sm text-zinc-500 line-clamp-2 mb-2">{item.description}</p>
                    <div className="flex items-center gap-3 text-xs text-zinc-600">
                      <span>{item.source}</span>
                      {item.authors && <span>• {item.authors}</span>}
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="ml-auto flex items-center gap-1 hover:text-violet-400 transition-colors">
                        Open <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}