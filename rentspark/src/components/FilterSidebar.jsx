import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, X } from 'lucide-react';

const propertyTypes = [
  { label: "All Types", value: "" },
  { label: "Apartment", value: "Apartment" },
  { label: "House", value: "House" },
  { label: "Room", value: "Room" },
  { label: "PG / Co-living", value: "PG" }
];

const FilterContent = ({
  onlyAvailable, setOnlyAvailable,
  locationFilter, setLocationFilter,
  typeFilter, setTypeFilter,
  maxPriceFilter, setMaxPriceFilter,
  onMobileClose
}) => {
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const typeRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (typeRef.current && !typeRef.current.contains(event.target)) {
        setIsTypeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="hidden xl:block text-xl font-bold mb-3 md:mb-6 text-gray-900">Filters</h2>

      <label className="flex items-center space-x-3 cursor-pointer group">
        <div className="relative flex items-center justify-center w-5 h-5">
          <input 
            type="checkbox" 
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
            className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded-md checked:bg-blue-600 checked:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all cursor-pointer bg-white"
          />
          <svg className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">Only show available</span>
      </label>

      <div>
        <hr className="border-gray-300" />

        <div className="flex flex-col space-y-2 mt-6">
          <label className="text-sm font-semibold text-gray-700">Location</label>
          <input 
            type="text" 
            placeholder="Search by neighborhood..."
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400 text-gray-900 font-medium"
          />
        </div>

        <div className="flex flex-col space-y-2 mt-6">
          <label className="text-sm font-semibold text-gray-700">Property Type</label>
          <div className="relative" ref={typeRef}>
            <div 
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all text-gray-900 font-medium cursor-pointer flex justify-between items-center"
              onClick={() => setIsTypeOpen(!isTypeOpen)}
            >
              <span>{propertyTypes.find(t => t.value === typeFilter)?.label || "All Types"}</span>
              <ChevronDown size={16} className={`text-gray-400 transition-transform ${isTypeOpen ? 'rotate-180' : ''}`} />
            </div>
            
            {isTypeOpen && (
              <div className="absolute top-full left-0 w-full mt-1 bg-white rounded-lg shadow-xl border border-gray-300 overflow-hidden z-20">
                {propertyTypes.map((type) => (
                  <div 
                    key={type.value}
                    className="px-4 py-2.5 hover:bg-blue-50 hover:text-blue-600 cursor-pointer text-gray-600 font-medium transition-colors"
                    onClick={() => {
                      setTypeFilter(type.value);
                      setIsTypeOpen(false);
                    }}
                  >
                    {type.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col space-y-2 mt-6">
          <label className="text-sm font-semibold text-gray-700">Max Price (₹)</label>
          <input 
            type="number" 
            min="0"
            step="100"
            placeholder="e.g. 5000"
            value={maxPriceFilter}
            onChange={(e) => setMaxPriceFilter(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400 text-gray-900 font-medium"
          />
        </div>
        
        <div className="flex gap-3 mt-4">
          <button 
            onClick={() => {
              setOnlyAvailable(false);
              setLocationFilter('');
              setTypeFilter('');
              setMaxPriceFilter('');
            }}
            className="flex-1 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 transition-all bg-white border border-gray-300 shadow-sm hover:shadow-md hover:bg-gray-50 rounded-lg active:scale-[0.98] xl:bg-blue-600 xl:text-white xl:hover:bg-blue-700 xl:border-transparent cursor-pointer"
          >
            Reset
          </button>
          <button 
            onClick={onMobileClose}
            className="xl:hidden flex-1 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-all bg-blue-600 shadow-sm hover:shadow-md rounded-lg active:scale-[0.98] cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

const FilterSidebar = ({
  onlyAvailable,
  setOnlyAvailable,
  locationFilter,
  setLocationFilter,
  typeFilter,
  setTypeFilter,
  maxPriceFilter,
  setMaxPriceFilter,
  mobileOpen,
  onMobileClose
}) => {
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const filterProps = {
    onlyAvailable, setOnlyAvailable,
    locationFilter, setLocationFilter,
    typeFilter, setTypeFilter,
    maxPriceFilter, setMaxPriceFilter,
    onMobileClose
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden xl:block w-72 bg-white border-r border-gray-300 p-6 flex-shrink-0 md:overflow-y-auto z-10 shadow-[2px_0_8px_rgba(0,0,0,0.05)] md:sticky md:top-0 md:h-screen">
        <FilterContent {...filterProps} />
      </aside>

      {/* Mobile / tablet slide-over */}
      <div className={`xl:hidden fixed inset-0 z-[60] transition-opacity duration-300 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div
          className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={onMobileClose}
        />
        <div className={`absolute left-0 top-0 bottom-0 w-[85%] max-w-sm md:max-w-lg bg-white shadow-2xl overflow-y-auto transition-transform duration-300 ease-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">Filters</h2>
            <button
              onClick={onMobileClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>
          <div className="p-4">
            <FilterContent {...filterProps} />
          </div>
        </div>
      </div>
    </>
  );
};

export default FilterSidebar;
