import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function ReportsPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        kicker="ANALYTICS"
        title="ITSM Reports Dashboard"
        desc="Monitor ticket activity, trends and support performance."
        action={
          <button
            type="button"
            className="outline btn-small"
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </button>
        }
      />
      <section className="panel">
        <div className="panel-head">
          <h2>Reports Legacy Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          Reports legacy route migration is queued pending Dashboard review.
        </p>
      </section>
    </>
  );
}
