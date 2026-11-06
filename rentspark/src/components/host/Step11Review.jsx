import React, { useState, useEffect, useCallback } from 'react';
import StepHeader from './StepHeader';

const SPEC_CONFIG = [
  { label: 'Property Type', key: 'type', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
  { label: 'Location', key: 'location', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
  { label: 'Bedrooms', key: 'bedrooms', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 18V8a2 2 0 012-2h10a2 2 0 012 2v10M5 18h14M5 18v1m14-1v1M8 11h8v4H8z" /></svg> },
  { label: 'Bathrooms', key: 'bathrooms', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 14h16M4 14v3a2 2 0 002 2h12a2 2 0 002-2v-3M4 14V7a1 1 0 011-1h2a1 1 0 011 1v2" /></svg> },
  { label: 'Furnished', key: 'furnished', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg> },
  { label: 'Bathroom Type', key: 'bathroom_type', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 14h16M4 14v3a2 2 0 002 2h12a2 2 0 002-2v-3M4 14V7a1 1 0 011-1h2a1 1 0 011 1v2" /></svg> },
];

const AMENITY_ICONS = {
  'wifi': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.07c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.858 15.355-5.858 21.213 0" /></svg>,
  'parking': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 20h14M5 20V4a1 1 0 011-1h12a1 1 0 011 1v16M9 16h6" /></svg>,
  'air conditioning': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 5v14M5 12h14M8 8l8 8M8 16l8-8" /></svg>,
  'kitchen': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21h10M9 3v12a3 3 0 106 0V3" /></svg>,
  'tv': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 7h16M4 7v10a2 2 0 002 2h12a2 2 0 002-2V7M4 7V5a2 2 0 012-2h12a2 2 0 012 2v2" /></svg>,
  'washing machine': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 6h18M3 6v12a2 2 0 002 2h14a2 2 0 002-2V6M3 6l2-2h14l2 2M12 12v4M12 12a2 2 0 100-4 2 2 0 000 4z" /></svg>,
  'security': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  'power backup': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  'gym': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 12H4M6 8l-2 4 2 4m12-8l2 4-2 4M9 5l3-3 3 3M9 19l3 3 3-3" /></svg>,
  'pool': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0zM12 7v5l3 3" /></svg>,
  'elevator': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 20V4a1 1 0 011-1h12a1 1 0 011 1v16M5 20h14M9 20v-4m6 4v-4" /></svg>,
};

const DEFAULT_ICON = <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 13l4 4L19 7" /></svg>;

function getAmenityIcon(name) {
  const key = name.toLowerCase().trim();
  return AMENITY_ICONS[key] || DEFAULT_ICON;
}

export default function Step11Review({ formData, images = [] }) {
  const cover = images.find(Boolean);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const handlePrev = useCallback(() => {
    setSelectedIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setSelectedIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  }, [images.length]);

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

  const specs = SPEC_CONFIG
    .filter((spec) => formData[spec.key] != null && formData[spec.key] !== '')
    .map((spec) => ({
      ...spec,
      value:
        spec.key === 'bathrooms'
          ? formData.bathrooms
          : spec.key === 'price'
          ? `₹${formData.price}/mo`
          : formData[spec.key],
    }));

  const amenities = Array.isArray(formData.amenities) ? formData.amenities : [];

  return (
    <div className="space-y-8">
      <StepHeader
        title="Review your listing"
        subtitle="Take a final look at your property before publishing."
      />

      {cover && (
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4">
            <div
              className="md:col-span-4 aspect-[16/10] relative rounded-xl border-2 border-gray-400 overflow-hidden cursor-pointer"
              onClick={() => { setSelectedIndex(0); setLightboxOpen(true); }}
            >
              <img
                src={cover.preview}
                alt="Cover photo"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/60 text-white text-xs font-semibold rounded-lg backdrop-blur-sm">
                Cover photo
              </span>
            </div>
            {images.length > 1 && (
              <div className="hidden md:grid md:grid-rows-4 md:gap-3">
                {images.slice(1, 5).map((img, i) => (
                  <div
                    key={i}
                    className="relative h-full min-h-0 rounded-xl overflow-hidden border-2 border-gray-400 cursor-pointer"
                    onClick={() => { setSelectedIndex(i + 1); setLightboxOpen(true); }}
                  >
                    <img
                      src={img.preview}
                      alt={`Photo ${i + 2}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {i === 3 && images.length > 5 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl">
                        <span className="text-white text-sm font-bold">+{images.length - 5}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex md:hidden gap-3 overflow-x-auto pb-3">
              {images.slice(1, 5).map((img, i) => (
                <button
                  key={i}
                  onClick={() => { setSelectedIndex(i + 1); setLightboxOpen(true); }}
                  className="relative flex-shrink-0 w-[calc(25%-9px)] aspect-[4/3] rounded-xl overflow-hidden border-2 border-gray-400 cursor-pointer"
                >
                  <img
                    src={img.preview}
                    alt={`Photo ${i + 2}`}
                    className="w-full h-full object-cover"
                  />
                  {i === 3 && images.length > 5 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl">
                      <span className="text-white text-sm font-bold">+{images.length - 5}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
          <div className="md:w-64 flex-shrink-0 space-y-3">
            <div className="bg-gray-50 rounded-xl border border-gray-400 p-5">
              <p className="text-sm text-gray-400 font-medium mb-1">Monthly Rent</p>
              <p className="text-3xl font-black text-gray-900 tracking-tight">
                ₹{formData.price ? Number(formData.price).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : '—'}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl border border-gray-400 p-5">
              <p className="text-sm text-gray-400 font-medium mb-1">Advance Amount</p>
              <p className="text-2xl font-bold text-gray-900 tracking-tight">
                {formData.advance_amount === '' || formData.advance_amount == null
                  ? 'No advance'
                  : `₹${Number(formData.advance_amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
              </p>
            </div>
          </div>
        </div>
      )}

      {formData.title && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Property Title</h3>
          <p className="text-gray-500 leading-relaxed">{formData.title}</p>
        </div>
      )}

      {formData.full_address && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Full Address</h3>
          <p className="text-gray-500 leading-relaxed">{formData.full_address}</p>
        </div>
      )}

      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">About this property</h2>
        <p className="text-gray-500 leading-relaxed whitespace-pre-line">
          {formData.description || 'No description provided.'}
        </p>
      </div>

      {specs.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Property Details</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {specs.map((spec) => (
              <div key={spec.label} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-400">
                <div className="text-blue-500 flex-shrink-0">{spec.icon}</div>
                <div>
                  <p className="text-[10px] sm:text-xs text-gray-400 font-medium uppercase tracking-normal sm:tracking-wider whitespace-nowrap">{spec.label}</p>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900 whitespace-nowrap capitalize">{spec.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {amenities.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Amenities</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {amenities.map((amenity, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-gray-400 bg-gray-50 hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <div className="text-blue-500 flex-shrink-0">{getAmenityIcon(amenity)}</div>
                <span className="text-[11px] sm:text-sm font-medium text-gray-600 capitalize whitespace-nowrap">{amenity}</span>
              </div>
            ))}
          </div>
        </div>
      )}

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

          <div className="max-w-4xl max-h-[85vh] flex items-center justify-center">
            <img
              src={images[selectedIndex]?.preview}
              alt={`Image ${selectedIndex + 1}`}
              className="max-w-full max-h-[85vh] object-contain"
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
            {selectedIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </div>
  );
}
