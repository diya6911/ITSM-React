import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function ProfilePage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        kicker="MY ACCOUNT"
        title="Profile"
        desc="View your account details and manage your session."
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
          <h2>Profile Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          Profile module migration is queued pending Dashboard review.
        </p>
      </section>
    </>
  );
}
