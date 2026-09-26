import React from 'react';

export default function ThumbnailRail({ images = [], title, selectedIndex, onSelectIndex, onShowAll, className, itemClassName = 'h-24' }) {
  return (
    <div className={className}>
      {images.slice(0, 4).map((image, i) => (
        <button
          key={i}
          onClick={i === 3 && images.length > 4 ? onShowAll : () => onSelectIndex(i)}
          className={`relative overflow-hidden rounded-lg transition-all duration-200 cursor-pointer w-full ${itemClassName} ${
            selectedIndex === i && !(i === 3 && images.length > 4)
              ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900'
              : 'hover:ring-2 hover:ring-gray-600 hover:ring-offset-1 hover:ring-offset-gray-900'
          }`}
        >
          <img
            src={image.thumbnail_url}
            alt={image.alt_text || `${title} thumbnail ${i + 1}`}
            className="w-full h-full object-cover absolute inset-0"
            loading="lazy"
          />
          {i === 3 && images.length > 4 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
              <span className="text-white text-2xl font-bold">+{images.length - 4}</span>
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
