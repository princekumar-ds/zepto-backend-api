import { useMemo, useState } from 'react';
import { Plus, Search, Edit3, Trash2, Eye, MapPin, Phone, Mail } from 'lucide-react';
import { customersApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { extractApiError } from '../../utils/formatters';
import Modal from '../common/Modal';

export default function CustomersTab({ customers, onReload }) {
  const toast = useToast();
  const [search, setSearch] = useState('');

  // Create/Edit Modal
  const [formModal, setFormModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({ customer_name: '', phone: '', city: '' });
  const [saving, setSaving] = useState(false);

  // Detail Modal
  const [detailModal, setDetailModal] = useState({ open: false, customer: null, loading: false });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        String(c.customer_name || '').toLowerCase().includes(q) ||
        String(c.city || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q) ||
        String(c.cust_id).includes(q)
    );
  }, [customers, search]);

  const openCreate = () => {
    setFormModal({ open: true, editing: null });
    setForm({ customer_name: '', phone: '', city: '' });
  };

  const openEdit = (customer) => {
    setFormModal({ open: true, editing: customer });
    setForm({
      customer_name: customer.customer_name || '',
      phone: customer.phone || '',
      city: customer.city || '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.customer_name.trim() || !form.phone.trim() || !form.city.trim()) {
      toast.error('Name, phone, and city are required.');
      return;
    }

    setSaving(true);
    try {
      if (formModal.editing) {
        await customersApi.update(formModal.editing.cust_id, {
          customer_name: form.customer_name.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
        });
        toast.success('Customer updated successfully.');
      } else {
        await customersApi.create({
          customer_name: form.customer_name.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
        });
        toast.success('Customer created successfully.');
      }
      setFormModal({ open: false, editing: null });
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save customer.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (customer) => {
    if (!window.confirm(`Delete customer "${customer.customer_name}" (#${customer.cust_id})?`)) {
      return;
    }
    try {
      await customersApi.remove(customer.cust_id);
      toast.success('Customer deleted.');
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete customer.'));
    }
  };

  const handleViewDetails = async (custId) => {
    setDetailModal({ open: true, customer: null, loading: true });
    try {
      const detail = await customersApi.getById(custId);
      setDetailModal({ open: true, customer: detail, loading: false });
    } catch (err) {
      setDetailModal({ open: false, customer: null, loading: false });
      toast.error(extractApiError(err, 'Could not load customer details.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-100 p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, city, phone, or ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm focus:border-zepto-purple focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-zepto-pink hover:bg-zepto-pink-hover px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Customer ID</th>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">City</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                    No customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => (
                  <tr
                    key={customer.cust_id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-extrabold text-zepto-purple">
                      #{customer.cust_id}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      {customer.customer_name}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{customer.phone}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        <MapPin className="h-3 w-3 text-zepto-pink" />
                        {customer.city}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(customer.cust_id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(customer)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(customer)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Customer Modal */}
      <Modal
        isOpen={formModal.open}
        onClose={() => setFormModal({ open: false, editing: null })}
        title={
          formModal.editing
            ? `Edit Customer #${formModal.editing.cust_id}`
            : 'Add New Customer'
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
              Customer Name *
            </label>
            <input
              type="text"
              required
              value={form.customer_name}
              onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
              placeholder="e.g. Aarav Sharma"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-zepto-purple focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                Phone *
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="9876543210"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-zepto-purple focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                placeholder="Mumbai"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-zepto-purple focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormModal({ open: false, editing: null })}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-zepto-pink hover:bg-zepto-pink-hover px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {saving ? 'Saving...' : formModal.editing ? 'Save Changes' : 'Create Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Detail Modal */}
      <Modal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, customer: null, loading: false })}
        title="Customer Profile"
      >
        {detailModal.loading ? (
          <p className="text-sm text-slate-500 py-4">Loading customer profile...</p>
        ) : detailModal.customer ? (
          <div className="space-y-3 text-sm">
            <div className="rounded-xl bg-zepto-lavender/60 p-4">
              <p className="text-xs font-bold text-zepto-purple">
                Customer #{detailModal.customer.cust_id}
              </p>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                {detailModal.customer.customer_name}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 pt-1 text-slate-700">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{detailModal.customer.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>{detailModal.customer.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{detailModal.customer.email || 'No email on file'}</span>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
