import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, Users } from 'lucide-react';
import type { Patient } from '../../types';
import { clinicianApi } from '../../services/api';
import { DemoNotice, EmptyState, PageHeader, Spinner, StatusChip, fmtDate } from '../../components/ui';

export default function ClinicianList() {
  const [patients, setPatients] = useState<Patient[] | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    void clinicianApi.patients().then(setPatients);
  }, []);

  const shown = useMemo(() => (patients ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase())), [patients, q]);

  if (!patients) return <Spinner label="Loading patients" />;

  return (
    <>
      <PageHeader title="Patients" subtitle="Demo profiles shared with you. Observations are non-diagnostic." />
      <div className="relative max-w-sm mb-5">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input className="input pl-10" placeholder="Search patients" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search patients" />
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={<Users />} title="No patients found" text="Try a different search term." />
      ) : (
        <div className="grid gap-3">
          {shown.map((p) => (
            <Link key={p.id} to={`/clinician/${p.id}`} className="card p-4 md:p-5 flex items-center gap-4 hover:shadow-lift hover:-translate-y-0.5 transition animate-fadeUp">
              <span className="grid place-items-center h-12 w-12 rounded-full bg-brand-100 text-brand-700 font-bold">{p.initials}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold">{p.name}</p>
                <p className="text-xs text-ink-500">Age {p.age} · Last assessment {p.lastAssessment ? fmtDate(p.lastAssessment) : '–'}</p>
              </div>
              <StatusChip status={p.status} />
              <ChevronRight size={18} className="text-ink-400" />
            </Link>
          ))}
        </div>
      )}
      <div className="mt-8"><DemoNotice>All patients here are fictional demo profiles generated for this presentation.</DemoNotice></div>
    </>
  );
}
