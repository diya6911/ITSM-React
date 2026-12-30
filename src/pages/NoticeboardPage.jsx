import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function NoticeboardPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        kicker="STAY INFORMED"
        title="Notice Board"
        desc="Important updates, reminders and announcements from your ITSM team."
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
          <h2>Noticeboard Legacy Module</h2>
          <span className="pill">Pending next migration step</span>
        </div>
        <p style={{ color: '#657596', fontSize: '13px', margin: 0 }}>
          Noticeboard legacy route migration is queued pending Dashboard review.
        </p>
      </section>
    </>
  );
}
