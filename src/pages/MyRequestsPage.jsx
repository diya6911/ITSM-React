import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { useAppData } from '../context/AppDataContext';
import { CI_OPTIONS, isClosedTicket, isDraftTicket } from '../data/constants';

export default function MyRequestsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tickets } = useAppData();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    const q = location.state?.searchQuery;
    if (typeof q === 'string') setQuery(q);
  }, [location.state]);

  const myTickets = useMemo(() => {
    // demo: show all user-created/submitted/draft + demonstration tickets as "my requests" view
    return tickets;
  }, [tickets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return myTickets.filter((t) => {
      const statusOk =
        statusFilter === 'All Statuses' ||
        (statusFilter === 'Draft' && isDraftTicket(t)) ||
        (statusFilter === 'Open' && (t.status === 'Open' || t.status === 'Pending with Agent' || t.status === 'Pending')) ||
        (statusFilter === 'Closed' && isClosedTicket(t)) ||
        t.status === statusFilter;
      if (!statusOk) return false;
      if (!q) return true;
      const hay = [t.id, t.subject, t.service, t.category, t.status, t.priority, t.requester, t.name].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [myTickets, query, statusFilter]);

  const selectedCi = selectedTicket ? CI_OPTIONS.find((c) => c.id === selectedTicket.ciId) : null;

  return (
    <>
      <PageHeader
        kicker="REQUEST MANAGEMENT"
        title="My Requests"
        desc="View, search and follow up on requests you have raised."
        action={<button type="button" className="primary btn-small" onClick={() => navigate('/create')}>+ Create Request</button>}
      />
      <section className="panel">
        <div className="panel-head">
          <h2>All My Requests</h2>
          <select className="pill" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>All Statuses</option>
            <option>Open</option>
            <option>Pending with Agent</option>
            <option>Closed</option>
            <option>Draft</option>
          </select>
        </div>
        <input className="field" id="ticketSearch" placeholder="Search by ticket number, subject or service..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket #</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Assigned</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} onClick={() => setSelectedTicket(t)} style={{ cursor: 'pointer' }}>
                  <td><b>{t.id}</b></td>
                  <td>{t.subject}</td>
                  <td>{t.category || t.service}</td>
                  <td>{t.priority || 'Medium'}</td>
                  <td><span className={`tag ${isClosedTicket(t) ? 'green' : isDraftTicket(t) ? '' : ''}`}>{t.status}</span></td>
                  <td>{t.created}</td>
                  <td>{t.assigned || 'Support Queue'}</td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan="7" className="empty">No matching requests.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal isOpen={Boolean(selectedTicket)} wide onClose={() => setSelectedTicket(null)}>
        {selectedTicket && (
          <>
            <div className="eyebrow">REQUEST DETAILS</div>
            <h3>{selectedTicket.id}</h3>
            <p style={{ fontSize: '16px', fontWeight: 700 }}>{selectedTicket.subject}</p>
            <div className="formgrid">
              {[
                ['Requester', selectedTicket.requester || selectedTicket.name],
                ['Request Type', selectedTicket.formType || '-'],
                ['Category', selectedTicket.category || selectedTicket.service],
                ['Subcategory', selectedTicket.subcategory || '—'],
                ['Priority', selectedTicket.priority || 'Medium'],
                ['Assigned Agent', selectedTicket.assigned || 'Support Queue'],
                ['Status', selectedTicket.status],
                ['Created', selectedTicket.created],
                ['Linked CI', selectedCi ? `${selectedCi.id} - ${selectedCi.name}` : (selectedTicket.ciId || '—')],
              ].map(([label, value]) => (
                <div className="profile-row" key={label}>
                  <span style={{ width: '110px', color: '#657596', fontSize: '12px' }}>{label}</span>
                  <b style={{ fontSize: '13px' }}>{value}</b>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '13px', color: '#526482', lineHeight: 1.6 }}><b>Description:</b><br />{selectedTicket.description || 'No additional description recorded.'}</p>
            <p style={{ fontSize: '12px', color: '#657596' }}>Attachment: {selectedTicket.attachment || 'None'}</p>
            <button type="button" className="primary" onClick={() => setSelectedTicket(null)}>Close</button>
          </>
        )}
      </Modal>
    </>
  );
}
