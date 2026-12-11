import { Clock, ShieldCheck, Sparkles, Truck } from 'lucide-react';

export default function HeroBanner({ productCount = 0, categoryCount = 0 }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zepto-purple-dark via-zepto-purple to-[#6B0F9C] p-6 sm:p-10 text-white shadow-lg">
      {/* Decorative glows */}
      <div
        className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-zepto-pink/30 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-purple-400/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-zepto-pink px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
            <Clock className="h-3.5 w-3.5" />
            <span>10-Minute Delivery</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight">
            Fresh groceries &amp; daily essentials at your door in{' '}
            <span className="text-pink-300">10 minutes</span>
          </h1>

          <p className="text-sm sm:text-base text-purple-100/90 max-w-xl">
            Handpicked produce, chilled dairy, snacks, and pantry staples dispatched straight from
            your nearest micro-fulfillment dark store.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-semibold">
              <Truck className="h-3.5 w-3.5 text-pink-300" />
              Free delivery over ₹199
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Use code ZEPTO10 for 10% off
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Quality assured
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 shrink-0">
          <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 text-center">
            <p className="text-2xl sm:text-3xl font-extrabold">{productCount}</p>
            <p className="text-xs text-purple-200 mt-0.5 font-medium">Products Live</p>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 text-center">
            <p className="text-2xl sm:text-3xl font-extrabold">{categoryCount}</p>
            <p className="text-xs text-purple-200 mt-0.5 font-medium">Categories</p>
          </div>
          <div className="col-span-2 sm:col-span-1 lg:col-span-2 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-pink-200 font-bold">
                Express Promise
              </p>
              <p className="text-lg font-extrabold">10 Mins Avg ETA</p>
            </div>
            <span className="text-3xl" aria-hidden="true">
              ⚡
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
