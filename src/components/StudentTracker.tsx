import { useState, useMemo } from 'react';
import {
  Search, Calendar, Phone, Mail, GraduationCap, X,
  CheckCircle2, Circle, Clock, AlertCircle, Users, Layers,
} from 'lucide-react';
import type { Student, Project, ProjectStatus } from '@/types';
import type { StoreActions } from '@/lib/store';
import { Avatar, Badge, Card, ProgressBar, EmptyState, IconButton } from '@/components/ui';
import { cn, formatShortDate } from '@/lib/utils';

interface StudentTrackerProps {
  students: Student[];
  actions: StoreActions;
}

export function StudentTracker({ students, actions }: StudentTrackerProps) {
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState<string>('All');
  const [selected, setSelected] = useState<Student | null>(null);

  const batches = useMemo(() => ['All', ...Array.from(new Set(students.map((s) => s.batch)))], [students]);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.course.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase());
      const matchesBatch = batchFilter === 'All' || s.batch === batchFilter;
      return matchesSearch && matchesBatch;
    });
  }, [students, search, batchFilter]);

  // Stats
  const avgProgress = students.length > 0
    ? Math.round(students.reduce((s, st) => s + st.overallProgress, 0) / students.length)
    : 0;
  const atRisk = students.filter((s) => s.overallProgress < 50).length;
  const topPerformers = students.filter((s) => s.overallProgress >= 85).length;

  return (
    <div className="flex flex-col h-full">
      {/* Stats */}
      <div className="flex flex-wrap items-center gap-4 mb-5">
        <StatCard icon={<Users size={16} />} label="Total Students" value={students.length.toString()} />
        <StatCard icon={<GraduationCap size={16} />} label="Avg Progress" value={`${avgProgress}%`} accent="brand" />
        <StatCard icon={<CheckCircle2 size={16} />} label="Top Performers" value={topPerformers.toString()} accent="success" />
        <StatCard icon={<AlertCircle size={16} />} label="At Risk" value={atRisk.toString()} accent="danger" />

        {/* Search */}
        <div className="relative ml-auto">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students..."
            className="w-56 rounded-xl border border-ink-200 bg-white pl-9 pr-3 py-2.5 text-sm text-ink-700 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Batch filter */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Batch:</span>
        {batches.map((b) => (
          <button
            key={b}
            onClick={() => setBatchFilter(b)}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-95',
              batchFilter === b
                ? 'bg-brand-600 text-white shadow-soft'
                : 'bg-ink-50 text-ink-500 hover:bg-ink-100',
            )}
          >
            {b}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={28} />}
          title="No students found"
          description={search ? `No students matching "${search}".` : 'No students in this batch yet.'}
        />
      ) : (
        <div className="flex-1 overflow-y-auto scrollbar-thin pr-1 -mr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((student) => (
              <StudentCard key={student.id} student={student} onClick={() => setSelected(student)} />
            ))}
          </div>
        </div>
      )}

      {/* Detail drawer */}
      {selected && (
        <StudentDrawer
          student={students.find((s) => s.id === selected.id) ?? selected}
          onClose={() => setSelected(null)}
          onUpdateProject={(projectId, status, score) => {
            actions.updateProjectStatus(selected.id, projectId, status, score);
            actions.recomputeOverall(selected.id);
          }}
        />
      )}
    </div>
  );
}

function StatCard({ icon, label, value, accent = 'neutral' }: { icon: React.ReactNode; label: string; value: string; accent?: 'neutral' | 'brand' | 'success' | 'danger' }) {
  const colors = {
    neutral: 'text-ink-700 bg-ink-50',
    brand: 'text-brand-700 bg-brand-50',
    success: 'text-success-700 bg-success-50',
    danger: 'text-danger-700 bg-danger-50',
  };
  const iconColors = {
    neutral: 'text-ink-400',
    brand: 'text-brand-500',
    success: 'text-success-500',
    danger: 'text-danger-500',
  };
  return (
    <div className={cn('flex items-center gap-2.5 rounded-xl px-3.5 py-2', colors[accent])}>
      <span className={iconColors[accent]}>{icon}</span>
      <div className="flex flex-col leading-tight">
        <span className="text-[11px] font-medium opacity-70">{label}</span>
        <span className="text-sm font-bold tabular-nums">{value}</span>
      </div>
    </div>
  );
}

function StudentCard({ student, onClick }: { student: Student; onClick: () => void }) {
  const attendancePct = Math.round((student.classesAttended / student.totalClasses) * 100);
  const practicalPct = Math.round((student.practicalsCompleted / student.totalPracticals) * 100);

  const riskLevel = student.overallProgress < 50 ? 'danger' : student.overallProgress < 75 ? 'warning' : 'success';
  const riskLabel = student.overallProgress < 50 ? 'At Risk' : student.overallProgress < 75 ? 'On Track' : 'Excelling';

  return (
    <Card hover onClick={onClick} className="p-5 group animate-fade-in-up">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Avatar initials={student.initials} gradient={student.avatarColor} size="lg" />
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-ink-900 truncate">{student.name}</h3>
          <p className="text-xs text-ink-400 truncate">{student.course}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge variant="neutral" size="sm">{student.batch}</Badge>
            <Badge variant={riskLevel} size="sm" dot>{riskLabel}</Badge>
          </div>
        </div>
      </div>

      {/* Overall progress */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-ink-500">Overall Progress</span>
          <span className="text-sm font-bold text-ink-900 tabular-nums">{student.overallProgress}%</span>
        </div>
        <ProgressBar value={student.overallProgress} size="md" />
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="rounded-xl bg-ink-50/60 p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-ink-400">Classes</span>
            <span className="text-xs font-bold text-ink-700 tabular-nums">{student.classesAttended}/{student.totalClasses}</span>
          </div>
          <ProgressBar value={attendancePct} size="sm" />
        </div>
        <div className="rounded-xl bg-ink-50/60 p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-ink-400">Practicals</span>
            <span className="text-xs font-bold text-ink-700 tabular-nums">{student.practicalsCompleted}/{student.totalPracticals}</span>
          </div>
          <ProgressBar value={practicalPct} size="sm" />
        </div>
      </div>

      {/* Projects */}
      <div className="mt-3 space-y-1.5">
        {student.projects.map((p) => (
          <ProjectMiniRow key={p.id} project={p} />
        ))}
      </div>
    </Card>
  );
}

function ProjectMiniRow({ project }: { project: Project }) {
  const icons: Record<ProjectStatus, React.ReactNode> = {
    'Not Started': <Circle size={13} className="text-ink-300" />,
    'In Progress': <Clock size={13} className="text-warning-500" />,
    'Submitted': <Layers size={13} className="text-brand-500" />,
    'Reviewed': <CheckCircle2 size={13} className="text-success-500" />,
  };
  const badgeVariant: Record<ProjectStatus, 'neutral' | 'warning' | 'brand' | 'success'> = {
    'Not Started': 'neutral',
    'In Progress': 'warning',
    'Submitted': 'brand',
    'Reviewed': 'success',
  };
  return (
    <div className="flex items-center gap-2 text-xs">
      {icons[project.status]}
      <span className="flex-1 text-ink-600 truncate">
        {project.type === 'major' ? <Badge variant="danger" size="sm" className="mr-1">Major</Badge> : null}
        {project.name}
      </span>
      <span className="text-ink-400">{project.status}</span>
      {project.score !== undefined && (
        <span className="font-bold text-ink-700 tabular-nums">{project.score}</span>
      )}
    </div>
  );
}

function StudentDrawer({ student, onClose, onUpdateProject }: {
  student: Student;
  onClose: () => void;
  onUpdateProject: (projectId: string, status: ProjectStatus, score?: number) => void;
}) {
  const attendancePct = Math.round((student.classesAttended / student.totalClasses) * 100);
  const practicalPct = Math.round((student.practicalsCompleted / student.totalPracticals) * 100);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-ink-950/30 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-screen w-full max-w-lg bg-white shadow-float animate-slide-in-right flex flex-col">
        {/* Header */}
        <div className="relative p-5 border-b border-ink-100">
          <div className="flex items-start gap-4">
            <Avatar initials={student.initials} gradient={student.avatarColor} size="xl" />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-ink-900">{student.name}</h2>
              <p className="text-sm text-ink-400">{student.course}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="neutral">{student.batch}</Badge>
                <Badge variant="neutral">Mentor: {student.mentor}</Badge>
              </div>
            </div>
            <IconButton onClick={onClose} size="md" title="Close"><X size={18} /></IconButton>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-6">
          {/* Overall */}
          <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-accent-50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-ink-700">Overall Progress</span>
              <span className="text-2xl font-bold text-brand-700 tabular-nums">{student.overallProgress}%</span>
            </div>
            <ProgressBar value={student.overallProgress} size="lg" />
          </div>

          {/* Attendance & Practical */}
          <div className="grid grid-cols-2 gap-3">
            <DetailStat
              label="Classes Attended"
              value={`${student.classesAttended}/${student.totalClasses}`}
              pct={attendancePct}
            />
            <DetailStat
              label="Practical Sessions"
              value={`${student.practicalsCompleted}/${student.totalPracticals}`}
              pct={practicalPct}
            />
          </div>

          {/* Contact */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Contact</span>
            <div className="flex items-center gap-2.5 text-sm text-ink-700"><Mail size={15} className="text-ink-400" /> {student.email}</div>
            <div className="flex items-center gap-2.5 text-sm text-ink-700"><Phone size={15} className="text-ink-400" /> {student.phone}</div>
            <div className="flex items-center gap-2.5 text-sm text-ink-700"><Calendar size={15} className="text-ink-400" /> Enrolled {formatShortDate(student.enrollmentDate)}</div>
          </div>

          {/* Projects */}
          <div>
            <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Projects</span>
            <div className="space-y-3 mt-2">
              {student.projects.map((p) => (
                <ProjectDetailCard key={p.id} project={p} onUpdate={(status, score) => onUpdateProject(p.id, status, score)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function DetailStat({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div className="rounded-xl border border-ink-100 p-4">
      <span className="text-[11px] font-semibold text-ink-400 uppercase tracking-wide">{label}</span>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="text-xl font-bold text-ink-900 tabular-nums">{value}</span>
      </div>
      <ProgressBar value={pct} size="sm" className="mt-2" />
    </div>
  );
}

function ProjectDetailCard({ project, onUpdate }: { project: Project; onUpdate: (status: ProjectStatus, score?: number) => void }) {
  const statuses: ProjectStatus[] = ['Not Started', 'In Progress', 'Submitted', 'Reviewed'];
  return (
    <div className="rounded-xl border border-ink-100 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-ink-900">{project.name}</h4>
            {project.type === 'major' ? (
              <Badge variant="danger" size="sm">Major</Badge>
            ) : (
              <Badge variant="neutral" size="sm">Mini</Badge>
            )}
          </div>
        </div>
        {project.score !== undefined && (
          <div className="text-right">
            <span className="text-lg font-bold text-ink-900 tabular-nums">{project.score}</span>
            <span className="text-xs text-ink-400">/100</span>
          </div>
        )}
      </div>

      {/* Status selector */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => onUpdate(s, s === 'Reviewed' ? project.score ?? 85 : undefined)}
            className={cn(
              'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all active:scale-95',
              project.status === s
                ? s === 'Reviewed' ? 'bg-success-100 text-success-700 ring-2 ring-success-300'
                  : s === 'Submitted' ? 'bg-brand-100 text-brand-700 ring-2 ring-brand-300'
                  : s === 'In Progress' ? 'bg-warning-100 text-warning-700 ring-2 ring-warning-300'
                  : 'bg-ink-100 text-ink-600 ring-2 ring-ink-300'
                : 'bg-ink-50 text-ink-400 hover:bg-ink-100',
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Score input when reviewed */}
      {project.status === 'Reviewed' && (
        <div className="flex items-center gap-2 mt-3 animate-fade-in">
          <span className="text-xs text-ink-400">Score:</span>
          <input
            type="range"
            min={0}
            max={100}
            value={project.score ?? 85}
            onChange={(e) => onUpdate('Reviewed', Number(e.target.value))}
            className="flex-1 accent-brand-600"
          />
          <span className="text-sm font-bold text-ink-700 tabular-nums w-9 text-right">{project.score ?? 85}</span>
        </div>
      )}
    </div>
  );
}
