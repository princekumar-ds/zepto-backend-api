export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  const data = error?.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.error) return data.error;
  if (data?.message) return data.message;
  if (error?.message) return error.message;
  return fallback;
}

export const PROMO_CODES = {
  ZEPTO10: {
    code: 'ZEPTO10',
    label: '10% off up to ₹75',
    minOrder: 99,
    computeDiscount: (subtotal) => Math.min(Math.round(subtotal * 0.1), 75),
  },
  FIRST50: {
    code: 'FIRST50',
    label: 'Flat ₹50 off on ₹249+',
    minOrder: 249,
    computeDiscount: () => 50,
  },
  FREEDEL: {
    code: 'FREEDEL',
    label: 'Free delivery on any order',
    minOrder: 1,
    waivesDelivery: true,
    computeDiscount: () => 0,
  },
};

export function calculateBill(subtotal, promoCodeInput = '') {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const FREE_DELIVERY_THRESHOLD = 199;
  const BASE_DELIVERY_FEE = 25;
  const HANDLING_CHARGE = safeSubtotal > 0 ? 5 : 0;

  const normalizedCode = String(promoCodeInput || '').trim().toUpperCase();
  const promo = PROMO_CODES[normalizedCode] || null;
  const promoValid = Boolean(promo && safeSubtotal >= promo.minOrder);

  const rawDeliveryFee =
    safeSubtotal === 0 || safeSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : BASE_DELIVERY_FEE;
  const deliveryFee = promoValid && promo.waivesDelivery ? 0 : rawDeliveryFee;
  const discount = promoValid ? promo.computeDiscount(safeSubtotal) : 0;
  const grandTotal = Math.max(0, safeSubtotal + deliveryFee + HANDLING_CHARGE - discount);
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - safeSubtotal);

  return {
    subtotal: safeSubtotal,
    deliveryFee,
    handlingCharge: HANDLING_CHARGE,
    discount,
    grandTotal,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
    appliedPromo: promoValid ? promo : null,
    promoInvalidReason:
      normalizedCode && !promo
        ? 'Invalid promo code. Try ZEPTO10, FIRST50, or FREEDEL.'
        : normalizedCode && promo && !promoValid
        ? `Minimum order of ${formatINR(promo.minOrder)} required for ${promo.code}.`
        : '',
  };
}
