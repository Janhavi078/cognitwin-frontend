import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAssessments } from '../hooks/useAssessments';
import { EmptyState, PageHeader, Spinner } from '../components/ui';
import { HistoryTable } from '../components/HistoryTable';

export default function History() {
  const { user } = useAuth();
  const { data, loading } = useAssessments(user?.id);
  const [params] = useSearchParams();

  if (loading) return <Spinner label="Loading history" />;
  return (
    <>
      <PageHeader title="Assessment history" subtitle={`${data.length} records · filter by modality or open one for detail.`} />
      {data.length ? (
        <HistoryTable data={data} openId={params.get('open')} />
      ) : (
        <EmptyState icon={<ClipboardList />} title="No history yet" text="Your completed assessments will be listed here." action={<Link to="/assess" className="btn-primary">Start assessment</Link>} />
      )}
    </>
  );
}
