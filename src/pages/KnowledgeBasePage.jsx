import { useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function KnowledgeBasePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchQuery = location.state?.searchQuery;

  return (
    <>
      <PageHeader
        kicker="SELF-SERVICE SUPPORT"
        title="Knowledge Base"
        desc="Browse practical IT guides and troubleshooting steps to resolve common issues independently."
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
          <h2>Knowledge Base Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          Knowledge Base module migration is queued pending Dashboard review.
          {searchQuery ? ` Search query received: "${searchQuery}".` : ''}
        </p>
      </section>
    </>
  );
}
