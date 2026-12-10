import {
  CalendarCheck2,
  FileText,
  FolderKanban,
  LogIn,
  LogOut,
  MessageSquare,
  Scale,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { LANGUAGE_OPTIONS } from '../lib/i18n';
import { DecisionMode } from '../types/blast';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const {
    user,
    authReady,
    signInWithGoogle,
    signOutUser,
    language,
    setLanguage,
    t,
    activeMode,
    setActiveMode,
    decisions,
  } = useWorkspace();

  const navItems: Array<{
    id: DecisionMode;
    label: string;
    icon: typeof MessageSquare;
  }> = [
    { id: 'chat', label: t.nav.chat, icon: MessageSquare },
    { id: 'comparison', label: t.nav.comparison, icon: Scale },
    { id: 'shopping', label: t.nav.shopping, icon: ShoppingBag },
    { id: 'daily', label: t.nav.daily, icon: CalendarCheck2 },
    { id: 'document', label: t.nav.document, icon: FileText },
    { id: 'workspace', label: t.nav.workspace, icon: FolderKanban },
  ];

  const handleSelectMode = (mode: DecisionMode) => {
    setActiveMode(mode);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-e border-slate-200 w-[260px]">
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleSelectMode('chat')}
          className="flex items-center gap-2.5 text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="6" fill="#0F172A" />
            <path d="M7 16L11.5 7L14 12L17 8L15.5 16H7Z" fill="#FFFFFF" />
            <circle cx="17" cy="15" r="2" fill="#2563EB" />
          </svg>
          <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {t.brandName}
          </span>
        </button>

        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Primary modules" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectMode(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'workspace' && decisions.length > 0 && (
                <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                  {decisions.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-4">
        <div className="space-y-1.5">
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                aria-pressed={language === opt.code}
                className={`py-1.5 px-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  language === opt.code
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.code === 'ar' || opt.code === 'ary' ? opt.nativeName : opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          {!authReady ? (
            <div className="text-xs text-slate-500 py-1.5">...</div>
          ) : user ? (
            <div className="space-y-2.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {user.displayName || user.email}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{t.header.cloudSynced}</p>
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.header.signOut}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] text-slate-500">{t.header.guestMode}</p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.header.signInGoogle}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
