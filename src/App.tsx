import { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Menu, Plus } from 'lucide-react';
import { ChatView } from './components/ChatView';
import { ComparisonView } from './components/ComparisonView';
import { DailyView } from './components/DailyView';
import { DocumentView } from './components/DocumentView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ShoppingView } from './components/ShoppingView';
import { Sidebar } from './components/Sidebar';
import { WorkspaceView } from './components/WorkspaceView';
import { useWorkspace, WorkspaceProvider } from './contexts/WorkspaceContext';

function BlastShell() {
  const {
    activeMode,
    t,
    authError,
    workspaceError,
    chatSessionKey,
    startNewDecision,
  } = useWorkspace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const modeLabel = t.nav[activeMode];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between gap-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-500 whitespace-nowrap">
                {t.brandName}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{modeLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={startNewDecision}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.header.newDecision}</span>
          </button>
        </header>

        {(authError || workspaceError) && (
          <div
            role="alert"
            className="mx-4 md:mx-8 mt-4 px-4 py-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
          >
            {authError || workspaceError}
          </div>
        )}

        <main className="flex-1 min-w-0 p-4 md:p-8 overflow-y-auto">
          {activeMode === 'chat' && <ChatView key={chatSessionKey} />}
          {activeMode === 'comparison' && <ComparisonView />}
          {activeMode === 'shopping' && <ShoppingView />}
          {activeMode === 'daily' && <DailyView />}
          {activeMode === 'document' && <DocumentView />}
          {activeMode === 'workspace' && <WorkspaceView />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <>
        <WorkspaceProvider>
          <BlastShell />
        </WorkspaceProvider>
        <Analytics />
      </>
    </ErrorBoundary>
  );
}
