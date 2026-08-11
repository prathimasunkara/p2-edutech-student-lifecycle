import { useEffect, useState, useCallback } from 'react';
import type { Lead, Student, BatchSummary, ModuleId } from '@/types';
import { SEED_LEADS, SEED_STUDENTS, SEED_BATCHES } from '@/data/seed';
import { retainMemory } from '@/lib/hindsight';

const STORAGE_KEY = 'p2-edutech-data-v1';

interface PersistedState {
  leads: Lead[];
  students: Student[];
  batches: BatchSummary[];
}

function loadFromStorage(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed.leads || !parsed.students || !parsed.batches) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveToStorage(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

function seedState(): PersistedState {
  return {
    leads: SEED_LEADS,
    students: SEED_STUDENTS,
    batches: SEED_BATCHES,
  };
}

// ---- Types for store hooks ----
export interface StoreActions {
  moveLead: (leadId: string, newStatus: Lead['status']) => void;
  addFollowUp: (leadId: string, note: string, author: string) => void;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'followUps'>) => void;
  updateStudent: (studentId: string, updates: Partial<Student>) => void;
  updateProjectStatus: (studentId: string, projectId: string, status: import('@/types').ProjectStatus, score?: number) => void;
  recomputeOverall: (studentId: string) => void;
  reseed: () => void;
}

export function useStore() {
  const [state, setState] = useState<PersistedState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate async load for proper loading states
    const timer = setTimeout(() => {
      const existing = loadFromStorage();
      if (existing) {
        setState(existing);
      } else {
        const seeded = seedState();
        setState(seeded);
        saveToStorage(seeded);
      }
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const update = useCallback((updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveToStorage(next);
      return next;
    });
  }, []);

  const moveLead = useCallback((leadId: string, newStatus: Lead['status']) => {
    update((prev) => {
      const lead = prev.leads.find((l) => l.id === leadId);
      if (lead) {
        retainMemory(
          `Lead "${lead.name}" moved to ${newStatus} stage. Course interest: ${lead.courseInterest.join(', ')}.`,
          ['leads', `lead:${leadId}`],
          'lead-status-change',
        );
      }
      return {
        ...prev,
        leads: prev.leads.map((l) =>
          l.id === leadId
            ? { ...l, status: newStatus, updatedAt: new Date().toISOString() }
            : l,
        ),
      };
    });
  }, [update]);

  const addFollowUp = useCallback((leadId: string, note: string, author: string) => {
    update((prev) => {
      const lead = prev.leads.find((l) => l.id === leadId);
      if (lead) {
        retainMemory(
          `Follow-up on lead "${lead.name}" by ${author}: ${note}`,
          ['leads', `lead:${leadId}`, 'followup'],
          'lead-followup',
        );
      }
      return {
        ...prev,
        leads: prev.leads.map((l) =>
          l.id === leadId
            ? {
                ...l,
                followUps: [
                  ...l.followUps,
                  {
                    id: `fu-${Date.now()}`,
                    note,
                    author,
                    date: new Date().toISOString(),
                  },
                ],
                updatedAt: new Date().toISOString(),
              }
            : l,
        ),
      };
    });
  }, [update]);

  const addLead = useCallback((lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'followUps'>) => {
    const id = `lead-${Date.now()}`;
    const now = new Date().toISOString();
    const fullLead: Lead = {
      ...lead,
      id,
      createdAt: now,
      updatedAt: now,
      followUps: [],
    };
    update((prev) => {
      retainMemory(
        `New lead "${lead.name}" added. Status: ${lead.status}. Course interest: ${lead.courseInterest.join(', ')}. Source: ${lead.source}.`,
        ['leads', `lead:${id}`],
        'lead-created',
      );
      return { ...prev, leads: [fullLead, ...prev.leads] };
    });
  }, [update]);

  const updateStudent = useCallback((studentId: string, updates: Partial<Student>) => {
    update((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, ...updates } : s)),
    }));
  }, [update]);

  const updateProjectStatus = useCallback(
    (studentId: string, projectId: string, status: import('@/types').ProjectStatus, score?: number) => {
      update((prev) => {
        const student = prev.students.find((s) => s.id === studentId);
        if (student) {
          const proj = student.projects.find((p) => p.id === projectId);
          if (proj) {
            retainMemory(
              `Student "${student.name}" — project "${proj.name}" (${proj.type}) updated to ${status}${score ? `, score: ${score}` : ''}.`,
              ['students', `student:${studentId}`, 'project'],
              'project-status-change',
            );
          }
        }
        return {
          ...prev,
          students: prev.students.map((s) =>
            s.id === studentId
              ? {
                  ...s,
                  projects: s.projects.map((p) =>
                    p.id === projectId ? { ...p, status, score: score ?? p.score } : p,
                  ),
                }
              : s,
          ),
        };
      });
    },
    [update],
  );

  const recomputeOverall = useCallback((studentId: string) => {
    update((prev) => {
      const s = prev.students.find((st) => st.id === studentId);
      if (!s) return prev;
      const attendance = (s.classesAttended / s.totalClasses) * 100;
      const practical = (s.practicalsCompleted / s.totalPracticals) * 100;
      let projScore = 0;
      s.projects.forEach((p) => {
        const weight = p.type === 'major' ? 2 : 1;
        if (p.status === 'Reviewed') projScore += (p.score ?? 0) * weight;
        else if (p.status === 'Submitted') projScore += 75 * weight;
        else if (p.status === 'In Progress') projScore += 40 * weight;
      });
      const projMax = s.projects.reduce((sum, p) => sum + (p.type === 'major' ? 200 : 100), 0);
      const projectPct = (projScore / projMax) * 100;
      const overall = Math.round(attendance * 0.3 + practical * 0.2 + projectPct * 0.5);
      retainMemory(
        `Student "${s.name}" overall progress recalculated to ${overall}%. Attendance: ${attendance.toFixed(0)}%, Practicals: ${practical.toFixed(0)}%, Projects: ${projectPct.toFixed(0)}%.`,
        ['students', `student:${studentId}`],
        'progress-update',
      );
      return {
        ...prev,
        students: prev.students.map((st) =>
          st.id === studentId ? { ...st, overallProgress: overall } : st,
        ),
      };
    });
  }, [update]);

  const reseed = useCallback(() => {
    const fresh = seedState();
    setState(fresh);
    saveToStorage(fresh);
  }, []);

  const actions: StoreActions = {
    moveLead,
    addFollowUp,
    addLead,
    updateStudent,
    updateProjectStatus,
    recomputeOverall,
    reseed,
  };

  return { state, loading, actions };
}

export type StoreHook = ReturnType<typeof useStore>;

// ---- Utility: log a module view to Hindsight ----
export function logModuleView(module: ModuleId): void {
  const labels: Record<ModuleId, string> = {
    leads: 'Lead Tracker',
    students: 'Student Progress Tracker',
    batches: 'Batch Improvement Log',
  };
  retainMemory(
    `User viewed ${labels[module]} module.`,
    [module, 'navigation'],
    'module-view',
  );
}
