import { useEffect, useState } from 'react';
import { ACCOUNT_OPTIONS, REPORT_DATA_OPTIONS } from '../data/constants';
import Modal from './Modal';

const MONTHLY_DAYS = [
  '1st day of month',
  '5th day of month',
  '15th day of month',
  'Last day of month',
];

const WEEK_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export default function ReportingRuleModal({
  isOpen,
  editingRule,
  defaultAccount,
  onSave,
  onClose,
  onShowToast,
}) {
  const [account, setAccount] = useState(defaultAccount);
  const [frequency, setFrequency] = useState('Daily');
  const [dataFields, setDataFields] = useState([
    'Total Tickets',
    'Open Tickets',
    'Closed Tickets',
  ]);
  const [recipients, setRecipients] = useState('');
  const [time, setTime] = useState('09:00');
  const [schedule, setSchedule] = useState('Monday');
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    if (editingRule) {
      const freq = editingRule.frequency || 'Daily';
      const opts = freq === 'Monthly' ? MONTHLY_DAYS : WEEK_DAYS;
      setAccount(editingRule.account || defaultAccount);
      setFrequency(freq);
      setDataFields(
        Array.isArray(editingRule.data) && editingRule.data.length
          ? editingRule.data
          : ['Total Tickets', 'Open Tickets', 'Closed Tickets']
      );
      setRecipients(editingRule.recipients || '');
      setTime(editingRule.time || '09:00');
      setSchedule(
        opts.includes(editingRule.schedule) ? editingRule.schedule : opts[0]
      );
      setActive(editingRule.active !== false);
    } else {
      setAccount(defaultAccount);
      setFrequency('Daily');
      setDataFields(['Total Tickets', 'Open Tickets', 'Closed Tickets']);
      setRecipients('');
      setTime('09:00');
      setSchedule('Monday');
      setActive(true);
    }
  }, [isOpen, editingRule, defaultAccount]);

  const scheduleOptions =
    frequency === 'Monthly' ? MONTHLY_DAYS : WEEK_DAYS;

  const handleFrequencyChange = (nextFreq) => {
    setFrequency(nextFreq);
    const opts = nextFreq === 'Monthly' ? MONTHLY_DAYS : WEEK_DAYS;
    if (!opts.includes(schedule)) {
      setSchedule(opts[0]);
    }
  };

  const toggleDataField = (field) => {
    setDataFields((prev) =>
      prev.includes(field) ? prev.filter((x) => x !== field) : [...prev, field]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!dataFields.length) {
      onShowToast('Select at least one report data field.');
      return;
    }

    const ruleObj = {
      id: editingRule?.id || `rule${Date.now()}`,
      account,
      frequency,
      data: dataFields,
      recipients: recipients.trim(),
      schedule,
      time,
      active,
    };

    onSave(ruleObj, Boolean(editingRule));
  };

  return (
    <Modal isOpen={isOpen} wide onClose={onClose}>
      <div className="eyebrow">REPORT AUTOMATION</div>
      <h3>
        {editingRule ? 'Edit Reporting Rule' : 'Set Up Account Reporting'}
      </h3>
      <p style={{ color: '#657596', fontSize: '13px', marginTop: '-4px' }}>
        Configure an account-specific report and its authorized recipients.
      </p>

      <form id="ruleForm" className="formgrid" onSubmit={handleSubmit}>
        <div className="formrow">
          <label htmlFor="ruleAccount">Account Name *</label>
          <select
            className="field"
            id="ruleAccount"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
          >
            {ACCOUNT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="formrow">
          <label htmlFor="ruleFrequency">Reporting Frequency *</label>
          <select
            className="field"
            id="ruleFrequency"
            value={frequency}
            onChange={(e) => handleFrequencyChange(e.target.value)}
          >
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
        </div>

        <div className="formrow full">
          <label>Report Data *</label>
          <div className="feedback-options">
            {REPORT_DATA_OPTIONS.map((item) => (
              <label
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  border: '1px solid #dce5f5',
                  borderRadius: '9px',
                  padding: '9px 11px',
                  fontSize: '12px',
                }}
              >
                <input
                  type="checkbox"
                  name="reportData"
                  value={item}
                  checked={dataFields.includes(item)}
                  onChange={() => toggleDataField(item)}
                />
                {item}
              </label>
            ))}
          </div>
        </div>

        <div className="formrow full">
          <label htmlFor="ruleRecipients">Authorized Recipient(s) *</label>
          <input
            className="field"
            id="ruleRecipients"
            type="text"
            placeholder="client@example.com, manager@example.com"
            value={recipients}
            onChange={(e) => setRecipients(e.target.value)}
            required
          />
          <small style={{ color: '#657596' }}>
            Separate multiple email addresses with commas. Only listed
            recipients are included in this rule.
          </small>
        </div>

        <div className="formrow">
          <label htmlFor="ruleTime">Report Time *</label>
          <input
            className="field"
            id="ruleTime"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />
        </div>

        <div className="formrow">
          <label htmlFor="ruleDay">Schedule Day</label>
          <select
            className="field"
            id="ruleDay"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
          >
            {scheduleOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="formrow full">
          <label style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="checkbox"
              id="ruleActive"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />{' '}
            Activate this reporting rule
          </label>
        </div>

        <div
          className="formrow full"
          style={{
            background: '#f4f7ff',
            borderRadius: '10px',
            padding: '12px',
            color: '#536789',
            fontSize: '11px',
            lineHeight: 1.5,
          }}
        >
          ⓘ Prototype mode: saving activates the rule configuration and displays
          its status. Actual background scheduling and email delivery are not
          connected in this demo.
        </div>

        <div className="formrow full">
          <button className="primary" type="submit">
            {editingRule ? 'Save Changes' : 'Save & Activate Rule'}
          </button>{' '}
          <button type="button" className="outline" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
