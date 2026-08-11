import { Users, KanbanSquare, BarChart3, GraduationCap, Database, RotateCcw } from 'lucide-react';
import type { ModuleId } from '@/types';
import { cn } from '@/lib/utils';
import { isHindsightConfigured } from '@/lib/hindsight';

interface SidebarProps {
  active: ModuleId;
  onNavigate: (m: ModuleId) => void;
  onReseed: () => void;
  counts: { leads: number; students: number; batches: number };
}

const navItems: { id: ModuleId; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: 'leads', label: 'Lead Tracker', icon: <KanbanSquare size={20} />, desc: 'Kanban pipeline' },
  { id: 'students', label: 'Student Progress', icon: <Users size={20} />, desc: 'Profile cards' },
  { id: 'batches', label: 'Batch Improvement', icon: <BarChart3 size={20} />, desc: 'Feedback comparison' },
];

export function Sidebar({ active, onNavigate, onReseed, counts }: SidebarProps) {
  const hindsightOn = isHindsightConfigured();

  return (
    <aside className="flex w-64 flex-col border-r border-ink-100 bg-white h-screen sticky top-0 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-ink-100">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 text-white shadow-glow">
          <GraduationCap size={22} />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-display font-bold text-ink-900 text-base">P² Edu-tech</span>
          <span className="text-[10px] font-medium text-ink-400 tracking-wide uppercase">Lifecycle Manager</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <span className="px-3 text-[10px] font-semibold text-ink-300 uppercase tracking-wider">Modules</span>
        {navItems.map((item) => {
          const isActive = active === item.id;
          const count = counts[item.id];
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200',
                isActive
                  ? 'bg-brand-50 text-brand-700 shadow-soft'
                  : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900',
              )}
            >
              <span className={cn('transition-transform duration-200', isActive ? 'scale-110' : 'group-hover:scale-110')}>
                {item.icon}
              </span>
              <span className="flex flex-col items-start flex-1">
                <span className="text-sm font-semibold">{item.label}</span>
                <span className={cn('text-[11px]', isActive ? 'text-brand-400' : 'text-ink-300')}>{item.desc}</span>
              </span>
              <span
                className={cn(
                  'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums',
                  isActive ? 'bg-brand-200 text-brand-800' : 'bg-ink-100 text-ink-500',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Footer: Hindsight status + reseed */}
      <div className="px-3 pb-4 space-y-2">
        <div
          className={cn(
            'flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs',
            hindsightOn ? 'bg-accent-50 text-accent-700' : 'bg-ink-50 text-ink-400',
          )}
        >
          <Database size={14} className={hindsightOn ? 'text-accent-500 animate-pulse-soft' : 'text-ink-300'} />
          <div className="flex flex-col leading-tight">
            <span className="font-semibold">Hindsight Memory</span>
            <span className={hindsightOn ? 'text-accent-500 text-[10px]' : 'text-ink-300 text-[10px]'}>
              {hindsightOn ? 'Connected — retaining' : 'No keys — local only'}
            </span>
          </div>
        </div>
        <button
          onClick={onReseed}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-ink-400 hover:bg-ink-50 hover:text-ink-700 transition-all"
        >
          <RotateCcw size={14} />
          Reset demo data
        </button>
      </div>
    </aside>
  );
}
