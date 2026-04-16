import { FormEvent, useState } from 'react';
import { Navigate } from 'react-router-dom';
import logo from '../assets/logo-muice.jpeg';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const { signIn, user } = useAuth();
  const [email, setEmail] = useState('demo@muice.finance');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const result = await signIn(email, password);
    if (result.error) setError(result.error);
    setLoading(false);
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[linear-gradient(180deg,#f4fbf6_0%,#ffffff_100%)] p-4">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[36px] border border-emerald-100 bg-white shadow-[0_30px_120px_rgba(15,123,73,0.16)] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="hidden bg-[linear-gradient(160deg,#0f7b49_0%,#16955b_60%,#1fbf72_100%)] p-12 text-white lg:block">
          <img src={logo} alt="MUICE" className="h-28 w-28 rounded-full border-4 border-white/80 bg-white object-cover p-1" />
          <h1 className="mt-10 text-5xl font-black leading-tight">MUICE Finance</h1>
          <p className="mt-5 max-w-lg text-base text-emerald-50">
            Application de microfinance optimisée pour l’épargne, le KYC sécurisé, la caisse et la gestion des crédits.
          </p>
          <div className="mt-10 grid gap-4">
            {['Collecte d’épargne', 'Vérification KYC', 'Reçus imprimables en double exemplaire'].map((item) => (
              <div key={item} className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm backdrop-blur">
                {item}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={onSubmit} className="p-6 md:p-10 lg:p-12">
          <div className="mb-8 lg:hidden">
            <img src={logo} alt="MUICE" className="h-16 w-16 rounded-full object-cover" />
            <h1 className="mt-4 text-2xl font-extrabold text-muice-green">Connexion MUICE</h1>
          </div>

          <div className="rounded-3xl bg-emerald-50 p-4 text-sm text-muice-green">
            Connexion réelle Supabase activée quand les variables VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY sont renseignées. Sinon, le mode démo reste disponible.
          </div>

          <h2 className="mt-8 text-3xl font-black text-slate-900 md:text-4xl">Se connecter</h2>
          <p className="mt-2 text-sm text-slate-500">Interface responsive optimisée pour Netlify et AppsGeyser.</p>

          <div className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Mot de passe</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="w-full rounded-2xl border border-emerald-100 px-4 py-3 outline-none focus:border-muice-green focus:ring-4 focus:ring-emerald-100" />
            </div>
          </div>

          {error && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

          <button disabled={loading} className="mt-8 w-full rounded-2xl bg-muice-green px-5 py-3.5 font-bold text-white shadow-lg shadow-emerald-200 hover:opacity-95 disabled:opacity-50">
            {loading ? 'Connexion...' : 'Entrer dans l’application'}
          </button>
        </form>
      </div>
    </div>
  );
}
