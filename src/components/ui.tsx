import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number; // 0-100
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

export function ProgressBar({
  value,
  className,
  barClassName,
  showLabel = false,
  size = 'md',
  animate = true,
}: ProgressBarProps) {
  const [width, setWidth] = useState(animate ? 0 : value);

  useEffect(() => {
    if (animate) {
      const t = setTimeout(() => setWidth(value), 50);
      return () => clearTimeout(t);
    }
  }, [value, animate]);

  const heights = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' };
  const colors =
    value >= 75
      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
      : value >= 50
        ? 'bg-gradient-to-r from-brand-500 to-brand-400'
        : value >= 25
          ? 'bg-gradient-to-r from-amber-500 to-orange-400'
          : 'bg-gradient-to-r from-rose-500 to-pink-400';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'flex-1 rounded-full bg-ink-100 overflow-hidden',
          heights[size],
        )}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-700 ease-out', colors, barClassName)}
          style={{ width: `${Math.min(100, Math.max(0, width))}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-ink-500 tabular-nums w-9 text-right">
          {Math.round(value)}%
        </span>
      )}
    </div>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'neutral' | 'accent';
  size?: 'sm' | 'md';
  className?: string;
  dot?: boolean;
}

const badgeStyles: Record<string, string> = {
  default: 'bg-ink-100 text-ink-600',
  brand: 'bg-brand-50 text-brand-700',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-700',
  danger: 'bg-danger-50 text-danger-700',
  neutral: 'bg-ink-100 text-ink-500',
  accent: 'bg-accent-50 text-accent-700',
};

const dotColors: Record<string, string> = {
  default: 'bg-ink-400',
  brand: 'bg-brand-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
  neutral: 'bg-ink-400',
  accent: 'bg-accent-500',
};

export function Badge({ children, variant = 'default', size = 'sm', className, dot = false }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        badgeStyles[variant],
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  );
}

interface AvatarProps {
  initials: string;
  gradient: string; // e.g. "from-blue-500 to-cyan-400"
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Avatar({ initials, gradient, size = 'md', className }: AvatarProps) {
  const sizes = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  };
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-br text-white font-semibold shadow-soft ring-2 ring-white',
        gradient,
        sizes[size],
        className,
      )}
    >
      {initials}
    </div>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className, hover = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-2xl bg-white border border-ink-100 shadow-soft',
        hover && 'transition-all duration-200 hover:shadow-card hover:border-ink-200 cursor-pointer',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {children}
    </div>
  );
}

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center py-16 px-6', className)}>
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-50 text-ink-300 mb-4">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-ink-400 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

interface LoadingStateProps {
  rows?: number;
  className?: string;
}

export function LoadingState({ rows = 3, className }: LoadingStateProps) {
  return (
    <div className={cn('space-y-3 animate-pulse', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-xl bg-white border border-ink-100 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full shimmer-bg" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 rounded shimmer-bg" />
              <div className="h-2.5 w-1/2 rounded shimmer-bg" />
            </div>
          </div>
          <div className="h-2 rounded shimmer-bg" />
          <div className="h-2 w-2/3 rounded shimmer-bg" />
        </div>
      ))}
    </div>
  );
}

interface IconButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  title?: string;
  variant?: 'default' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export function IconButton({ children, onClick, className, title, variant = 'ghost', size = 'sm' }: IconButtonProps) {
  const variants = {
    default: 'bg-ink-100 text-ink-600 hover:bg-ink-200',
    ghost: 'text-ink-400 hover:bg-ink-100 hover:text-ink-700',
    danger: 'text-danger-500 hover:bg-danger-50',
  };
  const sizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
  };
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition-all duration-150 active:scale-95',
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
    </button>
  );
}

interface TooltipProps {
  children: React.ReactNode;
  label: string;
}

export function Tooltip({ children, label }: TooltipProps) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        {label}
      </span>
    </span>
  );
}
