import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { SlidersHorizontal, MapPin, ArrowUpDown, ChevronDown, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import FilterSidebar from '../components/FilterSidebar';
import PropertyCard from '../components/PropertyCard';
import MapView from '../components/MapView';
import { getProperties } from '../api';

const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const Rentals = () => {
  const { state } = useLocation();
  const [properties, setProperties] = useState([]);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [hoveredPropertyId, setHoveredPropertyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');
  const [sortOpen, setSortOpen] = useState(false);

  const [locationFilter, setLocationFilter] = useState(state?.locationFilter || '');
  const [typeFilter, setTypeFilter] = useState(state?.typeFilter || '');
  const [maxPriceFilter, setMaxPriceFilter] = useState(state?.maxPriceFilter || '');
  const [hasError, setHasError] = useState(false);

  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1280);
  const sortRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1280);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setSortOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  const sortedProperties = [...filteredProperties].sort((a, b) => {
    if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
    if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
    if (sortBy === 'rating') return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    return 0;
  });

  const hasActiveFilters = onlyAvailable || Boolean(locationFilter) || Boolean(typeFilter) || Boolean(maxPriceFilter);
  const activeSortLabel = sortOptions.find(o => o.value === sortBy)?.label || 'Sort';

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
        {/* 1. Left Sidebar (Filters) - desktop (xl+) only, slide-over below */}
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
            {/* Tablet toolbar - Filter / Sort / Map */}
            <div className="hidden md:flex xl:hidden items-center justify-between gap-3 mb-4 md:mb-6">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="relative flex items-center gap-2 px-4 py-2.5 bg-gray-800 text-white border border-gray-700 rounded-xl font-semibold text-sm shadow-sm hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <SlidersHorizontal size={16} />
                Filters
                {hasActiveFilters && <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full" />}
              </button>

              <div className="flex items-center gap-2">
                <div className="relative" ref={sortRef}>
                  <button
                    onClick={() => setSortOpen(!sortOpen)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 text-white border border-gray-700 rounded-xl font-semibold text-sm shadow-sm hover:bg-gray-700 transition-colors cursor-pointer"
                  >
                    <ArrowUpDown size={16} />
                    <span className="hidden sm:inline">{activeSortLabel}</span>
                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {sortOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-200 py-1.5 z-30">
                      {sortOptions.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => { setSortBy(opt.value); setSortOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${sortBy === opt.value ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:bg-gray-50'}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setMapOpen(!mapOpen)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-sm transition-colors cursor-pointer border ${
                    mapOpen ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-800 text-white border-gray-700 hover:bg-gray-700'
                  }`}
                >
                  <MapPin size={16} />
                  Map
                </button>
              </div>
            </div>

            <div className="flex justify-between items-end mb-4 md:mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">Rentals in RentSpark</h1>
                {!loading && (
                  <p className="text-gray-500 mt-1 font-medium">Find your perfect home from {filteredProperties.length} matches</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-6 pb-20 w-fit mx-auto">
              {loading ? (
                <div className="col-span-full flex justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : filteredProperties.length > 0 ? (
                sortedProperties.map(property => (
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

        {/* 3. Right (Map View) - desktop (xl+) only */}
        {isDesktop && (
          <MapView 
            properties={sortedProperties} 
            hoveredPropertyId={hoveredPropertyId}
            onMarkerClick={handleMarkerClick}
            onMarkerHover={(id) => setHoveredPropertyId(id)}
          />
        )}
      </div>

      {/* Tablet slide-in map panel */}
      {!isDesktop && (
        <div className={`fixed top-16 lg:top-20 right-0 bottom-0 z-40 w-[85%] max-w-md hidden md:block shadow-2xl border-l border-gray-300 transition-transform duration-300 ease-out ${mapOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <MapView
            className="w-full h-full"
            properties={sortedProperties}
            hoveredPropertyId={hoveredPropertyId}
            onMarkerClick={handleMarkerClick}
            onMarkerHover={(id) => setHoveredPropertyId(id)}
          />
          <button
            onClick={() => setMapOpen(false)}
            className="absolute top-3 right-3 z-[2500] w-9 h-9 bg-white shadow-lg border border-gray-300 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close map"
          >
            <X size={18} />
          </button>
        </div>
      )}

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
