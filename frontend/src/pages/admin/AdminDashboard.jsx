import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  IndianRupee,
  ShoppingCart,
  Boxes,
  Bike,
  AlertTriangle,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  customersApi,
  deliveriesApi,
  inventoryApi,
  ordersApi,
  productsApi,
  ridersApi,
} from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { extractApiError, formatINR } from '../../utils/formatters';
import AdminLayout from '../../components/admin/AdminLayout';
import StatCard from '../../components/admin/StatCard';
import Badge from '../../components/common/Badge';
import ProductsInventoryTab from '../../components/admin/ProductsInventoryTab';
import OrdersDeliveriesTab from '../../components/admin/OrdersDeliveriesTab';
import CustomersTab from '../../components/admin/CustomersTab';
import RidersTab from '../../components/admin/RidersTab';

export default function AdminDashboard({ initialTab = 'overview' }) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [riders, setRiders] = useState([]);
  const [assignedRiders, setAssignedRiders] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadDashboardData = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        const [
          prodData,
          invData,
          orderData,
          deliveryData,
          riderData,
          assignedData,
          customerData,
        ] = await Promise.all([
          productsApi.getAll(),
          inventoryApi.getAll(),
          ordersApi.getAll(),
          deliveriesApi.getAll(),
          ridersApi.getAll(),
          ridersApi.getAssigned(),
          customersApi.getAll(),
        ]);

        setProducts(prodData);
        setInventory(invData);
        setOrders(orderData);
        setDeliveries(deliveryData);
        setRiders(riderData);
        setAssignedRiders(assignedData);
        setCustomers(customerData);
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to sync admin console data.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    loadDashboardData(false);
  }, [loadDashboardData]);

  const kpis = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.order_status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.order_val || 0), 0);

    const activeOrders = orders.filter(
      (o) => o.order_status === 'Confirmed' || o.order_status === 'Assigned'
    ).length;

    const totalStockUnits = inventory.reduce(
      (sum, item) => sum + Number(item.quantity_in_stock || 0),
      0
    );

    const assignedSet = new Set(assignedRiders.map((r) => r.rider_id));

    return {
      totalRevenue,
      activeOrders,
      totalStockUnits,
      fleetCount: riders.length,
      assignedFleetCount: assignedSet.size,
    };
  }, [orders, inventory, riders, assignedRiders]);

  const lowStockItems = useMemo(() => {
    const prodMap = new Map(products.map((p) => [p.product_id, p]));
    return inventory
      .filter((i) => i.quantity_in_stock < 20)
      .map((i) => ({
        ...i,
        product: prodMap.get(i.product_id),
      }))
      .sort((a, b) => a.quantity_in_stock - b.quantity_in_stock);
  }, [inventory, products]);

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => b.order_id - a.order_id).slice(0, 6),
    [orders]
  );

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onRefresh={() => loadDashboardData(true)}
      refreshing={refreshing}
    >
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatINR(kpis.totalRevenue)}
          subtitle={`${orders.filter((o) => o.order_status !== 'Cancelled').length} non-cancelled orders`}
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          title="Active Orders"
          value={kpis.activeOrders}
          subtitle={`${orders.filter((o) => o.order_status === 'Confirmed').length} awaiting dispatch`}
          icon={ShoppingCart}
          accent="pink"
        />
        <StatCard
          title="Total Stock Units"
          value={kpis.totalStockUnits.toLocaleString('en-IN')}
          subtitle={`${lowStockItems.length} low-stock alert(s)`}
          icon={Boxes}
          accent="purple"
        />
        <StatCard
          title="Fleet Count"
          value={kpis.fleetCount}
          subtitle={`${kpis.assignedFleetCount} rider(s) on deliveries`}
          icon={Bike}
          accent="amber"
        />
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-100 p-12 text-center shadow-card">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-zepto-lavender border-t-zepto-pink" />
          <p className="mt-3 text-sm font-semibold text-slate-500">
            Loading operations data...
          </p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Recent Orders */}
              <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-100 p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-zepto-pink" />
                    <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-zepto-purple hover:text-zepto-pink"
                  >
                    Manage All <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {recentOrders.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    No orders placed yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentOrders.map((o) => (
                      <div
                        key={o.order_id}
                        className="flex items-center justify-between py-3 text-sm"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            Order #{o.order_id} • {o.product_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Customer #{o.cust_id} • Qty {o.quantity}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-slate-900">
                            {formatINR(o.order_val)}
                          </span>
                          <Badge label={o.order_status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Low Stock Alerts */}
              <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <h2 className="text-base font-bold text-slate-900">
                      Low Stock (&lt; 20)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-zepto-purple hover:text-zepto-pink"
                  >
                    Replenish <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {lowStockItems.length === 0 ? (
                  <p className="text-sm text-emerald-700 font-medium py-6 text-center">
                    All stocked products are healthy (20+ units).
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {lowStockItems.slice(0, 6).map((item) => (
                      <div
                        key={item.product_id}
                        className="flex items-center justify-between rounded-xl bg-amber-50/70 border border-amber-200/70 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-slate-900 truncate">
                            {item.product?.prod_name || `Product #${item.product_id}`}
                          </p>
                          <p className="text-slate-500">ID #{item.product_id}</p>
                        </div>
                        <Badge
                          label={`${item.quantity_in_stock} left`}
                          variant={item.quantity_in_stock === 0 ? 'Out of Stock' : 'Low Stock'}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <ProductsInventoryTab
              products={products}
              inventory={inventory}
              onReload={() => loadDashboardData(true)}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersDeliveriesTab
              orders={orders}
              deliveries={deliveries}
              riders={riders}
              onReload={() => loadDashboardData(true)}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersTab
              customers={customers}
              onReload={() => loadDashboardData(true)}
            />
          )}

          {activeTab === 'riders' && (
            <RidersTab riders={riders} assignedRiders={assignedRiders} />
          )}
        </>
      )}
    </AdminLayout>
  );
}
