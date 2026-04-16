import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { listClients } from '../lib/api';
import type { ClientRecord } from '../lib/types';

export function ClientsPage() {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  useEffect(() => { void listClients().then(setClients); }, []);

  return (
    <div>
      <PageHeader
        title="Clients"
        description="Fiches clients complètes avec documents KYC visibles en caisse et informations modifiables."
        action={<Link to="/clients/new" className="rounded-2xl bg-muice-green px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-200">Nouveau client</Link>}
      />

      <DataTable
        columns={['Code', 'Nom', 'Téléphone', 'Canal', 'KYC', 'Action']}
        rows={clients.map((client) => [
          <span className="font-bold text-slate-900">{client.client_code}</span>,
          <div>
            <p className="font-semibold text-slate-900">{client.full_name}</p>
            <p className="text-xs text-slate-500">{client.address ?? 'Adresse non renseignée'}</p>
          </div>,
          client.phone,
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase text-muice-green">{client.validation_channel}</span>,
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${client.kyc_status === 'validated' ? 'bg-emerald-50 text-muice-green' : client.kyc_status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>{client.kyc_status}</span>,
          <Link to={`/clients/${client.id}`} className="font-bold text-muice-green">Ouvrir</Link>
        ])}
      />
    </div>
  );
}
