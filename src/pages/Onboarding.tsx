import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ProgressBar } from '../components/ui';
import { useAuth } from '../hooks/useAuth';

export default function Onboarding() {
  const { user, updateProfile } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState<string>(user?.age ? String(user.age) : '');
  const [education, setEducation] = useState(user?.education ?? '');
  const [language, setLanguage] = useState(user?.language ?? 'English');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);

  const total = 3;
  const canNext = step === 0 ? Number(age) >= 18 && Number(age) <= 110 : step === 1 ? !!education : consent;

  const finish = async () => {
    setBusy(true);
    await updateProfile({ age: Number(age), education, language, onboarded: true });
    nav('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-5 py-8">
      <Logo />
      <div className="w-full max-w-lg mt-10 animate-fadeUp">
        <p className="text-xs font-semibold text-ink-500 mb-2">Step {step + 1} of {total}</p>
        <ProgressBar value={((step + 1) / total) * 100} />
        <div className="card p-7 mt-6">
          {step === 0 && (
            <>
              <h1 className="text-2xl font-extrabold">Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}</h1>
              <p className="text-sm text-ink-500 mt-1.5">A few details help us interpret your results against a relevant context.</p>
              <label className="label mt-6" htmlFor="age">Your age</label>
              <input id="age" inputMode="numeric" className="input" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="e.g. 64" />
              <p className="text-xs text-ink-400 mt-1.5">You must be 18 or older.</p>
              <label className="label mt-5" htmlFor="lang">Preferred language</label>
              <select id="lang" className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {['English', 'Hindi', 'Marathi', 'Tamil', 'Bengali', 'Other'].map((l) => <option key={l}>{l}</option>)}
              </select>
            </>
          )}
          {step === 1 && (
            <>
              <h1 className="text-2xl font-extrabold">Education</h1>
              <p className="text-sm text-ink-500 mt-1.5">Education level can influence how some tasks are performed.</p>
              <div className="mt-5 grid gap-2">
                {['School', 'Undergraduate degree', 'Postgraduate degree', 'Prefer not to say'].map((o) => (
                  <button key={o} onClick={() => setEducation(o)} className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold text-left transition ${education === o ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-ink-200 hover:bg-ink-100'}`}>
                    {o} {education === o && <Check size={16} />}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <span className="grid place-items-center h-11 w-11 rounded-2xl bg-brand-50 text-brand-600"><ShieldCheck size={22} /></span>
              <h1 className="text-2xl font-extrabold mt-4">Your privacy</h1>
              <ul className="mt-3 space-y-2 text-sm text-ink-700 list-disc pl-5">
                <li>CogniTwin is <b>non-diagnostic</b>. It shows changes over time and never provides a diagnosis.</li>
                <li>Only derived measures are intended to be stored, not raw audio or drawings.</li>
                <li>In this demo, everything stays in your browser.</li>
              </ul>
              <label className="mt-5 flex items-start gap-3 rounded-xl border border-ink-200 p-4 cursor-pointer">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span className="text-sm">I understand CogniTwin is not a medical device and consent to my assessment measures being stored as described.</span>
              </label>
            </>
          )}
        </div>
        <div className="flex justify-between mt-5">
          <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Back</button>
          {step < total - 1 ? (
            <button className="btn-primary" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue <ArrowRight size={16} /></button>
          ) : (
            <button className="btn-primary" disabled={!canNext || busy} onClick={finish}>Finish setup <Check size={16} /></button>
          )}
        </div>
      </div>
    </div>
  );
}
