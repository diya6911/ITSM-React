import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import ReportingRuleModal from '../components/ReportingRuleModal';
import { useAppData } from '../context/AppDataContext';
import {
  isClosedTicket,
  isOpenTicket,
  PRIORITY_CONFIG,
} from '../data/constants';

const PERIODS = ['Daily', 'Weekly', 'Monthly'];

const TREND_SERIES = {
  Daily: {
    values: [0, 0, 0, 0, 0, 0, 0],
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  Weekly: {
    values: [0, 0, 0, 0, 0, 0, 0],
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
  },
  Monthly: {
    values: [0, 0, 0, 0],
    labels: ['Month 1', 'Month 2', 'Month 3', 'Month 4'],
  },
};

export default function DashboardPage({ onShowToast }) {
  const navigate = useNavigate();
  const {
    accountTickets,
    selectedAccount,
    reportPeriod,
    setReportPeriod,
    setTicketFilter,
    reportingRules,
    saveReportingRule,
    toggleReportingRule,
    deleteReportingRule,
  } = useAppData();

  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);

  const total = accountTickets.length;
  const open = accountTickets.filter(isOpenTicket).length;
  const closed = accountTickets.filter(isClosedTicket).length;
  const pending = accountTickets.filter((t) =>
    t.status.includes('Pending')
  ).length;

  const priorityCounts = PRIORITY_CONFIG.map((item) => ({
    ...item,
    count: accountTickets.filter((t) => t.priority === item.label).length,
  }));

  const sum = total || 1;
  let currentPct = 0;
  const donutStops = priorityCounts
    .map((item) => {
      const start = currentPct;
      currentPct += (item.count / sum) * 100;
      return `${item.color} ${start}% ${currentPct}%`;
    })
    .join(',');

  const activeSeries = TREND_SERIES[reportPeriod] || TREND_SERIES.Daily;
  const trend = activeSeries.values;
  const labs = activeSeries.labels;
  const maxTrend = Math.max(...trend);

  const pct = (n) => (total ? ((n / total) * 100).toFixed(0) : 0);

  const handleOpenTicketList = (filterKey) => {
    setTicketFilter(filterKey);
    navigate('/ticketlist');
  };

  const handleInteractiveKeyDown = (filterKey) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleOpenTicketList(filterKey);
    }
  };

  const openRulesModal = (ruleId = null) => {
    const found = ruleId
      ? reportingRules.find((x) => x.id === ruleId) || null
      : null;
    setEditingRule(found);
    setRulesModalOpen(true);
  };

  const handleSaveRule = (ruleObj, isEdit) => {
    saveReportingRule(ruleObj, isEdit);
    setRulesModalOpen(false);
    setEditingRule(null);
    onShowToast(
      `Reporting rule saved. ${
        ruleObj.active
          ? 'Rule is active in prototype simulation.'
          : 'Rule saved as inactive.'
      }`
    );
  };

  const handleToggleRule = (id) => {
    toggleReportingRule(id);
    onShowToast('Reporting rule status updated.');
  };

  const handleDeleteRule = (id) => {
    if (window.confirm('Delete this reporting rule?')) {
      deleteReportingRule(id);
      onShowToast('Reporting rule deleted.');
    }
  };

  return (
    <>
      <PageHeader
        kicker="ACCOUNT INTELLIGENCE"
        title="Account-Based Reporting Dashboard"
        desc="Monitor client ticket activity and configure scheduled, account-specific reporting."
        action={
          <div className="account-toolbar">
            <button
              type="button"
              className="primary rule-btn"
              onClick={() => openRulesModal(null)}
            >
              ⚙ &nbsp; Set Rules
            </button>
          </div>
        }
      />

      <div className="stats dashboard-kpis">
        <div
          className="stat interactive"
          role="button"
          tabIndex={0}
          onClick={() => handleOpenTicketList('all')}
          onKeyDown={handleInteractiveKeyDown('all')}
        >
          <div className="stat-icon">▣</div>
          <div>
            <small>Total Tickets</small>
            <strong>{total}</strong>
            <small>View all tickets →</small>
          </div>
        </div>

        <div
          className="stat interactive"
          role="button"
          tabIndex={0}
          onClick={() => handleOpenTicketList('open')}
          onKeyDown={handleInteractiveKeyDown('open')}
        >
          <div className="stat-icon">◷</div>
          <div>
            <small>Open Tickets</small>
            <strong>{open}</strong>
            <small>Open and pending →</small>
          </div>
        </div>

        <div
          className="stat interactive"
          role="button"
          tabIndex={0}
          onClick={() => handleOpenTicketList('closed')}
          onKeyDown={handleInteractiveKeyDown('closed')}
        >
          <div className="stat-icon">✓</div>
          <div>
            <small>Closed Tickets</small>
            <strong>{closed}</strong>
            <small>Successfully closed →</small>
          </div>
        </div>

        <div className="stat">
          <div className="stat-icon">◌</div>
          <div>
            <small>Pending Tickets</small>
            <strong>{pending}</strong>
            <small>Awaiting action</small>
          </div>
        </div>
      </div>

      <div className="grid2">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Ticket Activity Trend</h2>
              <small>New and resolved tickets · {selectedAccount}</small>
            </div>
            <div className="period-tabs">
              {PERIODS.map((period) => (
                <button
                  key={period}
                  type="button"
                  className={reportPeriod === period ? 'active' : ''}
                  onClick={() => setReportPeriod(period)}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="chart-bars">
            {trend.map((v, i) => (
              <div className="chart-col" key={labs[i]}>
                <div
                  className="bar"
                  style={{
                    height: `${Math.max(5, (v / maxTrend) * 145)}px`,
                    background: '#2458e8',
                  }}
                />
                <div
                  className="bar alt"
                  style={{
                    height: `${Math.max(
                      4,
                      (trend[(i + 2) % trend.length] / maxTrend) * 100
                    )}px`,
                  }}
                />
                <small>{labs[i]}</small>
              </div>
            ))}
          </div>

          <div className="legend">
            <span>
              <i className="dot" />
              New tickets
            </span>
            <span>
              <i className="dot" style={{ background: '#b8ccfa' }} />
              Resolved tickets
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Ticket Priority Distribution</h2>
              <small>Current ticket priority mix</small>
            </div>
            <span className="pill">{total} tickets</span>
          </div>

          <div className="donut-wrap">
            <div
              className="account-donut"
              style={{ background: `conic-gradient(${donutStops})` }}
            >
              <strong>
                {total}
                <small>Total Tickets</small>
              </strong>
            </div>

            <div className="chart-legend">
              {priorityCounts.map((item) => (
                <span
                  key={item.label}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleOpenTicketList(`priority:${item.label}`)}
                  onKeyDown={handleInteractiveKeyDown(
                    `priority:${item.label}`
                  )}
                >
                  <i style={{ background: item.color }} />
                  {item.label} <b>{item.count}</b> ({pct(item.count)}%)
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Account Reporting Rules</h2>
            <small>
              Manage scheduled report generation and recipient access
            </small>
          </div>
          <button
            type="button"
            className="outline btn-small"
            onClick={() => openRulesModal(null)}
          >
            Manage Rules ({reportingRules.length})
          </button>
        </div>

        {reportingRules.length ? (
          <div className="rule-list">
            {reportingRules.map((rule) => (
              <div className="rule-item" key={rule.id}>
                <div>
                  <strong>
                    {rule.account} · {rule.frequency} report
                  </strong>
                  <small>
                    {rule.recipients} · {rule.schedule} ·{' '}
                    {(rule.data || []).join(', ')}
                  </small>
                  <small>
                    Prototype simulation:{' '}
                    {rule.active
                      ? 'Rule active — next run is simulated'
                      : 'Rule paused — no reports will be generated'}
                  </small>
                </div>
                <div className="rule-actions">
                  <span
                    className={rule.active ? 'status-active' : 'status-paused'}
                  >
                    {rule.active ? 'Active' : 'Paused'}
                  </span>
                  <button
                    type="button"
                    onClick={() => openRulesModal(rule.id)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleRule(rule.id)}
                  >
                    {rule.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRule(rule.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">
            ⚙
            <br />
            No reporting rules configured for this workspace yet.
            <br />
            <button
              type="button"
              className="outline btn-small"
              onClick={() => openRulesModal(null)}
            >
              Create your first rule
            </button>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Account Snapshot</h2>
            <small>Summary for {selectedAccount}</small>
          </div>
          <span className="pill">{selectedAccount}</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Account</th>
                <th>Total Tickets</th>
                <th>Open</th>
                <th>Closed</th>
                <th>Pending</th>
                <th>Closure Rate</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <b>{selectedAccount}</b>
                </td>
                <td>{total}</td>
                <td>{open}</td>
                <td>{closed}</td>
                <td>{pending}</td>
                <td>{`${total ? ((closed / total) * 100).toFixed(1) : 0}%`}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <ReportingRuleModal
        isOpen={rulesModalOpen}
        editingRule={editingRule}
        defaultAccount={selectedAccount}
        onSave={handleSaveRule}
        onClose={() => {
          setRulesModalOpen(false);
          setEditingRule(null);
        }}
        onShowToast={onShowToast}
      />
    </>
  );
}
