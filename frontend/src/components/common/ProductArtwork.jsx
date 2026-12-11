import { useState } from 'react';
import { getProductImage } from '../../utils/imageMap';
import { getProductVisual } from '../../utils/productVisuals';

export default function ProductArtwork({
  category,
  productName,
  size = 'md',
  showBadge = false,
  className = '',
}) {
  const visual = getProductVisual(category, productName);
  const imageUrl = getProductImage(productName, category);

  const [imgError, setImgError] = useState(false);

  const sizeMap = {
    sm: { container: 'h-16 w-16 rounded-xl', emoji: 'text-2xl', img: 'h-16 w-16' },
    md: { container: 'h-40 w-full rounded-xl', emoji: 'text-5xl', img: 'h-40 w-full' },
    lg: { container: 'h-72 sm:h-80 w-full rounded-2xl', emoji: 'text-8xl', img: 'h-72 sm:h-80 w-full' },
  };

  const styles = sizeMap[size] || sizeMap.md;
  const showImage = imageUrl && !imgError;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${styles.container} ${className} ${
        showImage ? '' : `bg-gradient-to-br ${visual.bg}`
      }`}
    >
      {showImage ? (
        <>
          <img
            src={imageUrl}
            alt={productName || category || 'Product'}
            onError={() => setImgError(true)}
            className={`object-cover ${styles.img} transition-transform duration-300 group-hover:scale-105`}
            loading="lazy"
          />
          {/* Subtle dark overlay so badge text is readable */}
          {showBadge && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
          )}
        </>
      ) : (
        <>
          {/* Fallback emoji artwork */}
          <div
            className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/40 blur-xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -left-6 -bottom-6 h-24 w-24 rounded-full bg-white/30 blur-xl pointer-events-none"
            aria-hidden="true"
          />
          <span
            className={`relative select-none drop-shadow-sm transition-transform duration-300 group-hover:scale-110 ${styles.emoji}`}
            role="img"
            aria-label={productName || category || 'Product'}
          >
            {visual.emoji}
          </span>
        </>
      )}

      {showBadge && (
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide shadow-sm ${
            showImage ? 'bg-white/90 text-zepto-purple' : visual.pillBg
          }`}
        >
          {visual.tagline}
        </span>
      )}
    </div>
  );
}
