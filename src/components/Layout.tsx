import { FileText, LayoutDashboard, LogOut, Menu, PiggyBank, Settings, ShieldCheck, Users, WalletCards, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/logo-muice.jpeg';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/clients', label: 'Clients', icon: Users },
  { to: '/kyc', label: 'KYC', icon: ShieldCheck },
  { to: '/transactions', label: 'Transactions', icon: WalletCards },
  { to: '/credits', label: 'Crédits', icon: FileText },
  { to: '/settings', label: 'Paramètres', icon: Settings }
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { signOut, user, role } = useAuth();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-emerald-100 p-5 lg:p-6">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="MUICE" className="h-14 w-14 rounded-full object-cover shadow" />
          <div>
            <p className="text-lg font-extrabold tracking-wide text-muice-green">MUICE</p>
            <p className="text-xs text-slate-500">Mutuelle de crédit et d’épargne</p>
          </div>
        </Link>
        <button className="rounded-xl p-2 text-slate-500 lg:hidden" onClick={() => setOpen(false)}>
          <X size={20} />
        </button>
      </div>

      <nav className="space-y-2 p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  isActive ? 'bg-muice-green text-white shadow-lg' : 'text-slate-600 hover:bg-emerald-50 hover:text-muice-green'
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto p-4">
        <div className="rounded-[24px] border border-emerald-100 bg-emerald-50 p-4 text-sm text-slate-700">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white p-3 text-muice-green shadow-sm">
              <PiggyBank size={20} />
            </div>
            <div>
              <p className="font-bold">Mode démonstration</p>
              <p className="text-xs text-slate-500">Le projet reste compatible Supabase.</p>
            </div>
          </div>
          <div className="mt-4 space-y-1 text-xs md:text-sm">
            <p><span className="font-semibold">Compte :</span> {user?.email ?? 'Non connecté'}</p>
            <p><span className="font-semibold">Rôle :</span> {role?.replace('_', ' ') ?? 'Aucun'}</p>
          </div>
        </div>

        <button
          onClick={() => void signOut()}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-muice-green hover:bg-emerald-50"
        >
          <LogOut size={18} /> Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4fbf6] text-slate-900">
      <div className="sticky top-0 z-30 border-b border-emerald-100 bg-white/90 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="MUICE" className="h-10 w-10 rounded-full object-cover" />
            <div>
              <p className="text-sm font-extrabold text-muice-green">MUICE Finance</p>
              <p className="text-[11px] text-slate-500">Épargne · KYC · Crédits</p>
            </div>
          </Link>
          <button className="rounded-xl border border-emerald-100 p-2 text-muice-green" onClick={() => setOpen(true)}>
            <Menu size={20} />
          </button>
        </div>
      </div>

      <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[310px_1fr]">
        <aside className="hidden border-r border-emerald-100 lg:block">{sidebar}</aside>
        {open && (
          <div className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)}>
            <aside className="h-full w-[86%] max-w-[320px]" onClick={(event) => event.stopPropagation()}>
              {sidebar}
            </aside>
          </div>
        )}
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
