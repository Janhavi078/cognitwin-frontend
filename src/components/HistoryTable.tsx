import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, History as HistoryIcon } from 'lucide-react';
import type { Assessment, Modality } from '../types';
import { MODALITIES } from '../data/modalities';
import { ModalityIcon } from './ModalityIcon';
import { EmptyState, fmtDate } from './ui';
import { AssessmentDetail } from './AssessmentDetail';

/** Date-grouped history with modality filters. Used by patients and clinicians. */
export function HistoryTable({ data, openId }: { data: Assessment[]; openId?: string | null }) {
  const [filter, setFilter] = useState<Modality | 'all'>('all');
  const [selected, setSelected] = useState<Assessment | null>(null);

  useEffect(() => {
    if (openId) setSelected(data.find((a) => a.id === openId) ?? null);
  }, [openId, data]);

  const groups = useMemo(() => {
    const list = data.filter((a) => filter === 'all' || a.modality === filter).sort((a, b) => +new Date(b.date) - +new Date(a.date));
    const map = new Map<string, Assessment[]>();
    list.forEach((a) => {
      const k = a.date.slice(0, 10);
      map.set(k, [...(map.get(k) ?? []), a]);
    });
    return [...map.entries()];
  }, [data, filter]);

  return (
    <>
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {[{ id: 'all', title: 'All' }, ...MODALITIES].map((m) => (
          <button
            key={m.id}
            onClick={() => setFilter(m.id as Modality | 'all')}
            className={`chip !px-4 !py-2 text-sm whitespace-nowrap border transition ${filter === m.id ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-ink-700 border-ink-200 hover:bg-ink-100'}`}
          >
            {m.title}
          </button>
        ))}
      </div>

      {groups.length === 0 ? (
        <div className="mt-4"><EmptyState icon={<HistoryIcon />} title="No records" text="No assessments match this filter." /></div>
      ) : (
        <div className="mt-4 space-y-5">
          {groups.map(([day, items]) => (
            <section key={day}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-2">{fmtDate(day + 'T12:00:00')}</h3>
              <div className="card divide-y divide-ink-100">
                {items.map((a) => (
                  <button key={a.id} onClick={() => setSelected(a)} className="w-full flex items-center gap-4 p-4 text-left hover:bg-ink-100/50 transition">
                    <ModalityIcon modality={a.modality} size={18} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm capitalize">{a.modality}</p>
                      <p className="text-xs text-ink-500">{new Date(a.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}{a.source === 'demo-calc' ? ' · new' : ''}</p>
                    </div>
                    <span className="font-bold">{a.score}</span>
                    <ChevronRight size={16} className="text-ink-400" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      {selected && <AssessmentDetail a={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
