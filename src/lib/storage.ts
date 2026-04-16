import { demoClients, demoCredits, demoSettings, demoTransactions } from './demoData';
import type { AppSettingsRecord, ClientRecord, CreditRequestRecord, DashboardMetrics, TransactionRecord } from './types';

const keys = {
  clients: 'muice_clients_v2',
  transactions: 'muice_transactions_v2',
  credits: 'muice_credits_v2',
  settings: 'muice_settings_v2'
};

const hasWindow = typeof window !== 'undefined';

function read<T>(key: string, fallback: T): T {
  if (!hasWindow) return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) {
    window.localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (!hasWindow) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getClients() {
  return read<ClientRecord[]>(keys.clients, demoClients).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function saveClient(client: ClientRecord) {
  const clients = getClients();
  const idx = clients.findIndex((c) => c.id === client.id);
  if (idx >= 0) clients[idx] = client; else clients.unshift(client);
  write(keys.clients, clients);
  return client;
}

export function getClient(id: string) {
  return getClients().find((client) => client.id === id) ?? null;
}

export function getTransactions() {
  return read<TransactionRecord[]>(keys.transactions, demoTransactions).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function saveTransaction(tx: TransactionRecord) {
  const rows = getTransactions();
  rows.unshift(tx);
  write(keys.transactions, rows);
  return tx;
}

export function getCredits() {
  return read<CreditRequestRecord[]>(keys.credits, demoCredits).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function saveCredit(credit: CreditRequestRecord) {
  const rows = getCredits();
  rows.unshift(credit);
  write(keys.credits, rows);
  return credit;
}

export function getSettings() {
  return read<AppSettingsRecord>(keys.settings, demoSettings);
}

export function saveSettings(settings: AppSettingsRecord) {
  write(keys.settings, settings);
  return settings;
}

export function computeMetrics(): DashboardMetrics {
  const clients = getClients();
  const credits = getCredits();
  const tx = getTransactions();
  const totalDeposits = tx.filter((row) => row.transaction_type === 'deposit').reduce((sum, row) => sum + Number(row.amount), 0);
  const totalWithdrawals = tx.filter((row) => row.transaction_type === 'withdrawal').reduce((sum, row) => sum + Number(row.amount), 0);

  return {
    clients: clients.length,
    pendingKyc: clients.filter((row) => row.kyc_status === 'pending').length,
    validatedKyc: clients.filter((row) => row.kyc_status === 'validated').length,
    pendingCredits: credits.filter((row) => row.status === 'pending').length,
    totalSavings: totalDeposits - totalWithdrawals,
    totalDeposits,
    totalWithdrawals
  };
}

export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
