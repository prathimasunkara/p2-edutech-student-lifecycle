import { useState, useMemo } from 'react';
import {
  TrendingUp, TrendingDown, Minus, ThumbsUp, ThumbsDown,
  Users, Calendar, Star, Award, AlertTriangle, Lightbulb, BarChart3,
} from 'lucide-react';
import type { BatchSummary } from '@/types';
import { Card, Badge, ProgressBar } from '@/components/ui';
import { cn, formatShortDate } from '@/lib/utils';

interface BatchImprovementProps {
  batches: BatchSummary[];
}

export function BatchImprovement({ batches }: BatchImprovementProps) {
  const [selectedCats, setSelectedCats] = useState<string[] | null>(null); // null = all

  const categories = batches[0]?.categories ?? [];
  const allFeedback = batches.flatMap((b) => b.feedback);

  // Find best and worst categories across batches
  const catAverages = useMemo(() => {
    return categories.map((cat) => {
      const scores = batches.map((b) => {
        const fb = b.feedback.find((f) => f.category === cat);
        return fb ? fb.score : 0;
      });
      const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
      return { category: cat, avg, scores };
    });
  }, [batches, categories]);

  const bestCat = [...catAverages].sort((a, b) => b.avg - a.avg)[0];
  const worstCat = [...catAverages].sort((a, b) => a.avg - b.avg)[0];
  const worstCatAvg = worstCat ? worstCat.avg : 0;

  if (batches.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-ink-400">No batch feedback data available.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto scrollbar-thin pr-1 -mr-1 space-y-5">
      {/* Top-level summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {batches.map((batch) => (
          <BatchSummaryCard key={batch.batch} batch={batch} />
        ))}
      </div>

      {/* Radar comparison chart */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-ink-900">Category Comparison</h3>
            <p className="text-xs text-ink-400 mt-0.5">Average feedback scores (1-5 scale) across batches</p>
          </div>
          <BarChart3 size={20} className="text-ink-300" />
        </div>
        <RadarChart batches={batches} categories={categories} />
        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4">
          {batches.map((b) => (
            <div key={b.batch} className="flex items-center gap-2">
              <span className={cn('h-2.5 w-2.5 rounded-full', b.batch === batches[0]?.batch ? 'bg-brand-500' : 'bg-accent-500')} />
              <span className="text-xs font-semibold text-ink-600">{b.batch}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Bar chart comparison */}
      <Card className="p-6">
        <h3 className="text-base font-bold text-ink-900 mb-1">Score Breakdown by Category</h3>
        <p className="text-xs text-ink-400 mb-4">Side-by-side comparison of each feedback category</p>
        <BarComparison batches={batches} categories={categories} />
      </Card>

      {/* Best & worst */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InsightCard
          icon={<Award size={18} />}
          title="Strongest Area"
          category={bestCat.category}
          score={bestCat.avg}
          variant="success"
          batches={batches}
          catName={bestCat.category}
        />
        <InsightCard
          icon={<AlertTriangle size={18} />}
          title="Needs Improvement"
          category={worstCat.category}
          score={worstCat.avg}
          variant="warning"
          batches={batches}
          catName={worstCat.category}
        />
      </div>

      {/* Detailed feedback highlights */}
      <Card className="p-6">
        <h3 className="text-base font-bold text-ink-900 mb-1">Student Feedback Highlights</h3>
        <p className="text-xs text-ink-400 mb-4">Notable comments from feedback surveys</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {batches.map((batch) => (
            <FeedbackHighlights key={batch.batch} batch={batch} />
          ))}
        </div>
      </Card>

      {/* Improvement recommendations */}
      <Card className="p-6 bg-gradient-to-br from-brand-50/50 to-accent-50/30 border-brand-100">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
            <Lightbulb size={16} />
          </div>
          <h3 className="text-base font-bold text-ink-900">Improvement Recommendations</h3>
        </div>
        <Recommendations batches={batches} worstCat={worstCat ? worstCat.category : ''} worstCatAvg={worstCatAvg} />
      </Card>
    </div>
  );
}

function BatchSummaryCard({ batch }: { batch: BatchSummary }) {
  const avgScore = batch.feedback.reduce((s, f) => s + f.score, 0) / batch.feedback.length;
  return (
    <Card hover className="p-5 animate-fade-in-up">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-ink-900">{batch.batch}</h3>
          <p className="text-xs text-ink-400 mt-0.5">{batch.course}</p>
        </div>
        <Badge variant={batch.status === 'Active' ? 'brand' : 'success'} dot>
          {batch.status}
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <Metric icon={<Users size={14} />} label="Students" value={batch.studentCount.toString()} />
        <Metric icon={<Star size={14} />} label="NPS" value={batch.nps.toString()} accent={batch.nps >= 60 ? 'success' : batch.nps >= 40 ? 'danger' : 'danger'} />
        <Metric icon={<ThumbsUp size={14} />} label="Satisfaction" value={`${batch.satisfaction}%`} accent="brand" />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-ink-500">Avg. Feedback Score</span>
          <span className="font-bold text-ink-900 tabular-nums">{avgScore.toFixed(1)}/5</span>
        </div>
        <ProgressBar value={(avgScore / 5) * 100} size="md" />
      </div>

      <div className="flex items-center gap-2 mt-4 text-xs text-ink-400">
        <Calendar size={12} />
        {formatShortDate(batch.startDate)} — {batch.status === 'Active' ? 'Ongoing' : formatShortDate(batch.endDate)}
      </div>
    </Card>
  );
}

function Metric({ icon, label, value, accent = 'neutral' }: { icon: React.ReactNode; label: string; value: string; accent?: 'neutral' | 'brand' | 'success' | 'danger' | 'warning' }) {
  const colors: Record<string, string> = {
    neutral: 'text-ink-700',
    brand: 'text-brand-700',
    success: 'text-success-700',
    danger: 'text-danger-700',
    warning: 'text-warning-700',
  };
  return (
    <div className="rounded-xl bg-ink-50/60 p-2.5 text-center">
      <div className="flex items-center justify-center text-ink-400 mb-1">{icon}</div>
      <div className={cn('text-lg font-bold tabular-nums', colors[accent])}>{value}</div>
      <div className="text-[10px] font-medium text-ink-400 uppercase tracking-wide">{label}</div>
    </div>
  );
}

// ---- Radar Chart (SVG) ----
function RadarChart({ batches, categories }: { batches: BatchSummary[]; categories: string[] }) {
  const size = 320;
  const center = size / 2;
  const radius = 120;
  const angles = categories.map((_, i) => (Math.PI * 2 * i) / categories.length - Math.PI / 2);

  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];
  const colors = ['#1e66f5', '#16b07f'];

  function getPoints(scores: number[]) {
    return scores
      .map((score, i) => {
        const r = (score / 5) * radius;
        const x = center + r * Math.cos(angles[i]);
        const y = center + r * Math.sin(angles[i]);
        return `${x},${y}`;
      })
      .join(' ');
  }

  const labelPoints = categories.map((cat, i) => {
    const r = radius + 30;
    const x = center + r * Math.cos(angles[i]);
    const y = center + r * Math.sin(angles[i]);
    return { cat, x, y };
  });

  return (
    <div className="flex justify-center overflow-x-auto">
      <svg width={size + 120} height={size + 80} className="max-w-full">
        {/* Grid rings */}
        {gridLevels.map((level) => (
          <polygon
            key={level}
            points={angles.map((a) => `${center + radius * level * Math.cos(a)},${center + radius * level * Math.sin(a)}`).join(' ')}
            fill="none"
            stroke="#eceef2"
            strokeWidth={1}
          />
        ))}
        {/* Axis lines */}
        {angles.map((a, i) => (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={center + radius * Math.cos(a)}
            y2={center + radius * Math.sin(a)}
            stroke="#eceef2"
            strokeWidth={1}
          />
        ))}
        {/* Data polygons */}
        {batches.map((batch, bi) => {
          const scores = categories.map((cat) => batch.feedback.find((f) => f.category === cat)?.score ?? 0);
          return (
            <g key={batch.batch} className="animate-fade-in">
              <polygon
                points={getPoints(scores)}
                fill={colors[bi]}
                fillOpacity={0.12}
                stroke={colors[bi]}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {scores.map((score, i) => {
                const r = (score / 5) * radius;
                return (
                  <circle
                    key={i}
                    cx={center + r * Math.cos(angles[i])}
                    cy={center + r * Math.sin(angles[i])}
                    r={3.5}
                    fill={colors[bi]}
                  />
                );
              })}
            </g>
          );
        })}
        {/* Labels */}
        {labelPoints.map(({ cat, x, y }) => {
          const anchor = x < center - 10 ? 'end' : x > center + 10 ? 'start' : 'middle';
          const shortCat = cat.length > 15 ? cat.slice(0, 13) + '…' : cat;
          return (
            <text
              key={cat}
              x={x}
              y={y}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="fill-ink-500"
              style={{ fontSize: '10px', fontWeight: 600 }}
            >
              {shortCat}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

// ---- Bar Comparison ----
function BarComparison({ batches, categories }: { batches: BatchSummary[]; categories: string[] }) {
  const colors = ['bg-brand-500', 'bg-accent-500'];

  return (
    <div className="space-y-4">
      {categories.map((cat) => (
        <div key={cat}>
          <span className="text-xs font-semibold text-ink-600 mb-2 block">{cat}</span>
          <div className="space-y-2">
            {batches.map((batch, bi) => {
              const fb = batch.feedback.find((f) => f.category === cat);
              if (!fb) return null;
              const pct = (fb.score / 5) * 100;
              return (
                <div key={batch.batch} className="flex items-center gap-3">
                  <span className="text-[11px] text-ink-400 w-24 shrink-0 truncate">{batch.batch}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 h-6 rounded-lg overflow-hidden bg-ink-50 relative">
                      <div
                        className={cn('h-full rounded-lg transition-all duration-700 ease-out flex items-center justify-end pr-2', colors[bi])}
                        style={{ width: `${pct}%` }}
                      >
                        <TrendIcon trend={fb.trend} />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-ink-700 tabular-nums w-10 text-right">{fb.score.toFixed(1)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function TrendIcon({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  if (trend === 'up') return <TrendingUp size={12} className="text-white shrink-0" />;
  if (trend === 'down') return <TrendingDown size={12} className="text-white shrink-0" />;
  return <Minus size={12} className="text-white shrink-0" />;
}

// ---- Insight Card ----
function InsightCard({ icon, title, category, score, variant, batches, catName }: {
  icon: React.ReactNode;
  title: string;
  category: string;
  score: number;
  variant: 'success' | 'warning';
  batches: BatchSummary[];
  catName: string;
}) {
  const styles = {
    success: { bg: 'bg-success-50', iconBg: 'bg-success-100 text-success-600', text: 'text-success-700' },
    warning: { bg: 'bg-warning-50', iconBg: 'bg-warning-100 text-warning-600', text: 'text-warning-700' },
  };
  const s = styles[variant];

  return (
    <Card className={cn('p-5 animate-fade-in-up', s.bg)} >
      <div className="flex items-center gap-2 mb-3">
        <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', s.iconBg)}>{icon}</div>
        <h3 className="text-sm font-bold text-ink-900">{title}</h3>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={cn('text-xl font-bold', s.text)}>{category}</span>
        <span className="text-sm text-ink-400">avg {score.toFixed(1)}/5</span>
      </div>
      <div className="mt-3 space-y-1.5">
        {batches.map((b) => {
          const fb = b.feedback.find((f) => f.category === catName);
          return (
            <div key={b.batch} className="flex items-center justify-between text-xs">
              <span className="text-ink-500">{b.batch}</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-ink-700 tabular-nums">{fb?.score.toFixed(1)}</span>
                {fb && <TrendIcon trend={fb.trend} />}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ---- Feedback Highlights ----
function FeedbackHighlights({ batch }: { batch: BatchSummary }) {
  const positive = batch.feedback.flatMap((f) => f.highlights.slice(0, 1).map((h) => ({ text: h, cat: f.category })));
  const negative = batch.feedback.flatMap((f) => f.highlights.slice(1, 2).map((h) => ({ text: h, cat: f.category })));

  return (
    <div className="rounded-xl border border-ink-100 p-4">
      <h4 className="text-sm font-bold text-ink-900 mb-3">{batch.batch}</h4>
      <div className="space-y-2">
        {positive.map((p, i) => (
          <div key={`p-${i}`} className="flex items-start gap-2">
            <ThumbsUp size={13} className="text-success-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-ink-700">{p.text}</p>
              <span className="text-[10px] text-ink-400">{p.cat}</span>
            </div>
          </div>
        ))}
        {negative.map((n, i) => (
          <div key={`n-${i}`} className="flex items-start gap-2">
            <ThumbsDown size={13} className="text-warning-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-ink-700">{n.text}</p>
              <span className="text-[10px] text-ink-400">{n.cat}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Recommendations ----
function Recommendations({ batches, worstCat, worstCatAvg }: { batches: BatchSummary[]; worstCat: string; worstCatAvg: number }) {
  const recs: string[] = [];

  // Find the batch with lower scores in the worst category
  const worstCatFeedback = batches.map((b) => ({
    batch: b.batch,
    fb: b.feedback.find((f) => f.category === worstCat),
  }));
  const lowerBatch = [...worstCatFeedback].sort((a, b) => (a.fb?.score ?? 5) - (b.fb?.score ?? 5))[0];

  const totalWorst = worstCatFeedback.reduce((s, x) => s + (x.fb?.score ?? 0), 0);
  recs.push(`Focus on improving "${worstCat}" — the lowest-scoring category across batches (avg ${(totalWorst / worstCatFeedback.length).toFixed(1)}/5).`);
  if (lowerBatch?.fb) {
    recs.push(`${lowerBatch.batch} scores lowest in "${worstCat}" (${lowerBatch.fb.score.toFixed(1)}/5). Review the curriculum and mentor approach for this area.`);
  }

  // Check practical sessions across batches
  const practicalScores = batches.map((b) => b.feedback.find((f) => f.category === 'Practical Sessions')?.score ?? 0);
  if (Math.min(...practicalScores) < 4.2) {
    recs.push('Practical sessions consistently score lower than theory-focused categories. Consider adding more hands-on lab hours and real-world datasets.');
  }

  // NPS gap
  const npsGap = Math.max(...batches.map((b) => b.nps)) - Math.min(...batches.map((b) => b.nps));
  if (npsGap > 5) {
    recs.push(`NPS gap of ${npsGap} points between batches — investigate what the higher-NPS batch did differently and replicate it.`);
  }

  return (
    <ul className="space-y-2.5">
      {recs.map((rec, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm text-ink-700 animate-fade-in-up" style={{ animationDelay: `${i * 80}ms` }}>
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600 text-[11px] font-bold mt-0.5">
            {i + 1}
          </span>
          {rec}
        </li>
      ))}
    </ul>
  );
}
