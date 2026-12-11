import { useMemo, useState } from 'react';
import {
  Search,
  Bike,
  XCircle,
  ArrowRight,
  CreditCard,
  CheckCircle2,
} from 'lucide-react';
import { deliveriesApi, ordersApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { extractApiError, formatINR } from '../../utils/formatters';
import Badge from '../common/Badge';
import Modal from '../common/Modal';

const STATUS_TABS = ['All', 'Confirmed', 'Assigned', 'Delivered', 'Cancelled'];

const NEXT_DELIVERY_STATUS = {
  Pending: 'Picked Up',
  'Picked Up': 'In Transit',
  'In Transit': 'Delivered',
};

export default function OrdersDeliveriesTab({
  orders,
  deliveries,
  riders,
  onReload,
}) {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  // Assign Rider Modal
  const [assignModal, setAssignModal] = useState({ open: false, order: null });
  const [selectedRiderId, setSelectedRiderId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const deliveryByOrderId = useMemo(() => {
    const map = new Map();
    deliveries.forEach((d) => map.set(d.order_id, d));
    return map;
  }, [deliveries]);

  const riderById = useMemo(() => {
    const map = new Map();
    riders.forEach((r) => map.set(r.rider_id, r));
    return map;
  }, [riders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...orders]
      .sort((a, b) => b.order_id - a.order_id)
      .filter((order) => {
        const matchesStatus =
          statusFilter === 'All' || order.order_status === statusFilter;
        const matchesSearch =
          !q ||
          String(order.order_id).includes(q) ||
          String(order.cust_id).includes(q) ||
          String(order.product_name || '').toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
      });
  }, [orders, statusFilter, search]);

  const handleCancelOrder = async (orderId) => {
    setBusyId(`cancel-${orderId}`);
    try {
      await ordersApi.cancel(orderId);
      toast.success(`Order #${orderId} cancelled & stock restored.`);
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to cancel order.'));
    } finally {
      setBusyId(null);
    }
  };

  const openAssignModal = (order) => {
    setAssignModal({ open: true, order });
    setSelectedRiderId(riders[0] ? String(riders[0].rider_id) : '');
  };

  const handleAssignRider = async (e) => {
    e.preventDefault();
    if (!selectedRiderId) {
      toast.error('Please select a rider.');
      return;
    }

    setAssigning(true);
    try {
      await deliveriesApi.assign({
        order_id: assignModal.order.order_id,
        rider_id: selectedRiderId,
      });
      toast.success(`Rider assigned to Order #${assignModal.order.order_id}.`);
      setAssignModal({ open: false, order: null });
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to assign rider.'));
    } finally {
      setAssigning(false);
    }
  };

  const handleAdvanceStatus = async (delivery) => {
    const nextStatus = NEXT_DELIVERY_STATUS[delivery.delivery_status];
    if (!nextStatus) return;

    setBusyId(`status-${delivery.delivery_id}`);
    try {
      await deliveriesApi.updateStatus(delivery.delivery_id, nextStatus);
      toast.success(`Delivery #${delivery.delivery_id} marked "${nextStatus}".`);
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update delivery status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkPaid = async (delivery) => {
    setBusyId(`pay-${delivery.delivery_id}`);
    try {
      await deliveriesApi.updatePaymentStatus(delivery.delivery_id, 'Paid');
      toast.success(`Payment for Delivery #${delivery.delivery_id} marked Paid.`);
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update payment status.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Pills + Search */}
      <div className="rounded-2xl bg-white border border-slate-100 p-4 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            const count =
              tab === 'All'
                ? orders.length
                : orders.filter((o) => o.order_status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors border ${
                  active
                    ? 'bg-zepto-purple text-white border-zepto-purple'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-zepto-lavender'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer ID, product..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm focus:border-zepto-purple focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-4 py-3.5">Product &amp; Qty</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Order Status</th>
                <th className="px-4 py-3.5">Dispatch &amp; Payment</th>
                <th className="px-5 py-3.5 text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                    No orders found for this filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const delivery = deliveryByOrderId.get(order.order_id);
                  const rider = delivery ? riderById.get(delivery.rider_id) : null;
                  const nextDeliveryStep = delivery
                    ? NEXT_DELIVERY_STATUS[delivery.delivery_status]
                    : null;

                  return (
                    <tr key={order.order_id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-extrabold text-slate-900">#{order.order_id}</p>
                        <p className="text-xs text-slate-500">Customer #{order.cust_id}</p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-900">{order.product_name}</p>
                        <p className="text-xs text-slate-500">
                          Product #{order.product_id} • Qty {order.quantity}
                        </p>
                      </td>

                      <td className="px-4 py-4 font-extrabold text-slate-900">
                        {formatINR(order.order_val)}
                      </td>

                      <td className="px-4 py-4">
                        <Badge label={order.order_status} />
                      </td>

                      <td className="px-4 py-4">
                        {delivery ? (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge label={delivery.delivery_status} />
                              <Badge label={delivery.payment_status} />
                            </div>
                            <p className="text-xs text-slate-500">
                              Delivery #{delivery.delivery_id} •{' '}
                              {rider ? rider.rider_name : `Rider #${delivery.rider_id}`}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {order.order_status === 'Cancelled'
                              ? 'Order cancelled'
                              : 'Awaiting rider'}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {order.order_status === 'Confirmed' && (
                            <>
                              <button
                                type="button"
                                onClick={() => openAssignModal(order)}
                                className="inline-flex items-center gap-1 rounded-lg bg-zepto-purple hover:bg-zepto-purple-dark px-3 py-1.5 text-xs font-bold text-white transition-colors"
                              >
                                <Bike className="h-3.5 w-3.5" />
                                Assign Rider
                              </button>
                              <button
                                type="button"
                                disabled={busyId === `cancel-${order.order_id}`}
                                onClick={() => handleCancelOrder(order.order_id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-bold text-rose-700 disabled:opacity-60 transition-colors"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel
                              </button>
                            </>
                          )}

                          {delivery && nextDeliveryStep && (
                            <button
                              type="button"
                              disabled={busyId === `status-${delivery.delivery_id}`}
                              onClick={() => handleAdvanceStatus(delivery)}
                              className="inline-flex items-center gap-1 rounded-lg bg-zepto-pink hover:bg-zepto-pink-hover px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60 transition-colors"
                            >
                              <span>Mark {nextDeliveryStep}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {delivery &&
                            delivery.delivery_status === 'Delivered' &&
                            delivery.payment_status !== 'Paid' && (
                              <button
                                type="button"
                                disabled={busyId === `pay-${delivery.delivery_id}`}
                                onClick={() => handleMarkPaid(delivery)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60 transition-colors"
                              >
                                <CreditCard className="h-3.5 w-3.5" />
                                Mark Paid
                              </button>
                            )}

                          {delivery &&
                            delivery.delivery_status === 'Delivered' &&
                            delivery.payment_status === 'Paid' && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="h-4 w-4" />
                                Settled
                              </span>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Rider Modal */}
      <Modal
        isOpen={assignModal.open}
        onClose={() => setAssignModal({ open: false, order: null })}
        title={`Dispatch Rider for Order #${assignModal.order?.order_id}`}
        subtitle={`${assignModal.order?.product_name} (Qty ${assignModal.order?.quantity}) • Customer #${assignModal.order?.cust_id}`}
      >
        {riders.length === 0 ? (
          <div className="space-y-3 text-sm text-slate-600">
            <p>No riders found in the database. Seed riders first to dispatch orders.</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAssignModal({ open: false, order: null })}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAssignRider} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                Select Rider *
              </label>
              <select
                value={selectedRiderId}
                onChange={(e) => setSelectedRiderId(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-zepto-purple focus:bg-white focus:outline-none"
              >
                {riders.map((r) => (
                  <option key={r.rider_id} value={r.rider_id}>
                    #{r.rider_id} — {r.rider_name} ({r.city} • {r.phone})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignModal({ open: false, order: null })}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assigning}
                className="rounded-xl bg-zepto-purple hover:bg-zepto-purple-dark px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                {assigning ? 'Assigning...' : 'Assign & Dispatch'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
