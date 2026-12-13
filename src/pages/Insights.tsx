import { Link } from 'react-router-dom';
import { LineChart } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAssessments } from '../hooks/useAssessments';
import { DemoNotice, EmptyState, PageHeader, Spinner } from '../components/ui';
import { PatientAnalytics } from '../components/PatientAnalytics';

export default function Insights() {
  const { user } = useAuth();
  const { data, loading } = useAssessments(user?.id);
  if (loading) return <Spinner label="Loading insights" />;

  return (
    <>
      <PageHeader title="Insights" subtitle="Longitudinal view of how each modality compares with your own baseline." />
      <div className="mb-6">
        <DemoNotice>
          These charts use <b>demonstration data</b> and simple illustrative arithmetic. They are not clinical scores, are not output from the CogniTwin AI engine, and must not be used to draw medical conclusions.
        </DemoNotice>
      </div>
      {data.length ? (
        <PatientAnalytics data={data} />
      ) : (
        <EmptyState icon={<LineChart />} title="Nothing to chart yet" text="Complete a few assessments to see trends against your baseline." action={<Link to="/assess" className="btn-primary">Start assessment</Link>} />
      )}
    </>
  );
}
