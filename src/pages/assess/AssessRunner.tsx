import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Loader2, Play } from 'lucide-react';
import type { Assessment, Modality, ModalityResult } from '../../types';
import { MODALITIES, modalityMeta } from '../../data/modalities';
import { ModalityIcon } from '../../components/ModalityIcon';
import { DemoNotice } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { assessmentApi } from '../../services/api';
import { demoScore } from '../../services/scoring';
import { featureEntries } from '../../services/features';
import SpeechTask from '../../components/assessments/SpeechTask';
import MemoryTask from '../../components/assessments/MemoryTask';
import DrawingTask from '../../components/assessments/DrawingTask';
import ReactionTask from '../../components/assessments/ReactionTask';

const INSTRUCTIONS: Record<Modality, string[]> = {
  speech: ['Find a quiet spot and look at the picture description shown.', 'Press record and describe the scene in your own words for about 30 seconds.', 'In this demo, speech features are simulated from the recording time. Your voice is not uploaded.'],
  memory: ['You will see 8 words, one at a time.', 'Study each word. Then they disappear.', 'Type as many words as you can remember before the timer ends.'],
  drawing: ['Use your finger, stylus or mouse.', 'Draw a clock face showing the time ten past eleven.', 'Include the circle, the numbers and both hands. Take your time.'],
  reaction: ['Tap the large area as soon as it turns green.', 'Do not tap while it is red. Early taps are recorded as errors.', 'There are 5 trials in total.'],
};

export default function AssessRunner() {
  const { modality } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [phase, setPhase] = useState<'intro' | 'task' | 'saving' | 'done'>('intro');
  const [result, setResult] = useState<Assessment | null>(null);

  // The same component instance is reused when moving to the next modality, so reset its state.
  useEffect(() => {
    setPhase('intro');
    setResult(null);
  }, [modality]);

  const meta = MODALITIES.find((m) => m.id === modality);
  if (!meta || !user) return <Navigate to="/assess" replace />;
  const m = modalityMeta(meta.id);

  const finish = async (measured: ModalityResult, durationSec: number) => {
    setPhase('saving');
    const a: Assessment = {
      id: `${user.id}-${Date.now()}-${measured.modality}`,
      patientId: user.id,
      date: new Date().toISOString(),
      score: demoScore(measured),
      ...measured,
      source: 'demo-calc',
      durationSec: Math.round(durationSec),
    };
    try {
      await assessmentApi.save(a);
      setResult(a);
      setPhase('done');
      toast('Assessment saved to this browser');
    } catch {
      toast('Could not save the result', 'error');
      setPhase('intro');
    }
  };

  const idx = MODALITIES.findIndex((x) => x.id === m.id);
  const next = MODALITIES[(idx + 1) % MODALITIES.length];

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/assess" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 mb-5"><ArrowLeft size={15} /> All assessments</Link>

      {phase === 'intro' && (
        <div className="card p-7 animate-fadeUp">
          <ModalityIcon modality={m.id} size={28} />
          <h1 className="text-2xl font-extrabold mt-4">{m.title} assessment</h1>
          <p className="text-ink-500 text-sm mt-1.5">{m.blurb}</p>
          <p className="chip bg-ink-100 text-ink-500 mt-3"><Clock size={12} /> About {m.minutes} min</p>
          <ol className="mt-6 space-y-3">
            {INSTRUCTIONS[m.id].map((t, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="grid place-items-center h-6 w-6 shrink-0 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">{i + 1}</span>
                <span className="text-ink-700">{t}</span>
              </li>
            ))}
          </ol>
          <button className="btn-primary w-full mt-7 py-3" onClick={() => setPhase('task')}><Play size={16} /> Begin</button>
        </div>
      )}

      {phase === 'task' && (
        <div className="animate-fadeUp">
          {m.id === 'speech' && <SpeechTask onComplete={(features, s) => finish({ modality: 'speech', features }, s)} />}
          {m.id === 'memory' && <MemoryTask onComplete={(features, s) => finish({ modality: 'memory', features }, s)} />}
          {m.id === 'drawing' && <DrawingTask onComplete={(features, s) => finish({ modality: 'drawing', features }, s)} />}
          {m.id === 'reaction' && <ReactionTask onComplete={(features, s) => finish({ modality: 'reaction', features }, s)} />}
        </div>
      )}

      {phase === 'saving' && (
        <div className="card p-12 text-center animate-fadeUp">
          <Loader2 className="mx-auto animate-spin text-brand-600" size={30} />
          <p className="font-semibold mt-4">Analysing your results…</p>
          <p className="text-xs text-ink-500 mt-1">Demo calculation running locally</p>
        </div>
      )}

      {phase === 'done' && result && (
        <div className="card p-8 text-center animate-fadeUp">
          <span className="mx-auto grid place-items-center h-14 w-14 rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={30} /></span>
          <h1 className="text-2xl font-extrabold mt-4">{m.title} complete</h1>
          <p className="text-ink-500 text-sm mt-1">Your result has been saved to your history.</p>
          <p className="text-6xl font-extrabold font-display mt-6">{result.score}<span className="text-lg text-ink-400 font-semibold"> / 100</span></p>
          <p className="text-xs text-ink-400 mt-1">Illustrative demo score · not a clinical result</p>

          <dl className="mt-6 grid grid-cols-2 gap-3 text-left">
            {featureEntries(result.features).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-ink-100/60 px-3.5 py-2.5">
                <dt className="text-[11px] uppercase tracking-wide text-ink-500">{k.replace(/([A-Z])/g, ' $1')}</dt>
                <dd className="font-bold text-sm">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 text-left"><DemoNotice>Calculated with a simple local demo formula. It is not output from the CogniTwin AI engine.</DemoNotice></div>

          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <button className="btn-primary flex-1" onClick={() => nav(`/assess/${next.id}`, { replace: true })}>Next: {next.title}</button>
            <Link to="/dashboard" className="btn-secondary flex-1">Back to dashboard</Link>
          </div>
        </div>
      )}
    </div>
  );
}
