import { createContext, useCallback, useContext, useState } from 'react';
import { readStoredJSON, writeStoredJSON } from '../utils/storage';

const RULES_STORAGE_KEY = 'ihelpdeskReportingRules';
const REQUESTS_STORAGE_KEY = 'ihelpdeskRequests';

const AppDataContext = createContext(null);

function loadStoredRequests() {
  const saved = readStoredJSON(REQUESTS_STORAGE_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (t) =>
      t &&
      t.id &&
      t.formType !== 'Demonstration' &&
      t.external !== 'Demonstration'
  );
}

export function AppDataProvider({ children }) {
  const [tickets, setTickets] = useState(loadStoredRequests);
  const [selectedAccount, setSelectedAccount] = useState('All Accounts');
  const [reportPeriod, setReportPeriod] = useState('Daily');
  const [ticketFilter, setTicketFilter] = useState('all');
  const [reportingRules, setReportingRules] = useState(() => {
    const saved = readStoredJSON(RULES_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const persistRequests = useCallback((nextTickets) => {
    const requests = nextTickets.filter((t) => t.formType === 'Internal' || t.formType === 'External' || t.status === 'Draft');
    writeStoredJSON(REQUESTS_STORAGE_KEY, requests);
  }, []);

  const saveRequest = useCallback((ticket) => {
    setTickets((prev) => {
      const idx = prev.findIndex((t) => t.id === ticket.id);
      const next = idx >= 0 ? prev.map((t) => (t.id === ticket.id ? ticket : t)) : [ticket, ...prev];
      persistRequests(next);
      return next;
    });
  }, [persistRequests]);

  const saveReportingRule = useCallback((ruleObj, isEdit) => {
    setReportingRules((prev) => {
      const next = isEdit
        ? prev.map((x) => (x.id === ruleObj.id ? ruleObj : x))
        : [...prev, ruleObj];
      writeStoredJSON(RULES_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const toggleReportingRule = useCallback((id) => {
    setReportingRules((prev) => {
      const next = prev.map((r) =>
        r.id === id ? { ...r, active: !r.active } : r
      );
      writeStoredJSON(RULES_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const deleteReportingRule = useCallback((id) => {
    setReportingRules((prev) => {
      const next = prev.filter((r) => r.id !== id);
      writeStoredJSON(RULES_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const accountTickets =
    selectedAccount === 'All Accounts'
      ? tickets
      : tickets.filter((t) => t.account === selectedAccount);

  return (
    <AppDataContext.Provider
      value={{
        tickets,
        accountTickets,
        selectedAccount,
        setSelectedAccount,
        reportPeriod,
        setReportPeriod,
        ticketFilter,
        setTicketFilter,
        reportingRules,
        saveReportingRule,
        toggleReportingRule,
        deleteReportingRule,
        saveRequest,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
