import { Link } from 'react-router-dom';
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, ClipboardList, Minus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAssessments } from '../hooks/useAssessments';
import { baselineFor, buildTrend, demoCDI, describeDelta, latestPerModality } from '../services/scoring';
import { CdiChart, Spark } from '../components/charts';
import { DemoNotice, EmptyState, PageHeader, Spinner, fmtDateTime } from '../components/ui';
import { ModalityIcon } from '../components/ModalityIcon';
import { MODALITIES } from '../data/modalities';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading } = useAssessments(user?.id);

  if (loading) return <Spinner label="Loading your dashboard" />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const trend = buildTrend(data);
  const latest = latestPerModality(data);
  const cdi = demoCDI({ speech: latest.speech?.score, memory: latest.memory?.score, drawing: latest.drawing?.score, reaction: latest.reaction?.score });
  const prevCdi = trend.length > 1 ? trend[trend.length - 2].cdi : null;
  const recent = [...data].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 6);

  if (!data.length)
    return (
      <>
        <PageHeader title={`${greeting}, ${user?.name.split(' ')[0]}`} subtitle="Let's capture your first baseline." />
        <EmptyState icon={<ClipboardList />} title="No assessments yet" text="Complete your first check-in to start building your personal baseline." action={<Link to="/assess" className="btn-primary">Start assessment</Link>} />
      </>
    );

  return (
    <>
      <PageHeader
        title={`${greeting}, ${user?.name.split(' ')[0]}`}
        subtitle="Here is how your recent check-ins compare with your personal baseline."
        action={<Link to="/assess" className="btn-primary"><Activity size={16} /> Start assessment</Link>}
      />

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card p-6 lg:col-span-2 animate-fadeUp">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-ink-500 uppercase tracking-wide">Illustrative CDI trend</p>
              <p className="text-sm text-ink-500 mt-1">Cognitive Drift Index · demo composite of four modalities</p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-extrabold font-display leading-none">{cdi ?? '–'}</p>
              {prevCdi !== null && cdi !== null && (
                <p className={`text-xs font-semibold mt-1 inline-flex items-center gap-1 ${cdi - prevCdi >= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {cdi - prevCdi >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {Math.abs(cdi - prevCdi)} vs previous session
                </p>
              )}
            </div>
          </div>
          <div className="mt-4"><CdiChart data={trend} /></div>
        </div>

        <div className="card p-6 animate-fadeUp" style={{ animationDelay: '.05s' }}>
          <p className="text-xs font-semibold text-ink-500 uppercase tracking-wide">Latest assessment</p>
          {recent[0] && (
            <>
              <div className="flex items-center gap-3 mt-4">
                <ModalityIcon modality={recent[0].modality} size={22} />
                <div>
                  <p className="font-bold capitalize">{recent[0].modality}</p>
                  <p className="text-xs text-ink-500">{fmtDateTime(recent[0].date)}</p>
                </div>
              </div>
              <p className="mt-5 text-5xl font-extrabold font-display">{recent[0].score}<span className="text-base text-ink-400 font-semibold"> / 100</span></p>
              <p className="text-xs text-ink-400 mt-1">Demo score, not a clinical result</p>
              <Link to={`/history?open=${recent[0].id}`} className="btn-secondary w-full mt-5">View details <ArrowRight size={14} /></Link>
            </>
          )}
        </div>
      </div>

      <h2 className="text-lg font-bold mt-10 mb-4">Modality performance</h2>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {MODALITIES.map((m) => {
          const l = latest[m.id];
          const base = baselineFor(data, m.id);
          const delta = l && base !== null ? l.score - base : 0;
          const d = describeDelta(delta);
          const Icon = d.tone === 'up' ? ArrowUpRight : d.tone === 'down' ? ArrowDownRight : Minus;
          return (
            <Link key={m.id} to={`/assess/${m.id}`} className="card p-5 hover:shadow-lift hover:-translate-y-0.5 transition group">
              <div className="flex items-center justify-between">
                <ModalityIcon modality={m.id} />
                <span className="text-2xl font-extrabold font-display">{l?.score ?? '–'}</span>
              </div>
              <p className="font-bold mt-3">{m.title}</p>
              <Spark data={trend} modality={m.id} />
              <p className={`text-xs font-semibold inline-flex items-center gap-1 ${d.tone === 'down' ? 'text-amber-600' : d.tone === 'up' ? 'text-emerald-600' : 'text-ink-500'}`}>
                <Icon size={13} /> {d.label}
              </p>
              <p className="text-xs text-brand-700 font-semibold mt-2 opacity-0 group-hover:opacity-100 transition">Take this assessment →</p>
            </Link>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-10 mb-4">
        <h2 className="text-lg font-bold">Recent assessments</h2>
        <Link to="/history" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
      </div>
      <div className="card divide-y divide-ink-100">
        {recent.map((a) => (
          <Link key={a.id} to={`/history?open=${a.id}`} className="flex items-center gap-4 p-4 hover:bg-ink-100/50 transition">
            <ModalityIcon modality={a.modality} size={18} />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm capitalize">{a.modality}</p>
              <p className="text-xs text-ink-500">{fmtDateTime(a.date)}</p>
            </div>
            <span className="font-bold">{a.score}</span>
          </Link>
        ))}
      </div>
      <div className="mt-8"><DemoNotice /></div>
    </>
  );
}
