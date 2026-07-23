import React, { useState, useEffect, useCallback } from 'react';

export const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800',
];

export default function PropertyGallery({ images, image, title, hideDesktopThumbnails, selectedIndex: externalSelectedIndex, onSelectIndex, lightboxOpen: externalLightboxOpen, onLightboxChange }) {
  const allImages = images?.length > 0 ? images : (image ? [image] : PLACEHOLDER_IMAGES);
  const [internalSelectedIndex, setInternalSelectedIndex] = useState(0);
  const [internalLightboxOpen, setInternalLightboxOpen] = useState(false);

  const selectedIndex = externalSelectedIndex !== undefined ? externalSelectedIndex : internalSelectedIndex;
  const setSelectedIndex = onSelectIndex || setInternalSelectedIndex;
  const lightboxOpen = externalLightboxOpen !== undefined ? externalLightboxOpen : internalLightboxOpen;
  const setLightboxOpen = onLightboxChange || setInternalLightboxOpen;

  const handlePrev = useCallback(() => {
    setSelectedIndex((i) => (i === 0 ? allImages.length - 1 : i - 1));
  }, [allImages.length]);

  const handleNext = useCallback(() => {
    setSelectedIndex((i) => (i === allImages.length - 1 ? 0 : i + 1));
  }, [allImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen, handlePrev, handleNext]);

  return (
    <>
      <div className={`grid grid-cols-1 ${hideDesktopThumbnails ? '' : 'md:grid-cols-4'} gap-3`}>
        <div
          className={`${hideDesktopThumbnails ? 'w-full' : 'md:col-span-3'} aspect-[4/3] md:h-[450px] relative group cursor-pointer overflow-hidden bg-gray-800 rounded-xl`}
          onClick={() => setLightboxOpen(true)}
        >
          <img
            src={allImages[selectedIndex]}
            alt={`${title} - Image ${selectedIndex + 1}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
          <button
            aria-label="Open fullscreen gallery"
            className="absolute bottom-4 right-4 bg-gray-900/90 backdrop-blur text-gray-200 px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity shadow-lg flex items-center gap-2 border border-gray-700"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
            Show all photos
          </button>
        </div>
        {!hideDesktopThumbnails && (
          <div className="hidden md:flex md:flex-col justify-between h-full">
            {allImages.slice(0, 4).map((src, i) => (
              <button
                key={i}
                onClick={i === 3 && allImages.length > 4 ? () => setLightboxOpen(true) : () => setSelectedIndex(i)}
                className={`relative overflow-hidden rounded-lg transition-all duration-200 h-24 cursor-pointer ${
                  selectedIndex === i && !(i === 3 && allImages.length > 4) ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900' : 'hover:ring-2 hover:ring-gray-600 hover:ring-offset-1 hover:ring-offset-gray-900'
                }`}
              >
                <img
                  src={src}
                  alt={`${title} thumbnail ${i + 1}`}
                  className="w-full h-full object-cover absolute inset-0"
                  loading="lazy"
                />
                {i === 3 && allImages.length > 4 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                    <span className="text-white text-2xl font-bold">+{allImages.length - 4}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex md:hidden gap-3 overflow-x-auto pt-5 pb-3 px-1 scrollbar-hide">
        {allImages.slice(0, 4).map((src, i) => (
          <button
            key={i}
            onClick={i === 3 && allImages.length > 4 ? () => setLightboxOpen(true) : () => setSelectedIndex(i)}
              className={`relative overflow-hidden rounded-xl transition-all duration-200 w-[calc(25%-9px)] aspect-[4/3] flex-shrink-0 cursor-pointer ${
                selectedIndex === i && !(i === 3 && allImages.length > 4) ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900' : 'hover:ring-2 hover:ring-gray-600 hover:ring-offset-1 hover:ring-offset-gray-900'
              }`}
          >
            <img
              src={src}
              alt={`${title} thumbnail ${i + 1}`}
              className="w-full h-full object-cover absolute inset-0"
              loading="lazy"
            />
            {i === 3 && allImages.length > 4 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl">
                <span className="text-white text-base font-bold">+{allImages.length - 4}</span>
              </div>
            )}
          </button>
        ))}
      </div>
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center"
          role="dialog"
          aria-label="Image gallery lightbox"
          aria-modal="true"
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors z-10 cursor-pointer"
            aria-label="Close lightbox"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>

          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors p-2 cursor-pointer"
            aria-label="Previous image"
          >
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>

          <div className="max-w-4xl max-h-[85vh] mx-16">
            <img
              src={allImages[selectedIndex]}
              alt={`${title} - Image ${selectedIndex + 1}`}
              className="w-full h-full object-contain"
            />
          </div>

          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors p-2 cursor-pointer"
            aria-label="Next image"
          >
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium">
            {selectedIndex + 1} / {allImages.length}
          </div>
        </div>
      )}
    </>
  );
}