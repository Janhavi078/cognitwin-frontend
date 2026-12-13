import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, PlayCircle, Stethoscope, User as UserIcon } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import type { Role, User } from '../types';

export default function Auth() {
  const { login, register, demoLogin } = useAuth();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<Role>('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const route = (u: User) => {
    if (u.role === 'patient' && !u.onboarded) return nav('/onboarding');
    nav(loc.state?.from && u.role === 'patient' ? loc.state.from : u.role === 'clinician' ? '/clinician' : '/dashboard');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'register' && name.trim().length < 2) return setError('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    try {
      const u = mode === 'login' ? await login(email, password) : await register(name.trim(), email, password, role);
      route(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const demo = async (r: Role) => {
    setBusy(true);
    route(await demoLogin(r));
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-brand-700 via-brand-600 to-sky2-500 text-white p-12">
        <Logo className="[&_span]:!text-white [&_span_span]:!text-white/80" />
        <div>
          <h2 className="text-4xl font-extrabold leading-tight">Small check-ins.<br />A clearer long-term picture.</h2>
          <p className="mt-4 text-white/80 max-w-md">Track speech, memory, drawing and reaction time against your own baseline, privately.</p>
        </div>
        <p className="text-xs text-white/70">Non-diagnostic prototype. Demonstration data only.</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fadeUp">
          <Link to="/" className="md:hidden block mb-8"><Logo /></Link>
          <h1 className="text-3xl font-extrabold">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="text-ink-500 text-sm mt-1.5">{mode === 'login' ? 'Log in to continue your check-ins.' : 'It takes less than a minute.'}</p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['patient', 'Individual', UserIcon],
                    ['clinician', 'Clinician', Stethoscope],
                  ] as const).map(([r, label, Icon]) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setRole(r)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${role === r ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-ink-200 text-ink-500 hover:bg-ink-100'}`}
                    >
                      <Icon size={16} /> {label}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="label" htmlFor="name">Full name</label>
                  <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Asha Verma" autoComplete="name" />
                </div>
              </>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="pw">Password</label>
              <input id="pw" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            </div>
            {error && <p role="alert" className="text-sm text-rose-600 bg-rose-50 rounded-lg px-3 py-2">{error}</p>}
            <button className="btn-primary w-full py-3" disabled={busy}>
              {busy && <Loader2 size={16} className="animate-spin" />} {mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>

          <p className="text-sm text-ink-500 mt-4 text-center">
            {mode === 'login' ? "New to CogniTwin? " : 'Already have an account? '}
            <button className="font-semibold text-brand-700 hover:underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </p>

          <div className="my-6 flex items-center gap-3 text-xs text-ink-400"><span className="h-px flex-1 bg-ink-200" /> or explore instantly <span className="h-px flex-1 bg-ink-200" /></div>
          <div className="grid sm:grid-cols-2 gap-3">
            <button disabled={busy} onClick={() => demo('patient')} className="btn-secondary"><PlayCircle size={16} /> Demo: Individual</button>
            <button disabled={busy} onClick={() => demo('clinician')} className="btn-secondary"><Stethoscope size={16} /> Demo: Clinician</button>
          </div>
          <p className="text-[11px] text-ink-400 mt-4 text-center">Demo accounts are stored only in this browser. No backend is contacted.</p>
        </div>
      </div>
    </div>
  );
}
