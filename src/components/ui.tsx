import type { ReactNode } from 'react';
import { Info, Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-ink-500 text-sm" role="status">
      <Loader2 className="animate-spin" size={18} /> {label}…
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6 animate-fadeUp">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold">{title}</h1>
        {subtitle && <p className="text-ink-500 mt-1 text-sm md:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card p-10 text-center animate-fadeUp">
      <div className="mx-auto mb-4 grid place-items-center h-12 w-12 rounded-2xl bg-brand-50 text-brand-600">{icon}</div>
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-ink-500 text-sm mt-1 max-w-sm mx-auto">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function DemoNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-sm text-brand-900">
      <Info size={18} className="mt-0.5 shrink-0 text-brand-600" />
      <p>
        {children ??
          'Demonstration data. Values shown are illustrative, are not clinical scores, and CogniTwin does not diagnose any condition.'}
      </p>
    </div>
  );
}

export function StatusChip({ status }: { status: 'stable' | 'monitor' | 'review' }) {
  const map = {
    stable: 'bg-emerald-50 text-emerald-700',
    monitor: 'bg-amber-50 text-amber-700',
    review: 'bg-rose-50 text-rose-700',
  } as const;
  const text = { stable: 'Stable', monitor: 'Monitor', review: 'Suggest review' } as const;
  return <span className={`chip ${map[status]}`}>{text[status]}</span>;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full rounded-full bg-ink-100 overflow-hidden" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-sky2-400 transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
