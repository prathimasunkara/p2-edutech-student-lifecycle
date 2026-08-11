import { useState, useEffect } from 'react';
import { KanbanSquare, Users, BarChart3, Sparkles, Loader2 } from 'lucide-react';
import type { ModuleId } from '@/types';
import { useStore, logModuleView } from '@/lib/store';
import { isHindsightConfigured } from '@/lib/hindsight';
import { Sidebar } from '@/components/Sidebar';
import { LeadTracker } from '@/components/LeadTracker';
import { StudentTracker } from '@/components/StudentTracker';
import { BatchImprovement } from '@/components/BatchImprovement';
import { LoadingState } from '@/components/ui';

const moduleMeta: Record<ModuleId, { title: string; subtitle: string; icon: React.ReactNode }> = {
  leads: { title: 'Lead Tracker', subtitle: 'Track prospects from first contact to enrollment', icon: <KanbanSquare size={20} /> },
  students: { title: 'Student Progress', subtitle: 'Monitor attendance, practicals, and project milestones', icon: <Users size={20} /> },
  batches: { title: 'Batch Improvement Log', subtitle: 'Compare feedback across cohorts to find improvement areas', icon: <BarChart3 size={20} /> },
};

function App() {
  const { state, loading, actions } = useStore();
  const [active, setActive] = useState<ModuleId>('leads');

  useEffect(() => {
    if (!loading) logModuleView(active);
  }, [active, loading]);

  const handleNavigate = (m: ModuleId) => setActive(m);

  if (loading || !state) {
    return (
      <div className="min-h-screen bg-ink-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="text-brand-500 animate-spin-slow" />
          <p className="text-sm text-ink-400 font-medium">Loading P² Edu-tech dashboard…</p>
        </div>
      </div>
    );
  }

  const meta = moduleMeta[active];
  const hindsightOn = isHindsightConfigured();

  return (
    <div className="flex min-h-screen bg-ink-50">
      <Sidebar
        active={active}
        onNavigate={handleNavigate}
        onReseed={actions.reseed}
        counts={{ leads: state.leads.length, students: state.students.length, batches: state.batches.length }}
      />

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-100 bg-white/80 backdrop-blur-md px-6 h-16">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              {meta.icon}
            </span>
            <div>
              <h1 className="text-base font-bold text-ink-900 leading-tight">{meta.title}</h1>
              <p className="text-xs text-ink-400 leading-tight hidden sm:block">{meta.subtitle}</p>
            </div>
          </div>

          {/* Hindsight status badge */}
          {hindsightOn && (
            <div className="flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1.5 text-xs font-semibold text-accent-700 animate-fade-in">
              <Sparkles size={13} className="text-accent-500 animate-pulse-soft" />
              <span className="hidden sm:inline">Memory layer active</span>
              <span className="sm:hidden">AI</span>
            </div>
          )}
        </header>

        {/* Module content */}
        <main className="flex-1 p-6 overflow-hidden">
          <div className="h-full animate-fade-in" key={active}>
            {active === 'leads' && <LeadTracker leads={state.leads} actions={actions} />}
            {active === 'students' && <StudentTracker students={state.students} actions={actions} />}
            {active === 'batches' && <BatchImprovement batches={state.batches} />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
