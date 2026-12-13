import { X } from 'lucide-react';
import type { Assessment } from '../types';
import { featureEntries } from '../services/features';
import { ModalityIcon } from './ModalityIcon';
import { fmtDateTime } from './ui';

const LABELS: Record<string, string> = {
  wordsPerMin: 'Words per minute', pauseRatio: 'Pause ratio', fillerCount: 'Filler words', lexicalDiversity: 'Lexical diversity',
  immediateRecall: 'Words recalled', wordsShown: 'Words shown', intrusions: 'Intrusions', recallTimeSec: 'Recall time (s)',
  strokeCount: 'Strokes', steadiness: 'Stroke steadiness', closureGap: 'Closure gap', symmetry: 'Symmetry',
  meanMs: 'Mean reaction (ms)', medianMs: 'Median reaction (ms)', variabilityMs: 'Variability (ms)', lapses: 'Lapses / errors',
};

const SOURCE: Record<Assessment['source'], string> = {
  seed: 'Seeded demonstration data',
  'demo-calc': 'Demo calculation (local, illustrative)',
  'ai-engine': 'AI engine analysis',
};

export function AssessmentDetail({ a, onClose }: { a: Assessment; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-ink-900/40 backdrop-blur-sm p-0 md:p-6" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bg-white w-full md:max-w-lg rounded-t-3xl md:rounded-3xl p-6 shadow-lift max-h-[90vh] overflow-y-auto animate-fadeUp" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <ModalityIcon modality={a.modality} size={22} />
            <div>
              <h3 className="font-bold text-lg capitalize">{a.modality} assessment</h3>
              <p className="text-xs text-ink-500">{fmtDateTime(a.date)}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-ink-100"><X size={18} /></button>
        </div>
        <p className="mt-5 text-5xl font-extrabold font-display">{a.score}<span className="text-base text-ink-400 font-semibold"> / 100</span></p>
        <p className="text-xs text-ink-400">Demo score · not a clinical result</p>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          {featureEntries(a.features).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-ink-100/60 px-3.5 py-2.5">
              <dt className="text-[11px] uppercase tracking-wide text-ink-500">{LABELS[k] ?? k}</dt>
              <dd className="font-bold text-sm">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 text-xs text-ink-500 space-y-1">
          {a.durationSec !== undefined && <p>Duration: {a.durationSec}s</p>}
          <p>Source: {SOURCE[a.source]}</p>
        </div>
      </div>
    </div>
  );
}
