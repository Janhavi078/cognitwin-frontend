import { useEffect, useRef, useState } from 'react';
import { Check, Eraser } from 'lucide-react';
import type { DrawingFeatures } from '../../types';

interface Pt { x: number; y: number; t: number }

export default function DrawingTask({ onComplete }: { onComplete: (f: DrawingFeatures, sec: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Pt[][]>([]);
  const current = useRef<Pt[] | null>(null);
  const started = useRef(Date.now());
  const [count, setCount] = useState(0);

  const paint = () => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#4a3bb3';
    [...strokes.current, ...(current.current ? [current.current] : [])].forEach((s) => {
      ctx.beginPath();
      s.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    });
  };

  useEffect(() => {
    const c = canvas.current!;
    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = r.width * dpr;
      c.height = r.height * dpr;
      const ctx = c.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const pos = (e: React.PointerEvent): Pt => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  };

  const down = (e: React.PointerEvent) => {
    canvas.current!.setPointerCapture(e.pointerId);
    current.current = [pos(e)];
    paint();
  };
  const move = (e: React.PointerEvent) => {
    if (!current.current) return;
    current.current.push(pos(e));
    paint();
  };
  const up = () => {
    if (!current.current) return;
    if (current.current.length > 2) strokes.current.push(current.current);
    current.current = null;
    setCount(strokes.current.length);
    paint();
  };

  const clear = () => {
    strokes.current = [];
    setCount(0);
    paint();
  };

  const submit = () => {
    const all = strokes.current;
    const pts = all.flat();
    // Steadiness: inverse of speed variability. Closure gap: distance between first and last point of the longest stroke.
    const speeds: number[] = [];
    all.forEach((s) => {
      for (let i = 1; i < s.length; i++) {
        const dt = Math.max(1, s[i].t - s[i - 1].t);
        speeds.push(Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y) / dt);
      }
    });
    const mean = speeds.reduce((a, b) => a + b, 0) / Math.max(1, speeds.length);
    const sd = Math.sqrt(speeds.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, speeds.length));
    const steadiness = Math.max(0.2, Math.min(0.98, 1 - (sd / Math.max(mean, 0.01)) * 0.35));
    const longest = [...all].sort((a, b) => b.length - a.length)[0] ?? [];
    let gap = 0.3;
    if (longest.length > 5) {
      const a = longest[0], b = longest[longest.length - 1];
      const xs = longest.map((p) => p.x), ys = longest.map((p) => p.y);
      const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
      gap = Math.min(0.4, Math.hypot(a.x - b.x, a.y - b.y) / size);
    }
    let symmetry = 0.5;
    if (pts.length) {
      const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
      const left = pts.filter((p) => p.x < cx).length;
      symmetry = Math.min(0.98, 1 - Math.abs(left / pts.length - 0.5) * 1.6);
    }
    onComplete(
      { strokeCount: all.length, steadiness: +steadiness.toFixed(2), closureGap: +gap.toFixed(2), symmetry: +symmetry.toFixed(2) },
      (Date.now() - started.current) / 1000,
    );
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="font-bold">Draw a clock showing ten past eleven</h2>
          <p className="text-xs text-ink-500">Include the circle, numbers and both hands.</p>
        </div>
        <span className="chip bg-brand-50 text-brand-700">{count} stroke{count === 1 ? '' : 's'}</span>
      </div>
      <canvas
        ref={canvas}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="w-full h-[55vh] min-h-[320px] max-h-[520px] rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/30 touch-none cursor-crosshair"
        aria-label="Drawing canvas"
      />
      <div className="flex gap-3 mt-4">
        <button className="btn-secondary" onClick={clear} disabled={!count}><Eraser size={16} /> Clear</button>
        <button className="btn-primary flex-1" onClick={submit} disabled={count < 2}><Check size={16} /> Submit drawing</button>
      </div>
      {count < 2 && <p className="text-xs text-ink-400 mt-2">Draw at least two strokes to submit.</p>}
      <p className="text-[11px] text-ink-400 mt-3">Your drawing stays on this device. Only summary measures such as stroke steadiness are kept.</p>
    </div>
  );
}
