import { useCallback, useEffect, useState } from 'react';
import type { Assessment } from '../types';
import { assessmentApi, clinicianApi } from '../services/api';

/** Loads assessments for a patient (own data for patients, any patient for clinicians). */
export function useAssessments(patientId: string | undefined, asClinician = false) {
  const [data, setData] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!patientId) return;
    setLoading(true);
    const list = asClinician ? await clinicianApi.assessmentsFor(patientId) : await assessmentApi.list(patientId);
    setData(list);
    setLoading(false);
  }, [patientId, asClinician]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, reload };
}
