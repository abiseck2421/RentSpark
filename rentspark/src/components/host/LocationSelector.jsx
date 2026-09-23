import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Loader2, Search, Check } from 'lucide-react';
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
  const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${lat}&lon=${lng}`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) throw new Error('reverse geocode failed');
    const data = await res.json();
    return { display: data.display_name || fallback, address: data.address || null };
  } catch {
    return { display: fallback, address: null };
  }
};

const buildShortLocation = (address, displayName) => {
  const city =
    address?.city || address?.town || address?.village || address?.municipality || address?.county || '';
  const state = address?.state || address?.state_district || '';
  const parts = [city, state].filter(Boolean);
  if (parts.length > 0) return parts.join(', ');
  if (displayName) {
    const segments = displayName.split(',').map(s => s.trim()).filter(Boolean);
    if (segments.length >= 2) return segments.slice(-2).join(', ');
    if (segments.length === 1) return segments[0];
  }
  return '';
};

export default function LocationSelector({ formData, handleSelect }) {
  const hasCoords = formData.lat && formData.lng;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(
    hasCoords ? [Number(formData.lat), Number(formData.lng)] : null
  );
  const [pinnedAddress, setPinnedAddress] = useState('');
  const [pinnedResolved, setPinnedResolved] = useState(false);
  const [searching, setSearching] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [flyTarget, setFlyTarget] = useState(null);

  const defaultCenter = [11.465, 78.169];

  const applyPlace = (lat, lng, displayName, address) => {
    handleSelect('lat', lat);
    handleSelect('lng', lng);
    if (displayName && !formData.full_address?.trim()) {
      handleSelect('full_address', displayName);
    }
    const short = buildShortLocation(address, displayName);
    if (short && !formData.location?.trim()) {
      handleSelect('location', short);
    }
  };

  const handlePick = async (lat, lng) => {
    setSelected([lat, lng]);
    setResolving(true);
    const { display, address } = await reverseGeocode(lat, lng);
    setResolving(false);
    setPinnedAddress(display);
    setPinnedResolved(display !== `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    applyPlace(lat, lng, display, address);
  };

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`
      );
      if (!res.ok) throw new Error('search failed');
      const data = await res.json();
      if (data.length === 0) {
        toast.error('Location not found. Try a different place name.');
        setResults([]);
        return;
      }
      setResults(data);
    } catch {
      toast.error('Could not find that location.');
    } finally {
      setSearching(false);
    }
  };

  const handleSelectResult = place => {
    const lat = Number(place.lat);
    const lng = Number(place.lon);
    setSelected([lat, lng]);
    setFlyTarget([lat, lng]);
    setResults([]);
    setQuery('');
    setPinnedAddress(place.display_name || '');
    setPinnedResolved(Boolean(place.display_name));
    applyPlace(lat, lng, place.display_name, place.address);
  };

  const handleInputChange = e => {
    setQuery(e.target.value);
    if (results.length > 0) setResults([]);
  };

  return (
    <div>
      <div className="mb-4">
        <InputField
          label="Search the area"
          name="mapQuery"
          value={query}
          onChange={handleInputChange}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
          icon={Search}
          placeholder="Type a place name and press Search"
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

      {results.length > 0 && (
        <div className="mb-4 rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100 shadow-sm">
          {results.map(place => (
            <button
              type="button"
              key={place.place_id}
              onClick={() => handleSelectResult(place)}
              className="w-full flex items-start gap-3 px-4 py-3 bg-white hover:bg-blue-50 transition-colors text-left cursor-pointer"
            >
              <MapPin size={18} className="text-blue-600 mt-0.5 shrink-0" />
              <span className="text-sm text-gray-800">{place.display_name}</span>
            </button>
          ))}
        </div>
      )}

      <p className="mb-3 text-sm text-gray-500">
        Pick your suggestion above, or click anywhere on the map to set the exact pin.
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

      {selected && (
        <div className="mt-3 flex items-start gap-2 bg-green-50 border border-green-200 rounded-xl p-3">
          <Check size={18} className="text-green-600 mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-800">
              Exact pin set
            </p>
            {pinnedResolved && pinnedAddress ? (
              <p className="text-xs text-gray-600 mt-0.5 break-words">{pinnedAddress}</p>
            ) : (
              <div>
                <p className="text-xs text-gray-600 mt-0.5 break-words">
                  Coordinates: {selected[0].toFixed(5)}, {selected[1].toFixed(5)}
                </p>
                <button
                  type="button"
                  onClick={() => handlePick(selected[0], selected[1])}
                  disabled={resolving}
                  className="mt-1.5 text-xs font-semibold text-green-700 hover:text-green-800 hover:underline transition-colors cursor-pointer disabled:opacity-60"
                >
                  {resolving ? 'Getting the address...' : 'Try again to get the address'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}