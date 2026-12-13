import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { MODALITIES } from '../../data/modalities';
import { ModalityIcon } from '../../components/ModalityIcon';
import { DemoNotice, PageHeader } from '../../components/ui';

export default function AssessHub() {
  return (
    <>
      <PageHeader title="Start an assessment" subtitle="Choose a task. Each one takes only a few minutes, and you can do them in any order." />
      <div className="grid sm:grid-cols-2 gap-5">
        {MODALITIES.map((m) => (
          <Link key={m.id} to={`/assess/${m.id}`} className="card p-6 hover:shadow-lift hover:-translate-y-0.5 transition group animate-fadeUp">
            <div className="flex items-start justify-between">
              <ModalityIcon modality={m.id} size={26} />
              <span className="chip bg-ink-100 text-ink-500"><Clock size={12} /> ~{m.minutes} min</span>
            </div>
            <h3 className="text-xl font-bold mt-4">{m.title}</h3>
            <p className="text-sm text-ink-500 mt-1.5">{m.blurb}</p>
            <p className="mt-4 text-sm font-semibold text-brand-700 inline-flex items-center gap-1">Begin <ArrowRight size={14} className="group-hover:translate-x-1 transition" /></p>
          </Link>
        ))}
      </div>
      <div className="mt-8"><DemoNotice>Results from these tasks are calculated with simple demonstration formulas in your browser. They are not produced by the CogniTwin AI engine and are not clinical scores.</DemoNotice></div>
    </>
  );
}
