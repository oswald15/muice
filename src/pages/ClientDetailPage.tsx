import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { getClientById, updateClient } from '../lib/api';
import type { ClientRecord } from '../lib/types';

function DocumentCard({ title, url }: { title: string; url: string | null }) {
  return <div className="rounded-[24px] border border-emerald-100 bg-white p-4 shadow-[0_12px_40px_rgba(15,123,73,0.08)]"><p className="font-bold text-slate-800">{title}</p>{url ? <img src={url} alt={title} className="mt-3 h-48 w-full rounded-2xl object-cover" /> : <p className="mt-3 text-sm text-slate-400">Document non chargé</p>}</div>;
}

export function ClientDetailPage() {
  const { id } = useParams();
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => { if (id) void getClientById(id).then(setClient); }, [id]);

  const updateField = (key: keyof ClientRecord, value: string) => client && setClient({ ...client, [key]: value } as ClientRecord);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!client) return;
    await updateClient({ ...client, updated_at: new Date().toISOString() });
    setMessage('Fiche client mise à jour.');
  };

  if (!client) return <div className="rounded-[28px] border border-emerald-100 bg-white p-10 text-center text-slate-500 shadow-[0_12px_40px_rgba(15,123,73,0.08)]">Client introuvable.</div>;
  return (
    <div>
      <PageHeader title={client.full_name} description={`Compte épargne ${client.client_code} • KYC ${client.kyc_status}`} action={<button onClick={() => window.print()} className="rounded-2xl bg-muice-green px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-200">Imprimer fiche client</button>} />
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <form onSubmit={save} className="rounded-[32px] border border-emerald-100 bg-white p-6 shadow-[0_12px_40px_rgba(15,123,73,0.08)] md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            {[['Nom complet', 'full_name'], ['Email', 'email'], ['Téléphone', 'phone'], ['Adresse', 'address'], ['Personne à contacter', 'emergency_contact_name'], ['Téléphone de cette personne', 'emergency_contact_phone']].map(([label, key]) => <div key={key}><label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label><input value={(client as Record<string, string | null>)[key] ?? ''} onChange={(e) => updateField(key as keyof ClientRecord, e.target.value)} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div>)}
            <div><label className="mb-2 block text-sm font-semibold text-slate-700">Statut KYC</label><select value={client.kyc_status} onChange={(e) => updateField('kyc_status', e.target.value)} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100"><option value="pending">pending</option><option value="validated">validated</option><option value="rejected">rejected</option></select></div>
          </div>
          {message && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-muice-green">{message}</p>}
          <div className="mt-6 flex justify-end"><button className="rounded-2xl bg-muice-green px-6 py-3 font-bold text-white shadow-lg shadow-emerald-200">Enregistrer</button></div>
        </form>
        <div className="space-y-4"><DocumentCard title="Photo du client" url={client.photo_url} /><DocumentCard title="CNI du client" url={client.cni_client_url} /><DocumentCard title="CNI du mandataire" url={client.cni_mandataire_url} /></div>
      </div>
    </div>
  );
}
