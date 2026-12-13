import { useEffect, useMemo, useRef, useState } from 'react';
import type { MemoryFeatures } from '../../types';
import { ProgressBar } from '../ui';
import { Check } from 'lucide-react';

const POOL = ['apple', 'river', 'candle', 'garden', 'violin', 'window', 'bridge', 'pencil', 'orange', 'mirror', 'basket', 'planet', 'ladder', 'cotton', 'anchor', 'forest'];
const SHOW = 8;
const STUDY_MS = 1800;
const RECALL_SEC = 45;

export default function MemoryTask({ onComplete }: { onComplete: (f: MemoryFeatures, sec: number) => void }) {
  const words = useMemo(() => [...POOL].sort(() => Math.random() - 0.5).slice(0, SHOW), []);
  const [phase, setPhase] = useState<'study' | 'recall'>('study');
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(RECALL_SEC);
  const [input, setInput] = useState('');
  const [entered, setEntered] = useState<string[]>([]);
  const started = useRef(Date.now());
  const recallStart = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    if (phase !== 'study') return;
    const t = setTimeout(() => {
      if (i + 1 < words.length) setI(i + 1);
      else {
        recallStart.current = Date.now();
        setPhase('recall');
      }
    }, STUDY_MS);
    return () => clearTimeout(t);
  }, [phase, i, words.length]);

  const submit = (list: string[]) => {
    if (done.current) return;
    done.current = true;
    const correct = list.filter((w) => words.includes(w)).length;
    onComplete(
      { immediateRecall: correct, wordsShown: SHOW, intrusions: list.length - correct, recallTimeSec: Math.round((Date.now() - recallStart.current) / 1000) },
      (Date.now() - started.current) / 1000,
    );
  };

  useEffect(() => {
    if (phase !== 'recall') return;
    if (left <= 0) return submit(entered);
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left]);

  const add = () => {
    const w = input.trim().toLowerCase();
    setInput('');
    if (w && !entered.includes(w)) setEntered([...entered, w]);
  };

  if (phase === 'study')
    return (
      <div className="card p-8 text-center">
        <p className="text-xs font-semibold text-ink-500">Memorise · word {i + 1} of {SHOW}</p>
        <div className="mt-3"><ProgressBar value={((i + 1) / SHOW) * 100} /></div>
        <p key={i} className="animate-fadeUp text-5xl md:text-6xl font-extrabold font-display text-brand-700 py-16">{words[i]}</p>
        <p className="text-xs text-ink-400">Words will disappear. Try to remember them all.</p>
      </div>
    );

  return (
    <div className="card p-7">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-lg">Recall the words</h2>
        <span className={`chip ${left <= 10 ? 'bg-rose-50 text-rose-700' : 'bg-brand-50 text-brand-700'}`}>{left}s left</span>
      </div>
      <div className="mt-3"><ProgressBar value={(left / RECALL_SEC) * 100} /></div>
      <form className="flex gap-2 mt-5" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input autoFocus className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a word and press Enter" autoCapitalize="none" autoComplete="off" />
        <button className="btn-primary" type="submit">Add</button>
      </form>
      <div className="flex flex-wrap gap-2 mt-4 min-h-[40px]">
        {entered.map((w) => (
          <button key={w} onClick={() => setEntered(entered.filter((x) => x !== w))} className="chip bg-brand-50 text-brand-700 hover:bg-brand-100" title="Remove">{w} ×</button>
        ))}
        {!entered.length && <span className="text-sm text-ink-400">Your words will appear here.</span>}
      </div>
      <button className="btn-primary w-full mt-6" onClick={() => submit(entered)}><Check size={16} /> I'm finished ({entered.length} word{entered.length === 1 ? '' : 's'})</button>
    </div>
  );
}
