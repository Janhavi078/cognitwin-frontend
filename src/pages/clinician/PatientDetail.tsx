import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList, FileText, LineChart, User } from 'lucide-react';
import type { Patient } from '../../types';
import { clinicianApi } from '../../services/api';
import { useAssessments } from '../../hooks/useAssessments';
import { DemoNotice, Spinner, StatusChip } from '../../components/ui';
import { PatientAnalytics } from '../../components/PatientAnalytics';
import { HistoryTable } from '../../components/HistoryTable';
import { baselineFor, latestPerModality } from '../../services/scoring';
import { MODALITIES } from '../../data/modalities';

type Tab = 'overview' | 'trends' | 'history';

export default function PatientDetail() {
  const { id } = useParams();
  const [patient, setPatient] = useState<Patient | null | undefined>(undefined);
  const [tab, setTab] = useState<Tab>('overview');
  const { data, loading } = useAssessments(id, true);

  useEffect(() => {
    if (id) void clinicianApi.patient(id).then((p) => setPatient(p ?? null));
  }, [id]);

  if (patient === undefined || loading) return <Spinner label="Loading patient" />;
  if (patient === null)
    return (
      <div className="card p-10 text-center">
        <p className="font-bold">Patient not found</p>
        <Link to="/clinician" className="btn-primary mt-4">Back to patients</Link>
      </div>
    );

  const latest = latestPerModality(data);
  const tabs: { id: Tab; label: string; icon: typeof User }[] = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'trends', label: 'Modality trends', icon: LineChart },
    { id: 'history', label: 'History', icon: ClipboardList },
  ];

  return (
    <>
      <Link to="/clinician" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900 mb-5"><ArrowLeft size={15} /> All patients</Link>
      <div className="flex flex-wrap items-center gap-4 mb-6 animate-fadeUp">
        <span className="grid place-items-center h-14 w-14 rounded-full bg-brand-100 text-brand-700 font-bold text-lg">{patient.initials}</span>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold">{patient.name}</h1>
          <p className="text-sm text-ink-500">Age {patient.age} · {data.length} assessments on record</p>
        </div>
        <StatusChip status={patient.status} />
      </div>

      <div className="flex gap-1 p-1 rounded-xl bg-ink-100 w-full md:w-fit mb-6 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${tab === t.id ? 'bg-white shadow-soft text-ink-900' : 'text-ink-500'}`}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {MODALITIES.map((m) => {
              const base = baselineFor(data, m.id);
              const l = latest[m.id];
              const d = l && base !== null ? l.score - base : 0;
              return (
                <div key={m.id} className="card p-5">
                  <p className="text-xs font-semibold text-ink-500">{m.title}</p>
                  <p className="text-3xl font-extrabold font-display mt-1">{l?.score ?? '–'}</p>
                  <p className="text-xs text-ink-500 mt-1">Baseline {base ?? '–'} · <span className={d <= -3 ? 'text-amber-600 font-semibold' : ''}>{d > 0 ? '+' : ''}{d}</span></p>
                </div>
              );
            })}
          </div>
          <div className="card p-6">
            <h2 className="font-bold flex items-center gap-2"><FileText size={16} /> Non-diagnostic observation</h2>
            <p className="text-sm text-ink-700 mt-2">{patient.note}</p>
            <p className="text-xs text-ink-400 mt-3">Generated for demonstration from the seeded data pattern. This is a descriptive summary of change relative to the individual's own baseline and does not indicate any diagnosis.</p>
          </div>
        </div>
      )}
      {tab === 'trends' && <PatientAnalytics data={data} />}
      {tab === 'history' && <HistoryTable data={data} />}

      <div className="mt-8"><DemoNotice>Fictional patient with demonstration data. Observations are non-diagnostic and values are not clinical scores.</DemoNotice></div>
    </>
  );
}
