import { getProductVisual } from '../../utils/productVisuals';

export default function CategoryPills({
  categories = [],
  selectedCategory,
  onSelectCategory,
}) {
  return (
    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
      <button
        type="button"
        onClick={() => onSelectCategory('All')}
        className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all border ${
          selectedCategory === 'All'
            ? 'bg-zepto-purple text-white border-zepto-purple shadow-sm'
            : 'bg-white text-slate-700 border-slate-200 hover:border-zepto-purple/40 hover:bg-zepto-lavender'
        }`}
      >
        <span>✨</span>
        <span>All Products</span>
      </button>

      {categories.map((category) => {
        const isActive = selectedCategory === category;
        const visual = getProductVisual(category);
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(category)}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all border ${
              isActive
                ? 'bg-zepto-purple text-white border-zepto-purple shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-zepto-purple/40 hover:bg-zepto-lavender'
            }`}
          >
            <span>{visual.emoji}</span>
            <span>{category}</span>
          </button>
        );
      })}
    </div>
  );
}
