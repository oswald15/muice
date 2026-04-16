import { FormEvent, useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { listSettings, updateSettings } from '../lib/api';

export function SettingsPage() {
  const [form, setForm] = useState({ monthly_credit_rate: '5', processing_fee_rate: '2' });
  const [message, setMessage] = useState('');
  useEffect(() => { void listSettings().then((current) => setForm({ monthly_credit_rate: String(current.monthly_credit_rate), processing_fee_rate: String(current.processing_fee_rate) })); }, []);
  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await updateSettings({ id: 1, monthly_credit_rate: Number(form.monthly_credit_rate), processing_fee_rate: Number(form.processing_fee_rate), updated_at: new Date().toISOString() });
    setMessage('Paramètres enregistrés.');
  };
  return <div><PageHeader title="Paramètres crédit" description="Réglages du Super Administrateur pour le taux mensuel et les frais de dossier." /><form onSubmit={onSubmit} className="max-w-2xl rounded-[32px] border border-emerald-100 bg-white p-6 shadow-[0_12px_40px_rgba(15,123,73,0.08)]"><div className="grid gap-4 md:grid-cols-2"><div><label className="mb-2 block text-sm font-semibold text-slate-700">Taux mensuel du crédit (%)</label><input value={form.monthly_credit_rate} onChange={(e) => setForm((prev) => ({ ...prev, monthly_credit_rate: e.target.value }))} type="number" className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div><div><label className="mb-2 block text-sm font-semibold text-slate-700">Frais de dossier (%)</label><input value={form.processing_fee_rate} onChange={(e) => setForm((prev) => ({ ...prev, processing_fee_rate: e.target.value }))} type="number" className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div></div>{message && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-muice-green">{message}</p>}<button className="mt-6 rounded-2xl bg-muice-green px-6 py-3 font-bold text-white shadow-lg shadow-emerald-200">Sauvegarder</button></form></div>;
}
