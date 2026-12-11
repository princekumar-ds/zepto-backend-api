const VARIANT_STYLES = {
  Confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
  Assigned: 'bg-purple-50 text-zepto-purple border-purple-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Picked Up': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'In Transit': 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-300',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Unassigned: 'bg-slate-100 text-slate-600 border-slate-200',
  admin: 'bg-purple-100 text-zepto-purple border-purple-200',
  customer: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function Badge({ label, variant, className = '' }) {
  const style =
    VARIANT_STYLES[variant || label] ||
    'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
}
