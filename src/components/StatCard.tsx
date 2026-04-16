import type { LucideIcon } from 'lucide-react';

export function StatCard({
  label,
  value,
  helper,
  icon: Icon
}: {
  label: string;
  value: string;
  helper: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-[28px] border border-emerald-100 bg-white p-5 shadow-[0_12px_40px_rgba(15,123,73,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-2xl font-extrabold text-muice-green md:text-3xl">{value}</p>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-3 text-muice-green">
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500 md:text-sm">{helper}</p>
    </div>
  );
}
