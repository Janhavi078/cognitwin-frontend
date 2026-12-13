import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarClock, Database, EyeOff, LineChart, Lock, PlayCircle, ShieldCheck, Smartphone, Sparkles, Stethoscope } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ModalityIcon } from '../components/ModalityIcon';
import { MODALITIES } from '../data/modalities';
import { useAuth } from '../hooks/useAuth';

export default function Landing() {
  const { user, demoLogin } = useAuth();
  const nav = useNavigate();
  const goDemo = async () => {
    const u = await demoLogin('patient');
    nav(u.role === 'clinician' ? '/clinician' : '/dashboard');
  };
  const home = user ? (user.role === 'clinician' ? '/clinician' : '/dashboard') : '/auth';

  const steps = [
    { icon: CalendarClock, title: 'Take short check-ins', text: 'Four quick, game-like tasks of a few minutes each, whenever it suits you.' },
    { icon: Database, title: 'Build your personal baseline', text: 'CogniTwin learns what is typical for you, not for a population average.' },
    { icon: LineChart, title: 'See change over time', text: 'Trends across speech, memory, drawing and reaction highlight meaningful shifts.' },
    { icon: Stethoscope, title: 'Share with your clinician', text: 'Give your care team a clear longitudinal picture to inform a conversation.' },
  ];

  return (
    <div className="min-h-screen">
      <header className="max-w-6xl mx-auto flex items-center justify-between px-5 py-5">
        <Logo />
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-ink-500">
          <a href="#how" className="hover:text-ink-900">How it works</a>
          <a href="#modalities" className="hover:text-ink-900">Assessments</a>
          <a href="#privacy" className="hover:text-ink-900">Privacy</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/auth" className="btn-ghost hidden sm:inline-flex">Log in</Link>
          <Link to={home} className="btn-primary">{user ? 'Open app' : 'Get started'}</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-10 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-2 gap-12 items-center">
        <div className="animate-fadeUp">
          <span className="chip bg-brand-50 text-brand-700 border border-brand-100">
            <Sparkles size={14} /> Non-diagnostic · Privacy-first
          </span>
          <h1 className="mt-5 text-4xl md:text-6xl font-extrabold leading-[1.05]">
            Your cognitive health,
            <span className="block bg-gradient-to-r from-brand-600 to-sky2-500 bg-clip-text text-transparent">tracked over time.</span>
          </h1>
          <p className="mt-5 text-lg text-ink-500 max-w-xl">
            CogniTwin is a privacy-preserving, multimodal platform that follows changes in speech, memory, drawing and reaction time, so subtle shifts become visible long before they become worries.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/auth" className="btn-primary px-6 py-3 text-base">Get started <ArrowRight size={18} /></Link>
            <button onClick={goDemo} className="btn-secondary px-6 py-3 text-base"><PlayCircle size={18} /> Try demo mode</button>
          </div>
          <p className="mt-4 text-xs text-ink-400">CogniTwin does not diagnose any condition. It supports conversations with healthcare professionals.</p>
        </div>

        {/* Hero card mock */}
        <div className="relative animate-fadeUp" style={{ animationDelay: '.1s' }}>
          <div className="absolute -inset-6 bg-gradient-to-tr from-brand-200/50 to-sky-200/40 blur-3xl rounded-full" />
          <div className="relative card p-6 shadow-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-ink-500">Illustrative CDI · demo</p>
                <p className="text-4xl font-extrabold font-display mt-1">78</p>
              </div>
              <span className="chip bg-emerald-50 text-emerald-700">Within personal range</span>
            </div>
            <svg viewBox="0 0 300 100" className="w-full mt-4" aria-hidden>
              <defs>
                <linearGradient id="hf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#7f68fb" stopOpacity=".3" />
                  <stop offset="1" stopColor="#7f68fb" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 60 C30 50 50 70 80 55 S130 30 160 42 S220 62 250 40 S290 30 300 34 V100 H0Z" fill="url(#hf)" />
              <path d="M0 60 C30 50 50 70 80 55 S130 30 160 42 S220 62 250 40 S290 30 300 34" fill="none" stroke="#6d5efc" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="grid grid-cols-4 gap-2 mt-4">
              {MODALITIES.map((m) => (
                <div key={m.id} className="rounded-xl bg-ink-100/60 p-2.5 text-center">
                  <div className="flex justify-center"><ModalityIcon modality={m.id} size={16} /></div>
                  <p className="text-[11px] font-semibold mt-1.5">{m.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-3xl md:text-4xl font-extrabold text-center">How it works</h2>
        <p className="text-center text-ink-500 mt-3 max-w-xl mx-auto">A simple routine that turns small, regular check-ins into a meaningful longitudinal picture.</p>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <div key={s.title} className="card p-6 hover:shadow-lift transition-shadow">
              <div className="flex items-center justify-between">
                <span className="grid place-items-center h-11 w-11 rounded-2xl bg-brand-50 text-brand-600"><s.icon size={20} /></span>
                <span className="text-3xl font-display font-extrabold text-ink-200">0{i + 1}</span>
              </div>
              <h3 className="mt-4 font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-ink-500">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Modalities */}
      <section id="modalities" className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-3xl md:text-4xl font-extrabold text-center">Four modalities, one picture</h2>
        <p className="text-center text-ink-500 mt-3 max-w-xl mx-auto">Different tasks capture different aspects of everyday cognition. Together they are more informative than any one alone.</p>
        <div className="mt-10 grid sm:grid-cols-2 gap-5">
          {MODALITIES.map((m) => (
            <div key={m.id} className="card p-6 flex gap-4 hover:shadow-lift transition-shadow">
              <ModalityIcon modality={m.id} size={24} />
              <div>
                <h3 className="font-bold text-lg">{m.title}</h3>
                <p className="text-sm text-ink-500 mt-1">{m.blurb}</p>
                <p className="text-xs text-ink-400 mt-3">About {m.minutes} min</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy */}
      <section id="privacy" className="max-w-6xl mx-auto px-5 py-16">
        <div className="rounded-3xl bg-ink-900 text-white p-8 md:p-14 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
          <div className="relative grid md:grid-cols-2 gap-10 items-center">
            <div>
              <span className="chip bg-white/10 text-white"><ShieldCheck size={14} /> Privacy-first architecture</span>
              <h2 className="text-3xl md:text-4xl font-extrabold mt-4">Built so your raw data stays yours.</h2>
              <p className="text-white/70 mt-4">Cognitive data is deeply personal. CogniTwin is designed around data minimisation from the first line of code.</p>
            </div>
            <ul className="space-y-4">
              {[
                { i: EyeOff, t: 'Features, not recordings', d: 'Only derived measures, such as pace or reaction time, are intended to leave the device. Raw audio and drawings are not retained.' },
                { i: Lock, t: 'Gateway-only access', d: 'The app talks to a secured backend gateway. The AI engine is never exposed to the public client.' },
                { i: Smartphone, t: 'You stay in control', d: 'Share with your clinician only when you choose to, and revoke access at any time.' },
              ].map((x) => (
                <li key={x.t} className="flex gap-4">
                  <span className="grid place-items-center h-10 w-10 shrink-0 rounded-xl bg-white/10"><x.i size={18} /></span>
                  <div>
                    <p className="font-semibold">{x.t}</p>
                    <p className="text-sm text-white/65 mt-0.5">{x.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-5 py-16 text-center">
        <h2 className="text-3xl md:text-4xl font-extrabold">Ready to see it in action?</h2>
        <p className="text-ink-500 mt-3">Explore the full product with simulated data. No account or backend needed.</p>
        <div className="mt-7 flex flex-wrap gap-3 justify-center">
          <button onClick={goDemo} className="btn-primary px-6 py-3 text-base"><PlayCircle size={18} /> Launch demo</button>
          <Link to="/auth" className="btn-secondary px-6 py-3 text-base">Create an account</Link>
        </div>
      </section>

      <footer className="border-t border-ink-200/70 py-8 px-5 text-center text-xs text-ink-400">
        <Logo size={22} className="justify-center mb-3" />
        <p className="max-w-2xl mx-auto">CogniTwin is a non-diagnostic research prototype. All numbers shown in this demo are simulated for illustration and are not clinical scores. It is not a medical device.</p>
      </footer>
    </div>
  );
}
