import { useEffect, useState } from 'react';
import { listClients, updateClient } from '../lib/api';
import { PageHeader } from '../components/PageHeader';
import type { ClientRecord } from '../lib/types';

export function KycPage() {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  useEffect(() => { void listClients().then(setClients); }, []);

  const setStatus = async (id: string, status: 'pending' | 'validated' | 'rejected') => {
    const client = clients.find((row) => row.id === id);
    if (!client) return;
    const updated = await updateClient({ ...client, kyc_status: status, updated_at: new Date().toISOString() });
    setClients((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };

  return <div><PageHeader title="Suivi KYC" description="Contrôle des pièces, signalement des erreurs et validation des dossiers avant opérations en caisse." />
    <div className="grid gap-5 xl:grid-cols-2">{clients.map((client) => <div key={client.id} className="rounded-[28px] border border-emerald-100 bg-white p-5 shadow-[0_12px_40px_rgba(15,123,73,0.08)]"><div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><h2 className="text-xl font-extrabold text-slate-900">{client.full_name}</h2><p className="mt-1 text-sm text-slate-500">{client.phone} • {client.email ?? 'Sans email'}</p><span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${client.kyc_status === 'validated' ? 'bg-emerald-50 text-muice-green' : client.kyc_status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>{client.kyc_status}</span></div><div className="flex flex-wrap gap-2"><button onClick={() => void setStatus(client.id, 'validated')} className="rounded-xl bg-muice-green px-3 py-2 text-xs font-bold text-white">Valider</button><button onClick={() => void setStatus(client.id, 'pending')} className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white">Pending</button><button onClick={() => void setStatus(client.id, 'rejected')} className="rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white">Rejeter</button></div></div><div className="mt-5 grid gap-4 sm:grid-cols-3">{[['Photo', client.photo_url], ['CNI client', client.cni_client_url], ['CNI mandataire', client.cni_mandataire_url]].map(([label, url]) => <div key={label} className="rounded-2xl bg-emerald-50 p-3"><p className="text-sm font-bold text-slate-700">{label}</p>{url ? <img src={url} alt={label} className="mt-2 h-28 w-full rounded-xl object-cover" /> : <p className="mt-2 text-xs text-slate-400">Manquant</p>}</div>)}</div><div className="mt-5 rounded-2xl border border-dashed border-emerald-200 p-4 text-sm text-slate-600">Vérifications recommandées : cohérence nom / téléphone, document lisible, CNI présente, mandataire justifié si nécessaire.</div></div>)}</div></div>;
}
