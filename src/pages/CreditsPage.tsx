import { FormEvent, useEffect, useState } from 'react';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { createCredit, listClients, listCredits, listSettings, makeId } from '../lib/api';
import type { AppSettingsRecord, ClientRecord, CreditRequestRecord } from '../lib/types';

export function CreditsPage() {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [credits, setCredits] = useState<CreditRequestRecord[]>([]);
  const [settings, setSettings] = useState<AppSettingsRecord>({ id: 1, monthly_credit_rate: 5, processing_fee_rate: 2 });
  const [form, setForm] = useState({ client_id: '', requested_amount: '', guarantor_name: '', guarantor_cni_url: '', location_plan_url: '' });
  const [message, setMessage] = useState('');
  useEffect(() => { void Promise.all([listClients(), listCredits(), listSettings()]).then(([c, cr, s]) => { setClients(c); setCredits(cr); setSettings(s); }); }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const amount = Number(form.requested_amount);
    const monthlyRate = settings.monthly_credit_rate;
    const processingFee = Math.round((amount * settings.processing_fee_rate) / 100);
    const credit: CreditRequestRecord = { id: makeId('credit'), client_id: form.client_id, requested_amount: amount, monthly_rate: monthlyRate, processing_fee: processingFee, status: 'pending', guarantor_name: form.guarantor_name, guarantor_cni_url: form.guarantor_cni_url || null, location_plan_url: form.location_plan_url || null, created_at: new Date().toISOString() };
    try {
      const saved = await createCredit(credit);
      setCredits((prev) => [saved, ...prev]);
      setMessage('Demande de crédit enregistrée avec calcul automatique du taux et des frais de dossier.');
      setForm({ client_id: '', requested_amount: '', guarantor_name: '', guarantor_cni_url: '', location_plan_url: '' });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erreur enregistrement crédit.');
    }
  };

  return <div><PageHeader title="Crédits" description="Demandes de crédit avec caution personnelle, pièces justificatives et calcul automatique des paramètres." />
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <form onSubmit={onSubmit} className="rounded-[32px] border border-emerald-100 bg-white p-6 shadow-[0_12px_40px_rgba(15,123,73,0.08)]"><div className="mb-4 rounded-2xl bg-emerald-50 p-4 text-sm text-slate-700">Taux mensuel automatique : <strong>{settings.monthly_credit_rate}%</strong> • Frais de dossier : <strong>{settings.processing_fee_rate}%</strong></div><div className="space-y-4"><div><label className="mb-2 block text-sm font-semibold text-slate-700">Client</label><select value={form.client_id} onChange={(e) => setForm((prev) => ({ ...prev, client_id: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100"><option value="">Choisir</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.full_name}</option>)}</select></div><div><label className="mb-2 block text-sm font-semibold text-slate-700">Montant demandé</label><input type="number" min="0" required value={form.requested_amount} onChange={(e) => setForm((prev) => ({ ...prev, requested_amount: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div><div><label className="mb-2 block text-sm font-semibold text-slate-700">Caution personnelle</label><input required value={form.guarantor_name} onChange={(e) => setForm((prev) => ({ ...prev, guarantor_name: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div><div><label className="mb-2 block text-sm font-semibold text-slate-700">Lien / référence CNI caution</label><input value={form.guarantor_cni_url} onChange={(e) => setForm((prev) => ({ ...prev, guarantor_cni_url: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div><div><label className="mb-2 block text-sm font-semibold text-slate-700">Plan de localisation</label><input value={form.location_plan_url} onChange={(e) => setForm((prev) => ({ ...prev, location_plan_url: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div></div>{message && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-muice-green">{message}</p>}<button className="mt-6 rounded-2xl bg-muice-green px-6 py-3.5 font-bold text-white shadow-lg shadow-emerald-200">Enregistrer la demande</button></form>
      <DataTable columns={['Client', 'Montant', 'Taux', 'Frais dossier', 'Caution', 'Statut']} rows={credits.map((credit) => [clients.find((c) => c.id === credit.client_id)?.full_name ?? credit.client_id, `${credit.requested_amount.toLocaleString('fr-FR')} FCFA`, `${credit.monthly_rate}%`, `${credit.processing_fee.toLocaleString('fr-FR')} FCFA`, credit.guarantor_name, <span className={`rounded-full px-3 py-1 text-xs font-bold ${credit.status === 'approved' ? 'bg-emerald-50 text-muice-green' : credit.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>{credit.status}</span>])} />
    </div></div>;
}
