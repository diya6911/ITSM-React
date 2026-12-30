import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { useAppData } from '../context/AppDataContext';
import { CI_OPTIONS, isClosedTicket, isOpenTicket } from '../data/constants';

export default function TicketListPage() {
  const navigate = useNavigate();
  const { tickets, ticketFilter, selectedAccount, setSelectedAccount, accountTickets } = useAppData();
  const accountOptions = useMemo(() => {
    const names = new Set(tickets.map((t) => t.account).filter((a) => a && a !== 'Internal'));
    if (selectedAccount && selectedAccount !== 'All Accounts') names.add(selectedAccount);
    return ['All Accounts', ...Array.from(names).sort()];
  }, [tickets, selectedAccount]);
  const [query, setQuery] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);

  const baseRows = useMemo(() => accountTickets.filter((t) => {
    if (ticketFilter === 'all') return true;
    if (ticketFilter === 'open') return isOpenTicket(t);
    if (ticketFilter === 'closed') return isClosedTicket(t);
    if (ticketFilter.startsWith('priority:')) return t.priority === ticketFilter.split(':')[1];
    return true;
  }), [accountTickets, ticketFilter]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return baseRows;
    return baseRows.filter((t) => Object.values(t).join(' ').toLowerCase().includes(q));
  }, [baseRows, query]);

  const title =
    ticketFilter === 'all' ? 'All Tickets' :
    ticketFilter === 'open' ? 'Open Tickets' :
    ticketFilter === 'closed' ? 'Closed Tickets' :
    ticketFilter.startsWith('priority:') ? `Priority: ${ticketFilter.split(':')[1]}` : 'Ticket Listing';

  const selectedCi = selectedTicket ? CI_OPTIONS.find((c) => c.id === selectedTicket.ciId) : null;

  return (
    <>
      <PageHeader
        kicker="TICKET MANAGEMENT"
        title={title}
        desc={`Showing ${rows.length} of ${baseRows.length} tickets for ${selectedAccount}.`}
        action={<button type="button" className="outline btn-small" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>}
      />
      <section className="panel">
        <div className="panel-head">
          <h2>{title} <span className="pill">{rows.length} records</span></h2>
          <select className="account-select" value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)}>
            {accountOptions.map((account) => (
              <option key={account} value={account}>{account}</option>
            ))}
          </select>
        </div>
        <input className="field" placeholder="Search ticket ID, subject, requester, category..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Ticket ID</th><th>Subject</th><th>Requester</th><th>Category</th><th>Priority</th><th>Assigned Agent</th><th>Status</th><th>Created Date</th></tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} onClick={() => setSelectedTicket(t)} style={{ cursor: 'pointer' }}>
                  <td><b>{t.id}</b></td>
                  <td>{t.subject}</td>
                  <td>{t.requester || t.name}</td>
                  <td>{t.category || t.service}</td>
                  <td>{t.priority}</td>
                  <td>{t.assigned}</td>
                  <td><span className={`tag ${isClosedTicket(t) ? 'green' : ''}`}>{t.status}</span></td>
                  <td>{t.created}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan="8" className="empty">No matching tickets.</td></tr>}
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
                ['Priority', selectedTicket.priority || 'Medium'],
                ['Assigned Agent', selectedTicket.assigned],
                ['Status', selectedTicket.status],
                ['Created', selectedTicket.created],
                ['Linked CI', selectedCi ? `${selectedCi.id} - ${selectedCi.name}` : (selectedTicket.ciId || '—')],
              ].map(([label, value]) => (
                <div className="profile-row" key={label}><span style={{ width: '110px', color: '#657596', fontSize: '12px' }}>{label}</span><b style={{ fontSize: '13px' }}>{value}</b></div>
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
