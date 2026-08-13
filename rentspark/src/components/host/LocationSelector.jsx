import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Loader2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import InputField from './InputField';

const pinIcon = L.divIcon({
  className: '',
  html: `<div style="background-color:#2563eb;width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 4px 10px rgba(0,0,0,0.3)"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
  popupAnchor: [0, -26],
});

const MapClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const FlyToController = ({ target }) => {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo(target, 16, { duration: 1.2 });
    }
  }, [target, map]);
  return null;
};

const reverseGeocode = async (lat, lng) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
    );
    if (!res.ok) throw new Error('reverse geocode failed');
    const data = await res.json();
    return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
};

export default function LocationSelector({ formData, handleChange, handleSelect }) {
  const hasCoords = formData.lat && formData.lng;
  const [selected, setSelected] = useState(
    hasCoords ? [Number(formData.lat), Number(formData.lng)] : null
  );
  const [resolving, setResolving] = useState(false);
  const [searching, setSearching] = useState(false);
  const [flyTarget, setFlyTarget] = useState(null);

  const defaultCenter = [11.465, 78.169];

  const handlePick = async (lat, lng) => {
    setSelected([lat, lng]);
    setResolving(true);
    const address = await reverseGeocode(lat, lng);
    setResolving(false);
    handleSelect('location', address);
    handleSelect('lat', lat);
    handleSelect('lng', lng);
  };

  const handleSearch = async () => {
    const query = formData.location.trim();
    if (!query) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&limit=1`
      );
      if (!res.ok) throw new Error('search failed');
      const data = await res.json();
      if (data.length === 0) {
        toast.error('Location not found. Try a different place name.');
        return;
      }
      const place = data[0];
      const lat = Number(place.lat);
      const lng = Number(place.lon);
      setSelected([lat, lng]);
      setFlyTarget([lat, lng]);
      handleSelect('lat', lat);
      handleSelect('lng', lng);
      if (place.display_name) {
        handleSelect('location', place.display_name);
      }
    } catch {
      toast.error('Could not find that location.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <InputField
          label="Location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
          icon={MapPin}
          required
          placeholder="Search a place name"
          inputClassName="py-4 text-base"
          action={
            <button
              type="button"
              onClick={handleSearch}
              disabled={searching}
              className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              title="Search on map"
            >
              {searching ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Search size={18} />
              )}
            </button>
          }
        />
      </div>

      <p className="mb-3 text-sm text-gray-500">
        Type a place name and press Search, or click anywhere on the map to set the pin.
      </p>

      <div className="h-96 sm:h-[26rem] rounded-xl overflow-hidden shadow-sm relative z-0">
        <MapContainer
          center={selected || defaultCenter}
          zoom={13}
          className="h-full w-full"
          style={{ zIndex: 0 }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onPick={handlePick} />
          <FlyToController target={flyTarget} />
          {selected && <Marker position={selected} icon={pinIcon} />}
        </MapContainer>

        {resolving && (
          <div className="absolute top-4 inset-x-0 flex justify-center pointer-events-none z-[1000]">
            <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-blue-100 flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Finding address...</span>
            </div>
          </div>
        )}
      </div>

      {formData.location && (
        <div className="mt-3 flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-xl p-3">
          <MapPin size={18} className="text-blue-600 mt-0.5 shrink-0" />
          <span className="text-sm font-medium text-gray-800 break-words">{formData.location}</span>
        </div>
      )}
    </div>
  );
}