import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Component to handle map bounds adjusting
const MapController = ({ properties }) => {
  const map = useMap();
  const hasFitted = useRef(false);

  useEffect(() => {
    hasFitted.current = false;
  }, [properties.length]);
  
  useEffect(() => {
    if (!hasFitted.current && properties && properties.length > 0) {
      const validProps = properties.filter(p => p.lat && p.lng);
      if (validProps.length > 0) {
        const bounds = L.latLngBounds(validProps.map(p => [p.lat, p.lng]));
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13, duration: 0.8 });
        hasFitted.current = true;
      }
    }
  }, [properties, map]);

  return null;
};

// Component for User Location auto-center and Locate Me button
const UserLocationController = ({ userLocation, doFlyTo }) => {
  const map = useMap();
  
  useEffect(() => {
    if (userLocation) {
      map.flyTo(userLocation, doFlyTo ? 14 : 13, { duration: 1.5 });
    }
  }, [userLocation, doFlyTo, map]);

  return null;
};

const userLocationIcon = L.divIcon({
  className: 'user-location-marker',
  html: `<div style="
    background-color: #ef4444; 
    width: 18px; 
    height: 18px; 
    border-radius: 50%; 
    border: 3px solid white; 
    box-shadow: 0 0 10px 4px rgba(239, 68, 68, 0.6); 
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -9]
});

const createCustomIcon = (isAvailable, isHovered) => {
  const bgColor = isAvailable ? '#2563eb' : '#9ca3af'; // blue for available, gray for booked
  const border = isHovered ? '3px solid #facc15' : '3px solid white';
  const boxShadow = isHovered ? '0 0 10px 4px rgba(250, 204, 21, 0.5)' : '0 2px 4px rgba(0,0,0,0.3)';
  const zIndex = isHovered ? 1000 : 1;

  return L.divIcon({
    className: 'custom-marker-icon', // remove default white square
    html: `<div style="
      background-color: ${bgColor}; 
      width: 20px; 
      height: 20px; 
      border-radius: 50%; 
      border: ${border}; 
      box-shadow: ${boxShadow}; 
      transition: transform 0.2s, box-shadow 0.2s, border 0.2s;
      z-index: ${zIndex};
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],   // Center the icon over the coordinate
    popupAnchor: [0, -10]   // Popups should appear above the marker
  });
};

const MapView = ({ properties = [], hoveredPropertyId = null, onMarkerClick = null, onMarkerHover = null, className = "w-full md:w-[400px] lg:w-[500px] flex-shrink-0 hidden md:block border-l border-gray-300" }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [locatingTrigger, setLocatingTrigger] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [permissionState, setPermissionState] = useState(null);
  const [showDeniedMessage, setShowDeniedMessage] = useState(false);
  const [hasRequestedLocation, setHasRequestedLocation] = useState(false);

  useEffect(() => {
    if (showDeniedMessage) {
      const timer = setTimeout(() => {
        setShowDeniedMessage(false);
      }, 3500); // Auto-hide after 3.5 seconds
      return () => clearTimeout(timer);
    }
  }, [showDeniedMessage]);

  useEffect(() => {
    if (navigator.permissions) {
      navigator.permissions.query({ name: "geolocation" }).then((result) => {
        setPermissionState(result.state);

        if (result.state === 'granted') {
          requestLocation();
        }

        // Listen for changes
        result.onchange = () => {
          setPermissionState(result.state);
          if (result.state === 'granted') {
            requestLocation();
            setShowDeniedMessage(false);
          }
        };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestLocation = () => {
    // If permission is strictly denied, don't try re-requesting, just show the banner
    if (permissionState === 'denied') {
      setShowDeniedMessage(true);
      return;
    }

    setHasRequestedLocation(true);
    setIsLocating(true);
    setShowDeniedMessage(false);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
          setIsLocating(false);
          setLocatingTrigger(prev => prev + 1);
        },
        (error) => {
          console.warn("Could not get user location:", error);
          setIsLocating(false);
          
          // Check if it was actually denied vs just dismissed
          if (navigator.permissions) {
            navigator.permissions.query({ name: 'geolocation' }).then(res => {
              if (res.state === 'denied') {
                setShowDeniedMessage(true);
              }
              // If res.state is 'prompt', the user dismissed the popup.
              // In this case, we don't show the denied message. The "Use My Location" 
              // button will still be visible since permissionState remains 'prompt'.
            });
          }
        },
        { enableHighAccuracy: true }
      );
    } else {
      setIsLocating(false);
    }
  };

  const handleUseMyLocation = () => {
    if (permissionState === 'denied') {
      setShowDeniedMessage(true);
    } else {
      requestLocation();
    }
  };

  const defaultCenter = [11.465, 78.169];

  return (
    <aside className={`relative h-full z-0 bg-gray-50 ${className}`}>
      
      {/* First-time prompt */}
      {!userLocation && !hasRequestedLocation && !isLocating && !showDeniedMessage && (permissionState === "prompt" || permissionState === null) && (
        <div className="absolute top-6 inset-x-0 flex items-center justify-center z-[2000] pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl shadow-lg border border-blue-100 flex items-center gap-3 pointer-events-auto">
            <span className="text-sm font-medium text-gray-700">
              Use your location to find nearby rentals
            </span>
            <button 
              onClick={handleUseMyLocation}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition shadow-sm ml-2"
            >
              Use My Location
            </button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLocating && (
        <div className="absolute inset-x-0 top-6 flex items-center justify-center pointer-events-none z-[2000]">
          <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-blue-100 flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="text-sm font-medium text-gray-700">Finding your location...</p>
          </div>
        </div>
      )}

      {/* Location Denied Banner */}
      <div 
        className={`absolute inset-x-0 top-6 flex items-center justify-center z-[2000] pointer-events-none transition-all duration-500 ease-out ${
          showDeniedMessage ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
        }`}
      >
        <div className={`bg-white/95 backdrop-blur-md px-5 py-3 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-300 flex items-center gap-3 ${
          showDeniedMessage ? 'pointer-events-auto' : 'pointer-events-none'
        }`}>
          <div className="bg-gray-100 p-1.5 rounded-full shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <span className="text-sm font-medium text-gray-800">
              Location access denied - Showing default area
            </span>
            <button
              onClick={() => setShowDeniedMessage(false)}
              className="pl-2 pr-1 py-1 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

      {/* Legend */}
      <div className="absolute top-4 right-4 z-[1000] bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-gray-200 font-sans text-xs">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-sm shrink-0"></div>
          <span className="text-gray-700 font-semibold tracking-wide">Available</span>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-3.5 h-3.5 rounded-full bg-gray-400 border-2 border-white shadow-sm shrink-0"></div>
          <span className="text-gray-700 font-semibold tracking-wide">Booked</span>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-3.5 h-3.5 rounded-full bg-blue-600 border-[2.5px] border-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)] shrink-0 box-border"></div>
          <span className="text-gray-700 font-semibold tracking-wide">Selected</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-white shadow-[0_0_8px_rgba(239,68,68,0.6)] shrink-0 box-border"></div>
          <span className="text-gray-700 font-semibold tracking-wide">Your Location</span>
        </div>
      </div>

      {/* Locate Me Button */}
      <button 
        onClick={() => {
          if (!userLocation) {
            handleUseMyLocation();
          } else {
            setLocatingTrigger(prev => prev + 1);
          }
        }}
        disabled={isLocating}
        className={`absolute bottom-8 right-6 z-[1000] flex items-center justify-center w-12 h-12 rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.15)] transition-all duration-300 ${isLocating ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-300' : 'bg-white hover:bg-gray-50 hover:scale-105 text-blue-600 active:scale-95'}`}
        title="Locate Me"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
        </svg>
      </button>

      <MapContainer 
        center={defaultCenter} 
        zoom={11} 
        style={{ width: '100%', height: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController properties={properties} />
        <UserLocationController userLocation={userLocation} doFlyTo={locatingTrigger > 0 ? locatingTrigger : false} />

        {/* User Location Marker */}
        {userLocation && (
          <Marker position={userLocation} icon={userLocationIcon}>
            <Popup>
              <div className="font-sans text-sm font-semibold">You are here</div>
            </Popup>
          </Marker>
        )}

        {/* Property Markers */}
        {properties.map(property => {
          if (!property.lat || !property.lng) return null;
          
          const isHovered = property.id === hoveredPropertyId;
          const icon = createCustomIcon(property.available, isHovered);

          return (
            <Marker 
              key={property.id}
              position={[property.lat, property.lng]}
              icon={icon}
              zIndexOffset={isHovered ? 1000 : 0}
              eventHandlers={{
                click: () => onMarkerClick && onMarkerClick(property.id),
                mouseover: () => onMarkerHover && onMarkerHover(property.id),
                mouseout: () => onMarkerHover && onMarkerHover(null),
              }}
            >
              <Popup offset={[0, -10]} maxWidth={280}>
                <div className="p-4 space-y-2 text-sm min-w-[220px]">
                  <h3 className="font-bold text-gray-900 text-base truncate">{property.title}</h3>
                  <p className="text-xl font-black text-green-600">₹{property.price}/month</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    property.available 
                      ? 'bg-green-100 text-green-800 border border-green-200' 
                      : 'bg-red-100 text-red-800 border border-red-200'
                  }`}>
                    {property.available ? 'Available' : 'Booked'}
                  </span>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </aside>
  );
};

export default MapView;