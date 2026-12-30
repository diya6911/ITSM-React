import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function DirectoryPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        kicker="PEOPLE & TEAMS"
        title="Directory"
        desc="Find the right team or support contact."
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
          <h2>Directory Legacy Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          Directory legacy route migration is queued pending Dashboard review.
        </p>
      </section>
    </>
  );
}
