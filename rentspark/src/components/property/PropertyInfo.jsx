import React from 'react';

const AMENITY_ICONS = {
  'wifi': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.07c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.858 15.355-5.858 21.213 0" /></svg>,
  'parking': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 20h14M5 20V4a1 1 0 011-1h12a1 1 0 011 1v16M9 16h6" /></svg>,
  'air conditioning': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 5v14M5 12h14M8 8l8 8M8 16l8-8" /></svg>,
  'ac': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 5v14M5 12h14M8 8l8 8M8 16l8-8" /></svg>,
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

export default function PropertyInfo({ property }) {
  const MOCK_SPECS = [
    { label: 'Bedrooms', value: '2', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg> },
    { label: 'Bathrooms', value: '2', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V11a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg> },
    { label: 'Guests', value: '4', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
    { label: 'Property Type', value: 'Apartment', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
    { label: 'Area', value: '1,050 sq.ft', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg> },
    { label: 'Furnished', value: 'Fully', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg> },
  ];

  const MOCK_AMENITIES = ['wifi', 'parking', 'air conditioning', 'ac', 'kitchen', 'tv', 'washing machine', 'security', 'power backup', 'gym', 'pool', 'elevator'];

  const MOCK_DESCRIPTION = 'A beautiful modern apartment in the heart of the city. Walking distance to restaurants, cafes, and shopping areas. The apartment comes with fully furnished rooms, high-speed wifi, and a dedicated parking space.\n\nKey highlights:\n• Prime location with excellent connectivity\n• Fully furnished with modern furniture\n• 24/7 security and power backup\n• Access to rooftop garden and gym';

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white mb-4">About this property</h2>
        <p className="text-gray-300 leading-relaxed whitespace-pre-line">
          {property?.description || MOCK_DESCRIPTION}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {MOCK_SPECS.map((spec) => (
          <div key={spec.label} className="flex items-center gap-3 p-4 bg-gray-800 rounded-xl border border-gray-700">
            <div className="text-blue-400 flex-shrink-0">{spec.icon}</div>
            <div>
              <p className="text-xs text-gray-300 font-medium uppercase tracking-wider">{spec.label}</p>
              <p className="text-sm font-semibold text-white capitalize">{spec.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-lg font-bold text-white mb-4">Amenities</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {MOCK_AMENITIES.map((amenity, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-gray-700 bg-gray-800 hover:border-blue-600 hover:bg-blue-900/20 transition-colors">
              <div className="text-blue-400 flex-shrink-0">{getAmenityIcon(amenity)}</div>
              <span className="text-sm font-medium text-gray-300 capitalize">{amenity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}