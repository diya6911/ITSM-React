export const DEMO_USER = {
  name: '',
  email: '',
  role: '',
};

export const ACCOUNT_OPTIONS = ['All Accounts'];

export const REPORT_DATA_OPTIONS = [
  'Total Tickets',
  'Open Tickets',
  'Closed Tickets',
  'Pending Tickets',
  'Ticket Trends',
];

export const PRIORITY_CONFIG = [
  { label: 'Critical', color: '#dc4b4b' },
  { label: 'High', color: '#f39b27' },
  { label: 'Medium', color: '#3477f6' },
  { label: 'Low', color: '#24b77c' },
];

export const REQUEST_CATEGORIES = [
  'Application Support',
  'ERP Support',
  'Hardware',
  'Network',
  'Access & Security',
  'Email & Collaboration',
];

export const REQUEST_SUBCATEGORIES = {
  'Application Support': ['Application Error', 'Performance', 'Installation'],
  'ERP Support': ['Login', 'Transaction Issue', 'Data Correction'],
  Hardware: ['Laptop', 'Desktop', 'Printer', 'Peripheral'],
  Network: ['VPN', 'Wi-Fi', 'Connectivity'],
  'Access & Security': ['Account Access', 'Password Reset', 'Permission'],
  'Email & Collaboration': ['Outlook', 'Teams', 'Mailbox'],
};

export const CI_OPTIONS = [];

export function isOpenTicket(ticket) {
  return ['Open', 'Pending', 'Pending with Agent'].includes(ticket.status);
}

export function isClosedTicket(ticket) {
  return ['Closed', 'Resolved'].includes(ticket.status);
}

export function isDraftTicket(ticket) {
  return ticket.status === 'Draft';
}
