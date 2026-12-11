export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'purple',
}) {
  const accentMap = {
    purple: 'bg-purple-50 text-zepto-purple border-purple-100',
    pink: 'bg-pink-50 text-zepto-pink border-pink-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-card hover:shadow-card-hover transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs font-medium text-slate-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
              accentMap[accent] || accentMap.purple
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
