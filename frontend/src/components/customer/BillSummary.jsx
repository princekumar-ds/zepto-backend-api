import { useState } from 'react';
import { Tag, Truck, CheckCircle2, X } from 'lucide-react';
import { calculateBill, formatINR } from '../../utils/formatters';

export default function BillSummary({
  subtotal,
  promoCode,
  onApplyPromo,
  onClearPromo,
  showPromoInput = true,
}) {
  const [inputCode, setInputCode] = useState(promoCode || '');
  const bill = calculateBill(subtotal, promoCode);

  const handleApply = (e) => {
    e.preventDefault();
    onApplyPromo?.(inputCode.trim().toUpperCase());
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-card space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900">Bill Summary</h3>
        <span className="text-xs font-semibold text-zepto-purple bg-zepto-lavender px-2.5 py-1 rounded-full">
          INR (₹)
        </span>
      </div>

      {/* Free delivery progress */}
      {subtotal > 0 && (
        <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
          {bill.amountToFreeDelivery > 0 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-zepto-pink shrink-0" />
                Add <span className="font-bold text-slate-900">{formatINR(bill.amountToFreeDelivery)}</span> more for{' '}
                <span className="font-bold text-emerald-700">FREE Delivery</span>
              </p>
              <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-zepto-purple to-zepto-pink transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((subtotal / bill.freeDeliveryThreshold) * 100))}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Yay! You unlocked FREE delivery (orders over ₹199)
            </p>
          )}
        </div>
      )}

      {/* Promo code */}
      {showPromoInput && onApplyPromo && (
        <div className="space-y-2">
          <form onSubmit={handleApply} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="Promo code (e.g. ZEPTO10)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs font-semibold uppercase tracking-wide text-slate-800 focus:border-zepto-purple focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-zepto-purple hover:bg-zepto-purple-dark px-4 py-2 text-xs font-bold text-white transition-colors"
            >
              Apply
            </button>
          </form>

          {bill.appliedPromo && (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs">
              <span className="font-semibold text-emerald-800">
                {bill.appliedPromo.code}: {bill.appliedPromo.label}
              </span>
              <button
                type="button"
                onClick={() => {
                  setInputCode('');
                  onClearPromo?.();
                }}
                className="text-emerald-700 hover:text-emerald-900"
                aria-label="Remove promo code"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {bill.promoInvalidReason && (
            <p className="text-xs font-medium text-rose-600">{bill.promoInvalidReason}</p>
          )}

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {['ZEPTO10', 'FIRST50', 'FREEDEL'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setInputCode(code);
                  onApplyPromo(code);
                }}
                className="rounded-md bg-zepto-lavender px-2 py-0.5 text-[11px] font-bold text-zepto-purple hover:bg-purple-200/70 transition-colors"
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Breakdown */}
      <div className="space-y-2.5 border-t border-slate-100 pt-3 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Item Total</span>
          <span className="font-semibold text-slate-900">{formatINR(bill.subtotal)}</span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Delivery Fee</span>
          {bill.deliveryFee === 0 ? (
            <span className="font-bold text-emerald-600">FREE</span>
          ) : (
            <span className="font-semibold text-slate-900">{formatINR(bill.deliveryFee)}</span>
          )}
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Handling Charge</span>
          <span className="font-semibold text-slate-900">{formatINR(bill.handlingCharge)}</span>
        </div>

        {bill.discount > 0 && (
          <div className="flex justify-between text-emerald-700 font-semibold">
            <span>Promo Discount</span>
            <span>-{formatINR(bill.discount)}</span>
          </div>
        )}

        <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-base font-extrabold text-slate-900">
          <span>To Pay</span>
          <span>{formatINR(bill.grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}
