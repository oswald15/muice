import type { AppSettingsRecord, ClientRecord, CreditRequestRecord, TransactionRecord } from './types';

const now = new Date();
const iso = (daysAgo: number) => new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

export const demoClients: ClientRecord[] = [
  {
    id: 'c1',
    client_code: 'MU-0001',
    full_name: 'Amina Njoya',
    email: 'amina@example.com',
    phone: '+237690000001',
    address: 'Bonamoussadi, Douala',
    emergency_contact_name: 'Joseph Njoya',
    emergency_contact_phone: '+237690000101',
    validation_channel: 'email',
    account_status: 'active',
    kyc_status: 'validated',
    photo_url: '/logo-muice.jpeg',
    cni_client_url: '/logo-muice.jpeg',
    cni_mandataire_url: null,
    created_at: iso(18),
    updated_at: iso(2)
  },
  {
    id: 'c2',
    client_code: 'MU-0002',
    full_name: 'Claude Ndzi',
    email: 'claude@example.com',
    phone: '+237690000002',
    address: 'Akwa, Douala',
    emergency_contact_name: 'Sonia Ndzi',
    emergency_contact_phone: '+237690000102',
    validation_channel: 'sms',
    account_status: 'active',
    kyc_status: 'pending',
    photo_url: '/logo-muice.jpeg',
    cni_client_url: null,
    cni_mandataire_url: null,
    created_at: iso(10),
    updated_at: iso(5)
  },
  {
    id: 'c3',
    client_code: 'MU-0003',
    full_name: 'Brigitte Mbianda',
    email: 'brigitte@example.com',
    phone: '+237690000003',
    address: 'Makepe, Douala',
    emergency_contact_name: 'Paul Mbianda',
    emergency_contact_phone: '+237690000103',
    validation_channel: 'email',
    account_status: 'active',
    kyc_status: 'validated',
    photo_url: '/logo-muice.jpeg',
    cni_client_url: '/logo-muice.jpeg',
    cni_mandataire_url: '/logo-muice.jpeg',
    created_at: iso(6),
    updated_at: iso(1)
  }
];

export const demoTransactions: TransactionRecord[] = [
  { id: 't1', client_id: 'c1', transaction_type: 'deposit', amount: 150000, reference: 'TX-20260401-001', note: 'Épargne mensuelle', created_at: iso(9) },
  { id: 't2', client_id: 'c1', transaction_type: 'withdrawal', amount: 25000, reference: 'TX-20260403-002', note: 'Transport', created_at: iso(7) },
  { id: 't3', client_id: 'c3', transaction_type: 'deposit', amount: 300000, reference: 'TX-20260406-003', note: 'Versement commercial', created_at: iso(4) },
  { id: 't4', client_id: 'c3', transaction_type: 'deposit', amount: 125000, reference: 'TX-20260408-004', note: 'Recette', created_at: iso(2) }
];

export const demoCredits: CreditRequestRecord[] = [
  {
    id: 'cr1',
    client_id: 'c1',
    requested_amount: 500000,
    monthly_rate: 5,
    processing_fee: 10000,
    status: 'pending',
    guarantor_name: 'Marc Kenfack',
    guarantor_cni_url: '/logo-muice.jpeg',
    location_plan_url: '/logo-muice.jpeg',
    created_at: iso(3)
  }
];

export const demoSettings: AppSettingsRecord = {
  id: 1,
  monthly_credit_rate: 5,
  processing_fee_rate: 2,
  updated_at: iso(0)
};
