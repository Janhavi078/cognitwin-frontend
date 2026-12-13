import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, LogOut, RotateCcw, ShieldCheck, Smartphone } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { assessmentApi } from '../services/api';
import { storage } from '../services/storage';
import { PageHeader } from '../components/ui';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [name, setName] = useState(user?.name ?? '');
  const [age, setAge] = useState(user?.age ? String(user.age) : '');
  const [language, setLanguage] = useState(user?.language ?? 'English');
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(window.matchMedia('(display-mode: standalone)').matches);

  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as InstallEvent);
    };
    const done = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', h);
    window.addEventListener('appinstalled', done);
    return () => {
      window.removeEventListener('beforeinstallprompt', h);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast('Please enter your name', 'error');
    await updateProfile({ name: name.trim(), age: age ? Number(age) : undefined, language });
    toast('Profile updated');
  };

  const reset = async () => {
    if (!window.confirm('Reset all demo assessment data in this browser back to the original seeded data?')) return;
    await assessmentApi.resetDemoData();
    toast('Demo data reset');
  };

  const wipe = () => {
    if (!window.confirm('Delete ALL CogniTwin data stored in this browser, including accounts?')) return;
    storage.clearAll();
    logout();
    nav('/');
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Profile, privacy and installation." />
      <div className="grid lg:grid-cols-2 gap-5">
        <form onSubmit={save} className="card p-6 space-y-4">
          <h2 className="font-bold text-lg">Profile</h2>
          <div><label className="label" htmlFor="sn">Name</label><input id="sn" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="label" htmlFor="se">Email</label><input id="se" className="input bg-ink-100/60" value={user?.email} disabled /></div>
          {user?.role === 'patient' && (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="sa">Age</label><input id="sa" inputMode="numeric" className="input" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 3))} /></div>
              <div>
                <label className="label" htmlFor="sl">Language</label>
                <select id="sl" className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                  {['English', 'Hindi', 'Marathi', 'Tamil', 'Bengali', 'Other'].map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>
          )}
          <button className="btn-primary">Save changes</button>
        </form>

        <div className="card p-6">
          <h2 className="font-bold text-lg flex items-center gap-2"><ShieldCheck size={18} className="text-brand-600" /> Privacy information</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-ink-700 list-disc pl-5">
            <li>CogniTwin is <b>non-diagnostic</b> and not a medical device.</li>
            <li>Only derived measures are intended to be stored. Raw audio and drawings are not retained.</li>
            <li>This demo keeps everything in your browser's LocalStorage. No server is contacted.</li>
            <li>In production the app talks only to a secured backend gateway, never directly to the AI engine, and no secrets exist in frontend code.</li>
            <li>You choose whether to share results with a clinician.</li>
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="font-bold text-lg flex items-center gap-2"><Smartphone size={18} className="text-brand-600" /> Install as an app</h2>
          {installed ? (
            <p className="text-sm text-emerald-700 mt-3">CogniTwin is installed on this device.</p>
          ) : installEvt ? (
            <button className="btn-primary mt-4" onClick={() => installEvt.prompt()}><Download size={16} /> Install CogniTwin</button>
          ) : (
            <p className="text-sm text-ink-500 mt-3">Use the steps below. An Install button appears here automatically on supported browsers.</p>
          )}
          <ol className="mt-4 space-y-2 text-sm text-ink-700 list-decimal pl-5">
            <li><b>Chrome / Edge (desktop):</b> click the install icon in the address bar, then Install.</li>
            <li><b>Android Chrome:</b> menu (⋮) → Add to Home screen → Install.</li>
            <li><b>iPhone Safari:</b> Share → Add to Home Screen.</li>
          </ol>
          <p className="text-xs text-ink-400 mt-3">Installation requires HTTPS or localhost, and works from the production build (npm run preview).</p>
        </div>

        <div className="card p-6">
          <h2 className="font-bold text-lg">Demo controls</h2>
          <p className="text-sm text-ink-500 mt-1">Useful before a presentation.</p>
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <button className="btn-secondary" onClick={reset}><RotateCcw size={16} /> Reset demo data</button>
            <button className="btn-secondary" onClick={() => { logout(); nav('/'); }}><LogOut size={16} /> Log out</button>
          </div>
          <button className="mt-4 text-xs font-semibold text-rose-600 hover:underline" onClick={wipe}>Delete all data stored in this browser</button>
        </div>
      </div>
    </>
  );
}
