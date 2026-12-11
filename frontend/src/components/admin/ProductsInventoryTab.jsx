import { useMemo, useState } from 'react';
import {
  Plus,
  Edit3,
  PackagePlus,
  Search,
  AlertTriangle,
  Boxes,
} from 'lucide-react';
import { inventoryApi, productsApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { extractApiError, formatINR } from '../../utils/formatters';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import ProductArtwork from '../common/ProductArtwork';

export default function ProductsInventoryTab({ products, inventory, onReload }) {
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Add/Edit Product Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodForm, setProdForm] = useState({ prod_name: '', price: '', category: '' });
  const [savingProduct, setSavingProduct] = useState(false);

  // Stock Modal (Initialize or Replenish)
  const [stockModal, setStockModal] = useState({ open: false, mode: 'init', product: null });
  const [stockQty, setStockQty] = useState('');
  const [savingStock, setSavingStock] = useState(false);

  const inventoryMap = useMemo(() => {
    const map = new Map();
    inventory.forEach((item) => map.set(item.product_id, item.quantity_in_stock));
    return map;
  }, [inventory]);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.product_category).filter(Boolean));
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const mergedRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .map((p) => {
        const hasStockRecord = inventoryMap.has(p.product_id);
        const stock = hasStockRecord ? inventoryMap.get(p.product_id) : null;
        return { ...p, hasStockRecord, stock };
      })
      .filter((row) => {
        const matchesSearch =
          !q ||
          String(row.prod_name).toLowerCase().includes(q) ||
          String(row.product_category).toLowerCase().includes(q) ||
          String(row.product_id).includes(q);
        const matchesCat =
          categoryFilter === 'All' || row.product_category === categoryFilter;
        const matchesLow =
          !lowStockOnly || (row.hasStockRecord && row.stock < 20) || !row.hasStockRecord;
        return matchesSearch && matchesCat && matchesLow;
      });
  }, [products, inventoryMap, search, categoryFilter, lowStockOnly]);

  const openAddProduct = () => {
    setEditingProduct(null);
    setProdForm({ prod_name: '', price: '', category: '' });
    setProductModalOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProdForm({
      prod_name: product.prod_name,
      price: String(product.product_price),
      category: product.product_category,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const numericPrice = Number(prodForm.price);
    if (!prodForm.prod_name.trim() || !prodForm.category.trim()) {
      toast.error('Product name and category are required.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error('Price must be a positive number.');
      return;
    }

    setSavingProduct(true);
    try {
      if (editingProduct) {
        const payload = {
          price: numericPrice,
          category: prodForm.category.trim(),
        };
        if (prodForm.prod_name.trim() !== editingProduct.prod_name) {
          payload.prod_name = prodForm.prod_name.trim();
        }
        await productsApi.update(editingProduct.product_id, payload);
        toast.success('Product updated successfully.');
      } else {
        await productsApi.create({
          prod_name: prodForm.prod_name.trim(),
          price: numericPrice,
          category: prodForm.category.trim(),
        });
        toast.success('Product created successfully.');
      }
      setProductModalOpen(false);
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save product.'));
    } finally {
      setSavingProduct(false);
    }
  };

  const openStockModal = (product, mode) => {
    setStockModal({ open: true, mode, product });
    setStockQty('');
  };

  const handleSaveStock = async (e) => {
    e.preventDefault();
    const qty = parseInt(stockQty, 10);
    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error('Quantity must be a positive integer.');
      return;
    }

    setSavingStock(true);
    try {
      const id = stockModal.product.product_id;
      if (stockModal.mode === 'init') {
        await inventoryApi.initStock(id, qty);
        toast.success(`Initialized stock for ${stockModal.product.prod_name} (${qty} units).`);
      } else {
        await inventoryApi.replenishStock(id, qty);
        toast.success(`Added +${qty} units to ${stockModal.product.prod_name}.`);
      }
      setStockModal({ open: false, mode: 'init', product: null });
      await onReload();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update inventory.'));
    } finally {
      setSavingStock(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white border border-slate-100 p-4 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, category, or ID..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm focus:border-zepto-purple focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 focus:border-zepto-purple focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="rounded text-zepto-pink focus:ring-zepto-pink"
            />
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            <span>Low Stock (&lt; 20)</span>
          </label>
        </div>

        <button
          type="button"
          onClick={openAddProduct}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-zepto-pink hover:bg-zepto-pink-hover px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock Level</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mergedRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                    No products match your filters.
                  </td>
                </tr>
              ) : (
                mergedRows.map((row) => {
                  const isLow = row.hasStockRecord && row.stock > 0 && row.stock < 20;
                  const isOut = row.hasStockRecord && row.stock === 0;
                  return (
                    <tr key={row.product_id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <ProductArtwork
                            category={row.product_category}
                            productName={row.prod_name}
                            size="sm"
                            className="!h-11 !w-11 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900">{row.prod_name}</p>
                            <p className="text-xs text-slate-400">ID #{row.product_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-lg bg-zepto-lavender px-2.5 py-1 text-xs font-semibold text-zepto-purple">
                          {row.product_category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-slate-900">
                        {formatINR(row.product_price)}
                      </td>
                      <td className="px-4 py-3.5">
                        {row.hasStockRecord ? (
                          <span className="font-bold text-slate-900">{row.stock} units</span>
                        ) : (
                          <span className="text-xs italic text-slate-400">Not initialized</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {!row.hasStockRecord ? (
                          <Badge label="No Inventory" variant="Unassigned" />
                        ) : isOut ? (
                          <Badge label="Out of Stock" variant="Out of Stock" />
                        ) : isLow ? (
                          <Badge label={`Low Stock (${row.stock})`} variant="Low Stock" />
                        ) : (
                          <Badge label="In Stock" variant="In Stock" />
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditProduct(row)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>

                          {!row.hasStockRecord ? (
                            <button
                              type="button"
                              onClick={() => openStockModal(row, 'init')}
                              className="inline-flex items-center gap-1 rounded-lg bg-zepto-purple hover:bg-zepto-purple-dark px-2.5 py-1.5 text-xs font-semibold text-white transition-colors"
                            >
                              <Boxes className="h-3.5 w-3.5" />
                              Init Stock
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openStockModal(row, 'replenish')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors"
                            >
                              <PackagePlus className="h-3.5 w-3.5" />
                              Replenish
                            </button>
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

      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? `Edit Product #${editingProduct.product_id}` : 'Add New Product'}
        subtitle="Changes sync immediately with the Flask /products catalog."
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
              Product Name (prod_name) *
            </label>
            <input
              type="text"
              required
              value={prodForm.prod_name}
              onChange={(e) => setProdForm((p) => ({ ...p, prod_name: e.target.value }))}
              placeholder="e.g. Amul Taaza Milk 500ml"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-zepto-purple focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                Price in ₹ (price) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={prodForm.price}
                onChange={(e) => setProdForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="e.g. 28"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-zepto-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                Category (category) *
              </label>
              <input
                type="text"
                required
                value={prodForm.category}
                onChange={(e) => setProdForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="e.g. Dairy & Breakfast"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-zepto-purple focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProduct}
              className="rounded-xl bg-zepto-pink hover:bg-zepto-pink-hover px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {savingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Initialize / Replenish Stock Modal */}
      <Modal
        isOpen={stockModal.open}
        onClose={() => setStockModal({ open: false, mode: 'init', product: null })}
        title={
          stockModal.mode === 'init'
            ? `Initialize Stock — ${stockModal.product?.prod_name}`
            : `Replenish Stock — ${stockModal.product?.prod_name}`
        }
        subtitle={
          stockModal.mode === 'init'
            ? 'Creates initial inventory record via POST /inventory/:id'
            : `Current stock: ${stockModal.product?.stock ?? 0} units. Adds quantity via PATCH /inventory/:id`
        }
      >
        <form onSubmit={handleSaveStock} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
              {stockModal.mode === 'init' ? 'Initial Quantity *' : 'Units to Add *'}
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              placeholder="e.g. 50"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-zepto-purple focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStockModal({ open: false, mode: 'init', product: null })}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingStock}
              className="rounded-xl bg-zepto-purple hover:bg-zepto-purple-dark px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {savingStock
                ? 'Updating...'
                : stockModal.mode === 'init'
                ? 'Initialize Stock'
                : 'Add Stock'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
