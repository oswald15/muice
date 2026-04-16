import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { createClient, makeId, uploadKycFile } from '../lib/api';

export function NewClientPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', address: '', emergency_contact_name: '', emergency_contact_phone: '', validation_channel: 'sms',
    photo_url: '', cni_client_url: '', cni_mandataire_url: ''
  });

  const setFile = async (key: 'photo_url' | 'cni_client_url' | 'cni_mandataire_url', file: File | null) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadKycFile(file, key.replace('_url', ''));
      setForm((prev) => ({ ...prev, [key]: url }));
      setMessage(`${key.replaceAll('_', ' ')} chargé.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erreur de chargement du fichier.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const createdAt = new Date().toISOString();
      const id = makeId('client');
      await createClient({
        id,
        client_code: `MU-${String(Date.now()).slice(-6)}`,
        full_name: form.full_name,
        email: form.email || null,
        phone: form.phone,
        address: form.address || null,
        emergency_contact_name: form.emergency_contact_name || null,
        emergency_contact_phone: form.emergency_contact_phone || null,
        validation_channel: form.validation_channel as 'sms' | 'email',
        account_status: 'active',
        kyc_status: form.photo_url && form.cni_client_url ? 'validated' : 'pending',
        photo_url: form.photo_url || null,
        cni_client_url: form.cni_client_url || null,
        cni_mandataire_url: form.cni_mandataire_url || null,
        created_at: createdAt,
        updated_at: createdAt
      });
      setMessage('Client créé avec succès. Email de bienvenue envoyé si le canal Email est choisi.');
      setTimeout(() => navigate(`/clients/${id}`), 700);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erreur lors de la création du client.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Nouveau client" description="Création d’un compte épargne avec coordonnées, canal de validation et pièces KYC." />
      <form onSubmit={onSubmit} className="grid gap-6 rounded-[32px] border border-emerald-100 bg-white p-5 shadow-[0_12px_40px_rgba(15,123,73,0.08)] md:grid-cols-2 md:p-8">
        {[
          ['Nom complet', 'full_name', 'text', true], ['Email', 'email', 'email', false], ['Téléphone', 'phone', 'text', true], ['Adresse', 'address', 'text', false], ['Personne à contacter', 'emergency_contact_name', 'text', false], ['Numéro de cette personne', 'emergency_contact_phone', 'text', false]
        ].map(([label, key, type, required]) => (
          <div key={key}>
            <label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
            <input type={type} required={Boolean(required)} value={(form as Record<string, string>)[key]} onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" />
          </div>
        ))}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Confirmation du code</label>
          <select value={form.validation_channel} onChange={(e) => setForm((prev) => ({ ...prev, validation_channel: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100">
            <option value="sms">SMS</option><option value="email">Email</option>
          </select>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-slate-600 md:col-span-2">Avec Supabase actif, les documents partent dans Storage et l’email de bienvenue passe par Brevo via Edge Function.</div>
        {[['Photo du client', 'photo_url'], ['CNI du client', 'cni_client_url'], ['CNI du mandataire', 'cni_mandataire_url']].map(([label, key]) => (
          <div key={key}>
            <label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
            <input type="file" accept="image/*" onChange={(e) => void setFile(key as 'photo_url' | 'cni_client_url' | 'cni_mandataire_url', e.target.files?.[0] ?? null)} className="block w-full rounded-2xl border border-emerald-100 px-4 py-3 text-sm" />
          </div>
        ))}
        {message && <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-muice-green md:col-span-2">{message}</p>}
        <div className="flex justify-end md:col-span-2"><button disabled={loading} className="rounded-2xl bg-muice-green px-6 py-3.5 font-bold text-white shadow-lg shadow-emerald-200 disabled:opacity-50">{loading ? 'Traitement...' : 'Créer le client'}</button></div>
      </form>
    </div>
  );
}
