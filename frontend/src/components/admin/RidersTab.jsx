import { useMemo, useState } from 'react';
import { Search, Bike, Phone, Mail, MapPin } from 'lucide-react';
import Badge from '../common/Badge';

export default function RidersTab({ riders, assignedRiders }) {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('all'); // all | assigned

  const assignmentsByRider = useMemo(() => {
    const map = new Map();
    assignedRiders.forEach((entry) => {
      if (!map.has(entry.rider_id)) {
        map.set(entry.rider_id, []);
      }
      map.get(entry.rider_id).push(entry);
    });
    return map;
  }, [assignedRiders]);

  const filteredRiders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return riders.filter((r) => {
      const hasAssignment = assignmentsByRider.has(r.rider_id);
      if (viewMode === 'assigned' && !hasAssignment) return false;
      return (
        !q ||
        String(r.rider_name || '').toLowerCase().includes(q) ||
        String(r.city || '').toLowerCase().includes(q) ||
        String(r.email || '').toLowerCase().includes(q) ||
        String(r.rider_id).includes(q)
      );
    });
  }, [riders, assignmentsByRider, search, viewMode]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white border border-slate-100 p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-colors ${
              viewMode === 'all'
                ? 'bg-zepto-purple text-white border-zepto-purple'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-zepto-lavender'
            }`}
          >
            All Fleet ({riders.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('assigned')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-colors ${
              viewMode === 'assigned'
                ? 'bg-zepto-purple text-white border-zepto-purple'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-zepto-lavender'
            }`}
          >
            With Deliveries ({assignmentsByRider.size})
          </button>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search riders by name, city, email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm focus:border-zepto-purple focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Riders Table */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Rider</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">City</th>
                <th className="px-5 py-3.5">Assignment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRiders.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-500">
                    No riders match your search.
                  </td>
                </tr>
              ) : (
                filteredRiders.map((rider) => {
                  const jobs = assignmentsByRider.get(rider.rider_id) || [];
                  return (
                    <tr
                      key={rider.rider_id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zepto-lavender text-zepto-purple shrink-0">
                            <Bike className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{rider.rider_name}</p>
                            <p className="text-xs text-slate-400">Rider #{rider.rider_id}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 space-y-1 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          <span>{rider.phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          <span>{rider.email}</span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          <MapPin className="h-3 w-3 text-zepto-pink" />
                          {rider.city}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {jobs.length === 0 ? (
                          <Badge label="Available" variant="In Stock" />
                        ) : (
                          <div className="space-y-1.5">
                            {jobs.map((job) => (
                              <div
                                key={job.delivery_id}
                                className="flex flex-wrap items-center gap-1.5 text-xs"
                              >
                                <span className="font-semibold text-slate-700">
                                  Order #{job.order_id} (Cust #{job.cust_id})
                                </span>
                                <Badge label={job.delivery_status} />
                                <Badge label={job.payment_status} />
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
