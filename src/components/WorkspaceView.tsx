import { useState } from 'react';
import { ArrowUpRight, Search, Star, Trash2 } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { filterWorkspaceDecisions } from '../lib/decisionLogic';
import { DecisionKind, WorkspaceDecision } from '../types/blast';

export function WorkspaceView() {
  const {
    user,
    signInWithGoogle,
    t,
    decisions,
    toggleFavorite,
    deleteDecision,
    setOpenedDecision,
    setActiveMode,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | DecisionKind>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const filtered = filterWorkspaceDecisions(decisions, {
    searchQuery,
    kindFilter,
    favoritesOnly,
  });

  function handleOpenDecision(item: WorkspaceDecision) {
    setOpenedDecision(item);
    setActiveMode(item.kind);
  }

  const filterTabs: Array<{ id: 'all' | DecisionKind; label: string }> = [
    { id: 'all', label: t.workspace.allKinds },
    { id: 'chat', label: t.workspace.kindLabels.chat },
    { id: 'comparison', label: t.workspace.kindLabels.comparison },
    { id: 'shopping', label: t.workspace.kindLabels.shopping },
    { id: 'daily', label: t.workspace.kindLabels.daily },
    { id: 'document', label: t.workspace.kindLabels.document },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.workspace.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.workspace.subtitle}</p>
        </div>
        <div className="text-xs font-mono text-slate-500 tabular-nums">
          {filtered.length} / {decisions.length}
        </div>
      </div>

      {!user && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
            {t.workspace.syncBannerGuest}
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="px-3.5 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            {t.header.signInGoogle}
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setKindFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                kindFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label={t.workspace.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.workspace.searchPlaceholder}
              className="ps-8 pe-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <button
            type="button"
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              favoritesOnly
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-500 text-amber-500' : ''}`}
              aria-hidden="true"
            />
            <span>{t.workspace.favoritesOnly}</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <h2 className="text-base font-semibold text-slate-900">{t.workspace.emptyTitle}</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {t.workspace.emptyDescription}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl" data-testid="workspace-list">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="p-5 flex flex-wrap items-start justify-between gap-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{t.workspace.kindLabels[item.kind]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(item.updatedAtMs).toLocaleDateString()}
                  </span>
                </div>
                <h2 dir="auto" className="text-base font-semibold text-slate-900 truncate">
                  {item.title}
                </h2>
                <p dir="auto" className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label={`${item.isFavorite ? t.workspace.unfavorite : t.workspace.favorite} "${item.title}"`}
                  onClick={() => void toggleFavorite(item.id, !item.isFavorite)}
                  className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-amber-600 transition-colors"
                >
                  <Star
                    className={`w-4 h-4 ${item.isFavorite ? 'fill-amber-500 text-amber-500' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenDecision(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-800 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.workspace.openItem}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`${t.workspace.deleteItem} "${item.title}"`}
                  onClick={() => void deleteDecision(item.id)}
                  className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
