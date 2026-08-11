import { useState, useMemo } from 'react';
import {
  Plus, Phone, Mail, Clock, ArrowRight, MessageSquarePlus, X,
  Tag, UserCircle, TrendingUp, Inbox,
} from 'lucide-react';
import type { Lead, LeadStatus } from '@/types';
import { LEAD_STATUSES } from '@/types';
import type { StoreActions } from '@/lib/store';
import { Avatar, Badge, Card, EmptyState, IconButton } from '@/components/ui';
import { cn, formatDate, formatCurrency } from '@/lib/utils';

interface LeadTrackerProps {
  leads: Lead[];
  actions: StoreActions;
}

const statusConfig: Record<LeadStatus, { color: string; headerBg: string; barColor: string; badgeVariant: 'default' | 'brand' | 'success' | 'warning' | 'accent' | 'danger' | 'neutral' }> = {
  'New': { color: 'text-ink-700', headerBg: 'bg-ink-50', barColor: 'bg-ink-400', badgeVariant: 'neutral' },
  'Contacted': { color: 'text-brand-700', headerBg: 'bg-brand-50', barColor: 'bg-brand-500', badgeVariant: 'brand' },
  'Qualified': { color: 'text-accent-700', headerBg: 'bg-accent-50', barColor: 'bg-accent-500', badgeVariant: 'accent' },
  'Demo Scheduled': { color: 'text-warning-700', headerBg: 'bg-warning-50', barColor: 'bg-warning-500', badgeVariant: 'warning' },
  'Enrolled': { color: 'text-success-700', headerBg: 'bg-success-50', barColor: 'bg-success-500', badgeVariant: 'success' },
};

export function LeadTracker({ leads, actions }: LeadTrackerProps) {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const leadsByStatus = useMemo(() => {
    const map: Record<LeadStatus, Lead[]> = {
      'New': [], 'Contacted': [], 'Qualified': [], 'Demo Scheduled': [], 'Enrolled': [],
    };
    leads.forEach((l) => map[l.status].push(l));
    return map;
  }, [leads]);

  const totalValue = leads.reduce((s, l) => s + l.value, 0);
  const enrolledCount = leads.filter((l) => l.status === 'Enrolled').length;

  return (
    <div className="flex flex-col h-full">
      {/* Stats bar */}
      <div className="flex items-center gap-4 mb-5">
        <StatPill icon={<Inbox size={16} />} label="Total Leads" value={leads.length.toString()} />
        <StatPill icon={<TrendingUp size={16} />} label="Enrolled" value={enrolledCount.toString()} accent="success" />
        <StatPill icon={<Tag size={16} />} label="Pipeline Value" value={formatCurrency(totalValue)} accent="brand" />
        <button
          onClick={() => setShowAddForm(true)}
          className="ml-auto inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-all hover:bg-brand-700 hover:shadow-glow active:scale-95"
        >
          <Plus size={18} />
          New Lead
        </button>
      </div>

      {/* Kanban board */}
      {leads.length === 0 ? (
        <EmptyState
          icon={<Inbox size={28} />}
          title="No leads yet"
          description="Add your first lead to start tracking the enrollment pipeline."
          action={
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-all"
            >
              <Plus size={16} /> Add Lead
            </button>
          }
        />
      ) : (
        <div className="flex-1 overflow-x-auto kanban-scroll pb-2">
          <div className="flex gap-4 min-w-max h-full">
            {LEAD_STATUSES.map((status) => {
              const items = leadsByStatus[status];
              const cfg = statusConfig[status];
              return (
                <div key={status} className="flex w-72 flex-col shrink-0">
                  {/* Column header */}
                  <div className={cn('flex items-center justify-between rounded-t-xl px-3 py-2.5', cfg.headerBg)}>
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', cfg.barColor)} />
                      <span className={cn('text-sm font-semibold', cfg.color)}>{status}</span>
                    </div>
                    <span className={cn('flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums', cfg.headerBg, cfg.color, 'ring-1 ring-current/10')}>
                      {items.length}
                    </span>
                  </div>
                  {/* Column body */}
                  <div className="flex-1 space-y-3 overflow-y-auto scrollbar-thin bg-ink-50/40 rounded-b-xl p-2.5 min-h-[200px]">
                    {items.length === 0 ? (
                      <div className="flex h-24 items-center justify-center text-xs text-ink-300">
                        Drop leads here
                      </div>
                    ) : (
                      items.map((lead) => (
                        <LeadCard
                          key={lead.id}
                          lead={lead}
                          onClick={() => setSelectedLead(lead)}
                          onMove={(dir) => {
                            const idx = LEAD_STATUSES.indexOf(lead.status);
                            const next = idx + dir;
                            if (next >= 0 && next < LEAD_STATUSES.length) {
                              actions.moveLead(lead.id, LEAD_STATUSES[next]);
                            }
                          }}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lead detail drawer */}
      {selectedLead && (
        <LeadDrawer
          lead={leads.find((l) => l.id === selectedLead.id) ?? selectedLead}
          onClose={() => setSelectedLead(null)}
          onMove={(status) => {
            actions.moveLead(selectedLead.id, status);
            setSelectedLead((prev) => (prev ? { ...prev, status } : prev));
          }}
          onAddFollowUp={(note, author) => {
            actions.addFollowUp(selectedLead.id, note, author);
          }}
        />
      )}

      {/* Add lead form */}
      {showAddForm && (
        <AddLeadModal
          onClose={() => setShowAddForm(false)}
          onAdd={(lead) => {
            actions.addLead(lead);
            setShowAddForm(false);
          }}
        />
      )}
    </div>
  );
}

function StatPill({ icon, label, value, accent = 'neutral' }: { icon: React.ReactNode; label: string; value: string; accent?: 'neutral' | 'brand' | 'success' }) {
  const colors = {
    neutral: 'text-ink-700 bg-ink-50',
    brand: 'text-brand-700 bg-brand-50',
    success: 'text-success-700 bg-success-50',
  };
  return (
    <div className={cn('flex items-center gap-2.5 rounded-xl px-3.5 py-2', colors[accent])}>
      <span className={cn(accent === 'neutral' ? 'text-ink-400' : accent === 'brand' ? 'text-brand-500' : 'text-success-500')}>
        {icon}
      </span>
      <div className="flex flex-col leading-tight">
        <span className="text-[11px] font-medium opacity-70">{label}</span>
        <span className="text-sm font-bold tabular-nums">{value}</span>
      </div>
    </div>
  );
}

function LeadCard({ lead, onClick, onMove }: { lead: Lead; onClick: () => void; onMove: (dir: number) => void }) {
  const cfg = statusConfig[lead.status];
  const idx = LEAD_STATUSES.indexOf(lead.status);
  return (
    <Card hover onClick={onClick} className="p-3.5 group animate-fade-in-up">
      <div className="flex items-start gap-2.5">
        <Avatar initials={lead.name.split(' ').map((n) => n[0]).join('').slice(0, 2)} gradient="from-brand-500 to-brand-400" size="sm" />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-ink-900 truncate">{lead.name}</h4>
          <p className="text-[11px] text-ink-400 truncate">{lead.source} · {formatDate(lead.createdAt)}</p>
        </div>
        <span className="text-xs font-bold text-ink-500 tabular-nums">{formatCurrency(lead.value)}</span>
      </div>

      {/* Course tags */}
      <div className="flex flex-wrap gap-1 mt-2.5">
        {lead.courseInterest.map((course) => (
          <Badge key={course} variant={cfg.badgeVariant} size="sm">{course}</Badge>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-ink-100">
        <div className="flex items-center gap-1.5">
          <span className="flex items-center gap-1 text-[11px] text-ink-400">
            <MessageSquarePlus size={12} />
            {lead.followUps.length}
          </span>
          <span className="flex items-center gap-1 text-[11px] text-ink-400">
            <UserCircle size={12} />
            {lead.assignedTo.split(' ')[0]}
          </span>
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <IconButton
            onClick={(e) => { e.stopPropagation(); onMove(-1); }}
            title="Move left"
            className={cn('h-6 w-6', idx === 0 && 'opacity-30 pointer-events-none')}
          >
            <ArrowRight size={12} className="rotate-180" />
          </IconButton>
          <IconButton
            onClick={(e) => { e.stopPropagation(); onMove(1); }}
            title="Move right"
            className={cn('h-6 w-6', idx === LEAD_STATUSES.length - 1 && 'opacity-30 pointer-events-none')}
          >
            <ArrowRight size={12} />
          </IconButton>
        </div>
      </div>
    </Card>
  );
}

function LeadDrawer({ lead, onClose, onMove, onAddFollowUp }: {
  lead: Lead;
  onClose: () => void;
  onMove: (status: LeadStatus) => void;
  onAddFollowUp: (note: string, author: string) => void;
}) {
  const [note, setNote] = useState('');
  const [author, setAuthor] = useState(lead.assignedTo);
  const cfg = statusConfig[lead.status];

  return (
    <>
      <div className="fixed inset-0 z-40 bg-ink-950/30 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-screen w-full max-w-md bg-white shadow-float animate-slide-in-right flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-ink-100">
          <div className="flex items-center gap-3">
            <Avatar initials={lead.name.split(' ').map((n) => n[0]).join('').slice(0, 2)} gradient="from-brand-500 to-brand-400" size="lg" />
            <div>
              <h2 className="text-lg font-bold text-ink-900">{lead.name}</h2>
              <p className="text-sm text-ink-400">{formatCurrency(lead.value)} potential</p>
            </div>
          </div>
          <IconButton onClick={onClose} title="Close" size="md"><X size={18} /></IconButton>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-5">
          {/* Status selector */}
          <div>
            <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Status</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {LEAD_STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => onMove(s)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-95',
                    lead.status === s
                      ? cn(statusConfig[s].headerBg, statusConfig[s].color, 'ring-2 ring-current/20')
                      : 'bg-ink-50 text-ink-500 hover:bg-ink-100',
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Contact info */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Contact</span>
            <div className="flex items-center gap-2.5 text-sm text-ink-700">
              <Mail size={15} className="text-ink-400" />
              {lead.email}
            </div>
            <div className="flex items-center gap-2.5 text-sm text-ink-700">
              <Phone size={15} className="text-ink-400" />
              {lead.phone}
            </div>
            <div className="flex items-center gap-2.5 text-sm text-ink-700">
              <UserCircle size={15} className="text-ink-400" />
              Assigned to {lead.assignedTo}
            </div>
          </div>

          {/* Course tags */}
          <div>
            <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Course Interest</span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {lead.courseInterest.map((c) => (
                <Badge key={c} variant={cfg.badgeVariant}>{c}</Badge>
              ))}
            </div>
          </div>

          {/* Follow-ups */}
          <div>
            <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Follow-up Notes</span>
            <div className="space-y-2.5 mt-2">
              {lead.followUps.length === 0 ? (
                <div className="rounded-xl bg-ink-50 p-4 text-center text-sm text-ink-400">
                  No follow-ups yet. Add one below.
                </div>
              ) : (
                lead.followUps.map((fu) => (
                  <div key={fu.id} className="rounded-xl bg-ink-50/60 border border-ink-100 p-3 animate-fade-in-up">
                    <p className="text-sm text-ink-700">{fu.note}</p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] text-ink-400">
                      <span className="font-semibold text-ink-600">{fu.author}</span>
                      <Clock size={11} />
                      {formatDate(fu.date)}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add note */}
            <div className="mt-3 space-y-2">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a follow-up note..."
                rows={2}
                className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-700 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent resize-none transition-all"
              />
              <div className="flex items-center gap-2">
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your name"
                  className="flex-1 rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-700 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition-all"
                />
                <button
                  onClick={() => {
                    if (note.trim()) {
                      onAddFollowUp(note.trim(), author.trim() || 'Staff');
                      setNote('');
                    }
                  }}
                  disabled={!note.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <MessageSquarePlus size={15} />
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function AddLeadModal({ onClose, onAdd }: {
  onClose: () => void;
  onAdd: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'followUps'>) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('Full-Stack Web Development');
  const [source, setSource] = useState('Website Form');
  const [assignedTo, setAssignedTo] = useState('Priya Nair');
  const [value, setValue] = useState(45000);

  const courses = ['Full-Stack Web Development', 'Data Science & ML', 'Cloud & DevOps', 'UI/UX'];
  const sources = ['Website Form', 'Instagram Ad', 'Google Ads', 'Referral', 'LinkedIn', 'Walk-in'];
  const mentors = ['Priya Nair', 'Rahul Verma', 'Arjun Kapoor'];

  return (
    <>
      <div className="fixed inset-0 z-40 bg-ink-950/30 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-float animate-scale-in">
        <div className="flex items-center justify-between p-5 border-b border-ink-100">
          <h2 className="text-lg font-bold text-ink-900">Add New Lead</h2>
          <IconButton onClick={onClose} size="md"><X size={18} /></IconButton>
        </div>
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto scrollbar-thin">
          <Field label="Name">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email">
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" className={inputCls} />
            </Field>
            <Field label="Phone">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." className={inputCls} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Course Interest">
              <select value={course} onChange={(e) => setCourse(e.target.value)} className={inputCls}>
                {courses.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Source">
              <select value={source} onChange={(e) => setSource(e.target.value)} className={inputCls}>
                {sources.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Assigned To">
              <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className={inputCls}>
                {mentors.map((m) => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Potential Value (₹)">
              <input type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} className={inputCls} />
            </Field>
          </div>
        </div>
        <div className="flex justify-end gap-2 p-5 border-t border-ink-100">
          <button onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-semibold text-ink-500 hover:bg-ink-50 transition-all">Cancel</button>
          <button
            onClick={() => {
              if (name.trim()) {
                onAdd({
                  name: name.trim(),
                  email: email.trim() || 'N/A',
                  phone: phone.trim() || 'N/A',
                  status: 'New',
                  courseInterest: [course],
                  source,
                  assignedTo,
                  value,
                });
              }
            }}
            disabled={!name.trim()}
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add Lead
          </button>
        </div>
      </div>
    </>
  );
}

const inputCls = 'w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-700 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition-all bg-white';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-ink-500">{label}</label>
      {children}
    </div>
  );
}
