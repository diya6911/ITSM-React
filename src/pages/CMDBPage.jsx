import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function CMDBPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        kicker="IT ASSET MANAGEMENT"
        title="Configuration Management Database"
        desc="Centralized view of configuration items, ownership, support and relationships."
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
          <h2>CMDB Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          CMDB module migration is queued pending Dashboard review.
        </p>
      </section>
    </>
  );
}
