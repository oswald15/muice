export type AppRole = 'super_admin' | 'admin' | 'gestionnaire' | 'caissiere' | 'commercial';

export interface ClientRecord {
  id: string;
  client_code: string;
  full_name: string;
  email: string | null;
  phone: string;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  validation_channel: 'sms' | 'email';
  account_status: 'draft' | 'active' | 'blocked';
  kyc_status: 'pending' | 'validated' | 'rejected';
  photo_url: string | null;
  cni_client_url: string | null;
  cni_mandataire_url: string | null;
  created_at: string;
  updated_at?: string;
}

export interface TransactionRecord {
  id: string;
  client_id: string;
  transaction_type: 'deposit' | 'withdrawal';
  amount: number;
  reference: string;
  note: string | null;
  created_at: string;
}

export interface CreditRequestRecord {
  id: string;
  client_id: string;
  requested_amount: number;
  monthly_rate: number;
  processing_fee: number;
  status: 'pending' | 'approved' | 'rejected';
  guarantor_name: string;
  guarantor_cni_url: string | null;
  location_plan_url: string | null;
  created_at: string;
}

export interface AppSettingsRecord {
  id: number;
  monthly_credit_rate: number;
  processing_fee_rate: number;
  updated_at?: string;
}

export interface DashboardMetrics {
  clients: number;
  pendingKyc: number;
  pendingCredits: number;
  totalSavings: number;
  totalDeposits: number;
  totalWithdrawals: number;
  validatedKyc: number;
}
