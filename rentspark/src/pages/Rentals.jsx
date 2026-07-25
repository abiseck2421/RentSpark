import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import FilterSidebar from '../components/FilterSidebar';
import PropertyCard from '../components/PropertyCard';
import MapView from '../components/MapView';
import { getProperties } from '../api';

const Rentals = () => {
  const { state } = useLocation();
  const [properties, setProperties] = useState([]);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [hoveredPropertyId, setHoveredPropertyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [locationFilter, setLocationFilter] = useState(state?.locationFilter || '');
  const [typeFilter, setTypeFilter] = useState(state?.typeFilter || '');
  const [maxPriceFilter, setMaxPriceFilter] = useState(state?.maxPriceFilter || '');
  const [hasError, setHasError] = useState(false);

  const fetchProperties = async () => {
    try {
      const data = await getProperties({
        type: typeFilter,
        maxPrice: maxPriceFilter,
        available: onlyAvailable
      });
      setProperties(data);
      setHasError(false);
    } catch (err) {
      console.error("Fetch failed:", err);
      setProperties([]);
      setHasError(true);
    }
  };

  // Apply API fetching when filters change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getProperties({
      type: typeFilter,
      maxPrice: maxPriceFilter,
      available: onlyAvailable
    })
      .then((data) => {
        if (!cancelled) {
          setProperties(data);
          setHasError(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Fetch failed:", err);
          setProperties([]);
          setHasError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [typeFilter, maxPriceFilter, onlyAvailable]);

  // Location filter remains local, while others are offloaded to Backend API
  const filteredProperties = properties.filter(property => {
    if (locationFilter && !property.location.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    return true;
  });

  const handleMarkerClick = (id) => {
    setHoveredPropertyId(id);
    const element = document.getElementById(`property-${id}`);
    const mainEl = element?.closest('main');
    if (element && mainEl) {
      const elRect = element.getBoundingClientRect();
      const mainRect = mainEl.getBoundingClientRect();
      const targetScroll = mainEl.scrollTop + (elRect.top - mainRect.top) - (mainRect.height / 2) + (elRect.height / 2);
      mainEl.scrollTo({ top: targetScroll, behavior: 'smooth' });
      element.classList.add('ring-4', 'ring-yellow-400');
      setTimeout(() => {
        element.classList.remove('ring-4', 'ring-yellow-400');
      }, 1500);
    }
  };

  return (
    <div className="bg-gray-50 font-sans">
      <Navbar />
      <div className="flex flex-col md:flex-row md:h-screen md:overflow-hidden pt-16 md:pt-20 pb-16 md:pb-0">
        {/* 1. Left Sidebar (Filters) */}
        <FilterSidebar 
          onlyAvailable={onlyAvailable}
          setOnlyAvailable={setOnlyAvailable}
          locationFilter={locationFilter}
          setLocationFilter={setLocationFilter}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          maxPriceFilter={maxPriceFilter}
          setMaxPriceFilter={setMaxPriceFilter}
          mobileOpen={mobileFilterOpen}
          onMobileClose={() => setMobileFilterOpen(false)}
        />

        {/* 2. Center (Property Listings) */}
        <main className="flex-1 bg-gray-50 px-3 py-4 md:p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-end mb-4 md:mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">Rentals in RentSpark</h1>
                {!loading && (
                  <p className="text-gray-500 mt-1 font-medium">Find your perfect home from {filteredProperties.length} matches</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-6 pb-20 w-fit mx-auto">
              {loading ? (
                <div className="col-span-full flex justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : filteredProperties.length > 0 ? (
                filteredProperties.map(property => (
                  <PropertyCard 
                    key={property.id} 
                    id={`property-${property.id}`}
                    property={property} 
                    isHovered={hoveredPropertyId === property.id}
                    onMouseEnter={() => setHoveredPropertyId(property.id)}
                    onMouseLeave={() => setHoveredPropertyId(null)}
                  />
                ))
              ) : (
                <div className="col-span-full py-20 px-6 flex flex-col items-center justify-center text-center bg-white rounded-2xl border-2 border-dashed border-gray-300">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                  </div>
                  {hasError ? (
                    <>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">Couldn't load properties</h3>
                      <p className="text-gray-500 max-w-sm mb-6">Properties could not be loaded right now. Please check your connection and try again.</p>
                    </>
                  ) : onlyAvailable && !locationFilter && !typeFilter && !maxPriceFilter ? (
                    <>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">All properties are booked</h3>
                      <p className="text-gray-500 max-w-sm mb-6">There are no available rentals right now. Turn off the filter to browse all listings.</p>
                      <button 
                        onClick={() => {
                          setLoading(true);
                          setOnlyAvailable(false);
                        }}
                        className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                      >
                        Show All Properties
                      </button>
                    </>
                  ) : (
                    <>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">No matching properties</h3>
                      <p className="text-gray-500 max-w-sm mb-6">We couldn't find any rentals that match your current filters. Try adjusting your search criteria.</p>
                      <button 
                        onClick={() => {
                          setLoading(true);
                          setOnlyAvailable(false);
                          setLocationFilter('');
                          setTypeFilter('');
                          setMaxPriceFilter('');
                        }}
                        className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm cursor-pointer"
                      >
                        Clear All Filters
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>

        {/* 3. Right (Map View) */}
        <MapView 
          properties={filteredProperties} 
          hoveredPropertyId={hoveredPropertyId}
          onMarkerClick={handleMarkerClick}
          onMarkerHover={(id) => setHoveredPropertyId(id)}
        />
      </div>

      {/* Floating filter button - mobile only */}
      <button
        onClick={() => setMobileFilterOpen(true)}
        className="md:hidden fixed bottom-20 right-4 z-50 bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all cursor-pointer active:scale-95"
      >
        <SlidersHorizontal size={22} />
      </button>

      <BottomNav />
    </div>
  );
};

export default Rentals;