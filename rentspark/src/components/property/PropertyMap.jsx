import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export default function PropertyMap({ property }) {
  const hasCoords = property.lat && property.lng;

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-4">Location</h2>
      <div className="rounded-xl overflow-hidden border border-gray-700 relative z-0">
        {hasCoords ? (
          <div className="h-[300px] md:h-[400px]">
            <MapContainer
              center={[property.lat, property.lng]}
              zoom={15}
              scrollWheelZoom={false}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[property.lat, property.lng]}>
                <Popup>
                  <div className="font-medium text-sm text-gray-900">{property.title}</div>
                  <div className="text-xs text-gray-500">{property.location}</div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        ) : (
          <div className="h-[200px] bg-gray-800 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <svg className="w-10 h-10 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              <p className="text-sm">Map location not available</p>
            </div>
          </div>
        )}
        <div className="px-5 py-4 bg-gray-800 border-t border-gray-700">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            <div>
              <p className="text-sm font-medium text-gray-200">{property.location || 'Address not specified'}</p>
              {property.full_address && (
                <p className="text-xs text-gray-400 mt-0.5">{property.full_address}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}