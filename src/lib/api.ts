import { supabase } from './supabase';
import { isDemoMode } from './env';
import { demoClients, demoCredits, demoSettings, demoTransactions } from './demoData';
import type { AppRole, AppSettingsRecord, ClientRecord, CreditRequestRecord, DashboardMetrics, TransactionRecord } from './types';

const keys = {
  clients: 'muice_clients_v3',
  transactions: 'muice_transactions_v3',
  credits: 'muice_credits_v3',
  settings: 'muice_settings_v3'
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
  window.dispatchEvent(new Event('storage'));
}

function localClients() { return read<ClientRecord[]>(keys.clients, demoClients).sort((a, b) => b.created_at.localeCompare(a.created_at)); }
function localTransactions() { return read<TransactionRecord[]>(keys.transactions, demoTransactions).sort((a, b) => b.created_at.localeCompare(a.created_at)); }
function localCredits() { return read<CreditRequestRecord[]>(keys.credits, demoCredits).sort((a, b) => b.created_at.localeCompare(a.created_at)); }
function localSettings() { return read<AppSettingsRecord>(keys.settings, demoSettings); }

export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function uploadKycFile(file: File, pathPrefix: string) {
  if (isDemoMode) {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${pathPrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('kyc-documents').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('kyc-documents').getPublicUrl(path);
  return data.publicUrl;
}

export async function listClients() {
  if (isDemoMode) return localClients();
  const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as ClientRecord[];
}

export async function getClientById(id: string) {
  if (isDemoMode) return localClients().find((c) => c.id === id) ?? null;
  const { data, error } = await supabase.from('clients').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return (data as ClientRecord | null) ?? null;
}

export async function createClient(client: ClientRecord) {
  if (isDemoMode) {
    const rows = localClients();
    rows.unshift(client);
    write(keys.clients, rows);
    return client;
  }
  const { data, error } = await supabase.from('clients').insert(client).select().single();
  if (error) throw error;

  if (client.validation_channel === 'email' && client.email) {
    await supabase.functions.invoke('send-welcome-email', {
      body: {
        fullName: client.full_name,
        email: client.email,
        phone: client.phone,
        validationChannel: client.validation_channel
      }
    }).catch(() => null);
  }
  return data as ClientRecord;
}

export async function updateClient(client: ClientRecord) {
  if (isDemoMode) {
    const rows = localClients();
    const idx = rows.findIndex((c) => c.id === client.id);
    if (idx >= 0) rows[idx] = client; else rows.unshift(client);
    write(keys.clients, rows);
    return client;
  }
  const { data, error } = await supabase.from('clients').update(client).eq('id', client.id).select().single();
  if (error) throw error;
  return data as ClientRecord;
}

export async function listTransactions() {
  if (isDemoMode) return localTransactions();
  const { data, error } = await supabase.from('transactions').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as TransactionRecord[];
}

export async function createTransaction(tx: TransactionRecord, client?: ClientRecord | null) {
  if (isDemoMode) {
    const rows = localTransactions();
    rows.unshift(tx);
    write(keys.transactions, rows);
    return tx;
  }
  const { data, error } = await supabase.from('transactions').insert(tx).select().single();
  if (error) throw error;
  if (client?.email) {
    await supabase.functions.invoke('send-transaction-email', {
      body: {
        clientName: client.full_name,
        email: client.email,
        transactionType: tx.transaction_type,
        amount: tx.amount,
        reference: tx.reference,
        note: tx.note
      }
    }).catch(() => null);
  }
  return data as TransactionRecord;
}

export async function listCredits() {
  if (isDemoMode) return localCredits();
  const { data, error } = await supabase.from('credit_requests').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as CreditRequestRecord[];
}

export async function createCredit(credit: CreditRequestRecord) {
  if (isDemoMode) {
    const rows = localCredits();
    rows.unshift(credit);
    write(keys.credits, rows);
    return credit;
  }
  const { data, error } = await supabase.from('credit_requests').insert(credit).select().single();
  if (error) throw error;
  return data as CreditRequestRecord;
}

export async function listSettings() {
  if (isDemoMode) return localSettings();
  const { data, error } = await supabase.from('app_settings').select('*').eq('id', 1).single();
  if (error) throw error;
  return data as AppSettingsRecord;
}

export async function updateSettings(settings: AppSettingsRecord) {
  if (isDemoMode) {
    write(keys.settings, settings);
    return settings;
  }
  const { data, error } = await supabase.from('app_settings').upsert(settings).select().single();
  if (error) throw error;
  return data as AppSettingsRecord;
}

export async function computeMetricsAsync(): Promise<DashboardMetrics> {
  const [clients, credits, tx] = await Promise.all([listClients(), listCredits(), listTransactions()]);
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

export async function fetchCurrentRole(): Promise<AppRole> {
  if (isDemoMode) return 'super_admin';
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return 'commercial';
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return (data?.role as AppRole | undefined) ?? ((user.user_metadata?.role as AppRole | undefined) ?? 'commercial');
}
