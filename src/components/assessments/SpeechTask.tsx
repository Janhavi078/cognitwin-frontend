import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import type { SpeechFeatures } from '../../types';

const MIN_SEC = 8;
const MAX_SEC = 45;

/**
 * Recording-style interface. For privacy and demo reliability NO audio is captured or uploaded:
 * the timer and a random-but-plausible feature set stand in for the real pipeline,
 * where on-device feature extraction would produce these measures.
 */
export default function SpeechTask({ onComplete }: { onComplete: (f: SpeechFeatures, sec: number) => void }) {
  const [rec, setRec] = useState(false);
  const [sec, setSec] = useState(0);
  const [bars, setBars] = useState<number[]>(Array(28).fill(6));
  const iv = useRef<ReturnType<typeof setInterval>>();
  const wv = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => () => { clearInterval(iv.current); clearInterval(wv.current); }, []);

  const stop = (s = sec) => {
    clearInterval(iv.current);
    clearInterval(wv.current);
    setRec(false);
    const jitter = () => Math.random();
    onComplete(
      {
        wordsPerMin: Math.round(105 + jitter() * 50),
        pauseRatio: +(0.12 + jitter() * 0.16).toFixed(2),
        fillerCount: Math.round(jitter() * 5),
        lexicalDiversity: +(0.5 + jitter() * 0.18).toFixed(2),
      },
      s,
    );
  };

  const start = () => {
    setRec(true);
    setSec(0);
    iv.current = setInterval(() => setSec((s) => s + 1), 1000);
    wv.current = setInterval(() => setBars(Array.from({ length: 28 }, () => 6 + Math.random() * 44)), 120);
  };

  useEffect(() => {
    if (rec && sec >= MAX_SEC) stop(sec);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sec, rec]);

  return (
    <div className="card p-7 text-center">
      <p className="text-xs font-semibold text-ink-500 uppercase tracking-wide">Describe this scene</p>
      <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-50 to-sky-50 border border-brand-100 p-5 text-left">
        <p className="text-sm text-ink-700 leading-relaxed">
          A family is having a picnic in a park on a sunny afternoon. A child is flying a kite near a tree, a dog is running after a ball,
          and two adults are sitting on a blanket with a basket of food. Describe everything you see and what you think is happening.
        </p>
      </div>

      <div className="h-16 flex items-center justify-center gap-1 mt-6" aria-hidden>
        {bars.map((h, i) => <span key={i} className="w-1.5 rounded-full bg-brand-400 transition-all duration-100" style={{ height: rec ? h : 6, opacity: rec ? 1 : 0.35 }} />)}
      </div>
      <p className="font-display font-extrabold text-3xl tabular-nums">{String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</p>
      <p className="text-xs text-ink-400 mt-1">{rec ? (sec < MIN_SEC ? `Keep talking · at least ${MIN_SEC}s` : 'You can stop whenever you are ready') : `Speak for about 30 seconds`}</p>

      <div className="mt-6 flex justify-center">
        {!rec ? (
          <button onClick={start} className="btn-primary h-16 w-16 !rounded-full !p-0" aria-label="Start recording"><Mic size={26} /></button>
        ) : (
          <span className="relative">
            <span className="absolute inset-0 rounded-full bg-rose-400 animate-pulseRing" />
            <button onClick={() => stop()} disabled={sec < MIN_SEC} className="relative btn !rounded-full h-16 w-16 !p-0 bg-rose-500 text-white hover:bg-rose-600" aria-label="Stop recording"><Square size={22} fill="currentColor" /></button>
          </span>
        )}
      </div>
      <p className="text-[11px] text-ink-400 mt-6">Demo build: no audio is recorded or uploaded. Speech measures are simulated to demonstrate the result flow.</p>
    </div>
  );
}
