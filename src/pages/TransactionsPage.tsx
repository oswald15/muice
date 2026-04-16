import { FormEvent, useEffect, useMemo, useState } from 'react';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { createTransaction, listClients, listTransactions, makeId } from '../lib/api';
import type { ClientRecord, TransactionRecord } from '../lib/types';

function Receipt({ tx, clientName }: { tx: TransactionRecord; clientName: string }) {
  return <div className="receipt-card rounded-[20px] border border-dashed border-slate-400 p-4 text-xs text-slate-800"><div className="text-center"><p className="text-sm font-black text-muice-green">MUICE FINANCE</p><p>Mutuelle d’Investissement de Crédit et d’Épargne</p></div><div className="mt-3 space-y-1"><p><span className="font-bold">Client :</span> {clientName}</p><p><span className="font-bold">Type :</span> {tx.transaction_type === 'deposit' ? 'Dépôt' : 'Retrait'}</p><p><span className="font-bold">Montant :</span> {tx.amount.toLocaleString('fr-FR')} FCFA</p><p><span className="font-bold">Référence :</span> {tx.reference}</p><p><span className="font-bold">Date :</span> {new Date(tx.created_at).toLocaleString('fr-FR')}</p><p><span className="font-bold">Motif :</span> {tx.note ?? 'Sans motif'}</p></div><div className="mt-3 border-t border-dashed border-slate-300 pt-3 text-center font-semibold">Signature client / Signature caissière</div></div>;
}

export function TransactionsPage() {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [message, setMessage] = useState('');
  const [lastTransaction, setLastTransaction] = useState<TransactionRecord | null>(null);
  const [form, setForm] = useState({ client_id: '', transaction_type: 'deposit', amount: '', note: '' });
  useEffect(() => { void Promise.all([listClients(), listTransactions()]).then(([c, t]) => { setClients(c); setTransactions(t); }); }, []);

  const selectedClient = useMemo(() => clients.find((item) => item.id === form.client_id) ?? null, [clients, form.client_id]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedClient) return setMessage('Sélectionnez un client.');
    if (selectedClient.kyc_status !== 'validated') return setMessage('Transaction impossible : KYC non validé.');
    const tx: TransactionRecord = {
      id: makeId('tx'), client_id: form.client_id, transaction_type: form.transaction_type as 'deposit' | 'withdrawal', amount: Number(form.amount), note: form.note || null, reference: `TX-${Date.now()}`, created_at: new Date().toISOString()
    };
    try {
      const saved = await createTransaction(tx, selectedClient);
      setLastTransaction(saved);
      setTransactions((prev) => [saved, ...prev]);
      setMessage('Transaction enregistrée. Email envoyé si le client a une adresse email.');
      setForm({ client_id: '', transaction_type: 'deposit', amount: '', note: '' });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erreur transaction.');
    }
  };

  return <div><PageHeader title="Transactions" description="Dépôts et retraits avec contrôle KYC, aperçu documents et reçu imprimable en double exemplaire." />
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-6">
        <form onSubmit={onSubmit} className="rounded-[32px] border border-emerald-100 bg-white p-6 shadow-[0_12px_40px_rgba(15,123,73,0.08)]">
          <div className="space-y-4">
            <div><label className="mb-2 block text-sm font-semibold text-slate-700">Client</label><select value={form.client_id} onChange={(e) => setForm((prev) => ({ ...prev, client_id: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100"><option value="">Choisir</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.full_name} — {client.client_code}</option>)}</select></div>
            <div className="grid gap-4 md:grid-cols-2"><div><label className="mb-2 block text-sm font-semibold text-slate-700">Type</label><select value={form.transaction_type} onChange={(e) => setForm((prev) => ({ ...prev, transaction_type: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100"><option value="deposit">Dépôt</option><option value="withdrawal">Retrait</option></select></div><div><label className="mb-2 block text-sm font-semibold text-slate-700">Montant</label><input type="number" min="0" required value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div></div>
            <div><label className="mb-2 block text-sm font-semibold text-slate-700">Motif / note</label><textarea value={form.note} onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))} rows={4} className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" /></div>
          </div>
          {message && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-muice-green">{message}</p>}
          <button className="mt-6 rounded-2xl bg-muice-green px-6 py-3.5 font-bold text-white shadow-lg shadow-emerald-200">Valider et préparer le reçu</button>
        </form>
        {selectedClient && <div className="rounded-[32px] border border-emerald-100 bg-white p-5 shadow-[0_12px_40px_rgba(15,123,73,0.08)]"><h2 className="text-xl font-extrabold text-slate-900">Documents visibles pour la caissière</h2><div className="mt-4 grid gap-4 sm:grid-cols-3">{[['Photo', selectedClient.photo_url], ['CNI client', selectedClient.cni_client_url], ['CNI mandataire', selectedClient.cni_mandataire_url]].map(([label, url]) => <div key={label} className="rounded-2xl bg-emerald-50 p-3"><p className="text-sm font-bold text-slate-700">{label}</p>{url ? <img src={url} alt={label} className="mt-2 h-28 w-full rounded-xl object-cover" /> : <p className="mt-2 text-xs text-slate-400">Indisponible</p>}</div>)}</div></div>}
      </div>
      <div className="space-y-6">
        {lastTransaction && <div className="rounded-[32px] border border-emerald-100 bg-white p-5 shadow-[0_12px_40px_rgba(15,123,73,0.08)] print-area"><div className="mb-4 flex items-center justify-between gap-3 no-print"><div><h2 className="text-xl font-extrabold text-slate-900">Reçu double exemplaire</h2><p className="text-sm text-slate-500">Un exemplaire client et un exemplaire caisse sur le même format.</p></div><button onClick={() => window.print()} className="rounded-2xl bg-muice-green px-4 py-3 text-sm font-bold text-white">Imprimer</button></div><div className="grid gap-4 md:grid-cols-2 receipt-grid"><Receipt tx={lastTransaction} clientName={selectedClient?.full_name ?? 'Client'} /><Receipt tx={lastTransaction} clientName={selectedClient?.full_name ?? 'Client'} /></div></div>}
        <DataTable columns={['Référence', 'Client', 'Type', 'Montant', 'Date']} rows={transactions.slice(0, 12).map((tx) => [tx.reference, clients.find((c) => c.id === tx.client_id)?.full_name ?? tx.client_id, <span className={`rounded-full px-3 py-1 text-xs font-bold ${tx.transaction_type === 'deposit' ? 'bg-emerald-50 text-muice-green' : 'bg-red-50 text-red-600'}`}>{tx.transaction_type === 'deposit' ? 'Dépôt' : 'Retrait'}</span>, `${tx.amount.toLocaleString('fr-FR')} FCFA`, new Date(tx.created_at).toLocaleString('fr-FR')])} />
      </div>
    </div>
  </div>;
}
