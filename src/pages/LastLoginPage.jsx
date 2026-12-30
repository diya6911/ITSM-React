import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function LastLoginPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        kicker="ACCOUNT SECURITY"
        title="Last Login"
        desc="Review recent sign-in activity for your account."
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
          <h2>Last Login Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          Last Login module migration is queued pending Dashboard review.
        </p>
      </section>
    </>
  );
}
