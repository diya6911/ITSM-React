import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function FeedbackPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        kicker="YOUR VOICE MATTERS"
        title="Feedback"
        desc="Help us improve the iHelpDesk experience."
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
          <h2>Feedback Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          Feedback module migration is queued pending Dashboard review.
        </p>
      </section>
    </>
  );
}
