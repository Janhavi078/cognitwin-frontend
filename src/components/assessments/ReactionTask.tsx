import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactionFeatures } from '../../types';
import { ProgressBar } from '../ui';

const TRIALS = 5;
type State = 'ready' | 'waiting' | 'go' | 'early' | 'result';

export default function ReactionTask({ onComplete }: { onComplete: (f: ReactionFeatures, sec: number) => void }) {
  const [state, setState] = useState<State>('ready');
  const [trial, setTrial] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [early, setEarly] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const startedAt = useRef(Date.now());
  const goAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const arm = useCallback(() => {
    setState('waiting');
    timer.current = setTimeout(() => {
      goAt.current = performance.now();
      setState('go');
    }, 1200 + Math.random() * 2400);
  }, []);

  const finish = (t: number[], e: number) => {
    const mean = t.reduce((a, b) => a + b, 0) / t.length;
    const sorted = [...t].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const variability = Math.sqrt(t.reduce((s, x) => s + (x - mean) ** 2, 0) / t.length);
    onComplete(
      { meanMs: Math.round(mean), medianMs: Math.round(median), variabilityMs: Math.round(variability), lapses: e + t.filter((x) => x > 600).length },
      (Date.now() - startedAt.current) / 1000,
    );
  };

  const tap = () => {
    if (state === 'ready') return arm();
    if (state === 'waiting') {
      clearTimeout(timer.current);
      setEarly((e) => e + 1);
      setState('early');
      return;
    }
    if (state === 'early') return arm();
    if (state === 'go') {
      const rt = Math.round(performance.now() - goAt.current);
      const t = [...times, rt];
      setTimes(t);
      setLast(rt);
      setTrial(t.length);
      if (t.length >= TRIALS) {
        setState('result');
        setTimeout(() => finish(t, early), 900);
      } else setState('result');
      return;
    }
    if (state === 'result' && trial < TRIALS) arm();
  };

  const look = {
    ready: { bg: 'bg-brand-600', title: 'Tap to start', sub: 'Trial 1 of 5' },
    waiting: { bg: 'bg-rose-500', title: 'Wait for green…', sub: 'Do not tap yet' },
    go: { bg: 'bg-emerald-500', title: 'TAP NOW!', sub: '' },
    early: { bg: 'bg-amber-500', title: 'Too early', sub: 'Tap to try this trial again' },
    result: { bg: 'bg-sky2-500', title: last !== null ? `${last} ms` : '', sub: trial >= TRIALS ? 'Finishing…' : 'Tap for the next trial' },
  }[state];

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-semibold text-ink-500 mb-2">
        <span>Trial {Math.min(trial + (state === 'result' ? 0 : 1), TRIALS)} of {TRIALS}</span>
        <span>{early} early tap{early === 1 ? '' : 's'}</span>
      </div>
      <ProgressBar value={(trial / TRIALS) * 100} />
      <button
        onPointerDown={tap}
        className={`${look.bg} mt-5 w-full h-[55vh] min-h-[320px] rounded-3xl text-white grid place-items-center select-none touch-none transition-colors duration-100 shadow-lift`}
        aria-live="polite"
      >
        <span>
          <span className="block text-4xl md:text-5xl font-extrabold font-display">{look.title}</span>
          {look.sub && <span className="block mt-2 text-white/85 text-sm">{look.sub}</span>}
        </span>
      </button>
      {times.length > 0 && (
        <div className="flex gap-2 mt-4 flex-wrap">
          {times.map((t, i) => <span key={i} className="chip bg-white border border-ink-200 text-ink-700">T{i + 1}: {t} ms</span>)}
        </div>
      )}
    </div>
  );
}
