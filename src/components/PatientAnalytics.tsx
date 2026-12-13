import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { Assessment, Modality } from '../types';
import { MODALITIES, MODALITY_COLORS } from '../data/modalities';
import { baselineFor, buildTrend, demoCDI, describeDelta, latestPerModality } from '../services/scoring';
import { AllModalitiesChart, CdiChart, ModalityTrend } from './charts';
import { ModalityIcon } from './ModalityIcon';

/** Shared by the patient Insights page and the clinician patient view. */
export function PatientAnalytics({ data }: { data: Assessment[] }) {
  const trend = buildTrend(data);
  const latest = latestPerModality(data);
  const cdi = demoCDI({ speech: latest.speech?.score, memory: latest.memory?.score, drawing: latest.drawing?.score, reaction: latest.reaction?.score });
  const baseCdi = trend.length ? Math.round(trend.slice(0, 3).reduce((s, p) => s + p.cdi, 0) / Math.min(3, trend.length)) : null;

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-bold text-lg">Illustrative CDI</h2>
            <p className="text-sm text-ink-500 mt-0.5 max-w-lg">A simple average of the latest four modality scores, shown for demonstration. It is not a validated index or a clinical score.</p>
          </div>
          <div className="flex gap-6 text-right">
            <div><p className="text-[11px] uppercase tracking-wide text-ink-500">Baseline</p><p className="text-2xl font-extrabold font-display">{baseCdi ?? '–'}</p></div>
            <div><p className="text-[11px] uppercase tracking-wide text-ink-500">Latest</p><p className="text-2xl font-extrabold font-display text-brand-700">{cdi ?? '–'}</p></div>
          </div>
        </div>
        <div className="mt-4"><CdiChart data={trend} height={260} /></div>
      </div>

      <div className="card p-6">
        <h2 className="font-bold text-lg">All modalities</h2>
        <p className="text-sm text-ink-500 mt-0.5">Per-session scores over time.</p>
        <div className="mt-4"><AllModalitiesChart data={trend} /></div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {MODALITIES.map((m) => {
          const base = baselineFor(data, m.id);
          const l = latest[m.id];
          const delta = l && base !== null ? l.score - base : 0;
          const d = describeDelta(delta);
          const Icon = d.tone === 'up' ? ArrowUpRight : d.tone === 'down' ? ArrowDownRight : Minus;
          return (
            <div key={m.id} className="card p-5">
              <div className="flex items-center gap-3">
                <ModalityIcon modality={m.id as Modality} />
                <div className="flex-1">
                  <p className="font-bold">{m.title}</p>
                  <p className="text-xs text-ink-500">Baseline {base ?? '–'} · Latest {l?.score ?? '–'}</p>
                </div>
                <span className="chip" style={{ background: MODALITY_COLORS[m.id] + '1a', color: MODALITY_COLORS[m.id] }}>
                  <Icon size={12} /> {delta > 0 ? '+' : ''}{delta}
                </span>
              </div>
              <div className="mt-3"><ModalityTrend data={trend} modality={m.id} baseline={base} height={170} /></div>
              <p className="text-xs text-ink-500 mt-1">{d.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
