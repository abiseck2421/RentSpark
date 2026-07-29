import React, { useState, useRef, useEffect } from "react";
import { Search, MapPin, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SearchBar() {
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [selectedType, setSelectedType] = useState("All Types");
  const [location, setLocation] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [dropdownDirection, setDropdownDirection] = useState("down");
  const typeRef = useRef(null);
  const navigate = useNavigate();

  const propertyTypes = ["All Types", "Apartment", "House", "Room", "PG / Co-living"];

  useEffect(() => {
    function handleClickOutside(event) {
      if (typeRef.current && !typeRef.current.contains(event.target)) {
        setIsTypeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDropdownToggle = () => {
    if (!isTypeOpen && typeRef.current) {
      const rect = typeRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      
      // If there is less than 200px below, but more space above, open UPWARDS
      if (spaceBelow < 200 && rect.top > spaceBelow) {
        setDropdownDirection("up");
      } else {
        setDropdownDirection("down");
      }
    }
    setIsTypeOpen(!isTypeOpen);
  };

  return (
    <div className="bg-white/70 backdrop-blur-3xl rounded-3xl md:rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.3)] border border-white/40 p-1.5 max-md:p-3 max-md:gap-3 w-full mx-auto flex flex-col md:flex-row gap-1 items-center md:p-1 lg:p-1.5 transition-all hover:bg-white/80 hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      <div className="md:flex-[1.5] w-full flex items-center px-4 py-1 max-md:py-3 md:py-0.5 lg:py-1 md:border-r border-gray-200 group border-b md:border-b-0">
        <MapPin className="text-blue-500 mr-2 hidden sm:block" size={18} />
        <div className="w-full">
          <label className="block text-[10px] sm:text-xs md:text-[10px] lg:text-xs font-bold md:font-semibold lg:font-bold text-gray-800 uppercase tracking-widest mb-0.5">Location</label>
          <input 
            type="text" 
            placeholder="Where?" 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full text-gray-900 placeholder-gray-500 font-medium md:font-normal lg:font-medium focus:outline-none bg-transparent text-sm sm:text-base md:text-sm lg:text-base" 
          />
        </div>
      </div>
      
      <div className="md:flex-1 w-full flex items-center px-4 py-1 max-md:py-3 md:py-0.5 lg:py-1 md:border-r border-gray-200 group relative border-b md:border-b-0" ref={typeRef}>
        <div className="w-full">
          <label className="block text-[10px] sm:text-xs md:text-[10px] lg:text-xs font-bold md:font-semibold lg:font-bold text-gray-800 uppercase tracking-widest mb-0.5 cursor-pointer">Property Type</label>
          <div 
            className="w-full flex items-center justify-between text-gray-900 font-medium md:font-normal lg:font-medium bg-transparent cursor-pointer py-0 text-sm sm:text-base md:text-sm lg:text-base"
            onClick={handleDropdownToggle}
          >
            <span>{selectedType}</span>
            <ChevronDown size={16} className={`text-gray-500 transition-transform ${isTypeOpen ? (dropdownDirection === 'up' ? '' : 'rotate-180') : (dropdownDirection === 'up' ? 'rotate-180' : '')}`} />
          </div>
          
          {isTypeOpen && (
            <div className={`absolute left-0 w-[calc(100%-2rem)] mx-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 ${dropdownDirection === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}>
              {propertyTypes.map((type) => (
                <div 
                  key={type}
                  className="px-4 py-2 max-sm:py-3 max-sm:text-base hover:bg-gray-100 hover:text-blue-600 cursor-pointer text-gray-700 font-medium transition-colors text-sm sm:text-base"
                  onClick={() => {
                    setSelectedType(type);
                    setIsTypeOpen(false);
                  }}
                >
                  {type}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="md:flex-1 w-full flex items-center px-4 py-1 max-md:py-3 md:py-0.5 lg:py-1 group border-b md:border-b-0 mb-1 md:mb-0">
        <div className="w-full">
          <label className="block text-[10px] sm:text-xs md:text-[10px] lg:text-xs font-bold md:font-semibold lg:font-bold text-gray-800 uppercase tracking-widest mb-0.5">Max Price</label>
          <input 
            type="number" 
            min="0" 
            step="100" 
            placeholder="₹5000" 
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full text-gray-900 placeholder-gray-500 font-medium md:font-normal lg:font-medium focus:outline-none bg-transparent text-sm sm:text-base md:text-sm lg:text-base" 
          />
        </div>
      </div>

      <button 
        onClick={() => {
          navigate("/rentals", { 
            state: { 
              locationFilter: location, 
              typeFilter: selectedType === "All Types" ? "" : (selectedType === "PG / Co-living" ? "PG" : selectedType), 
              maxPriceFilter: maxPrice 
            } 
          });
        }}
        className="w-[96%] md:w-auto bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 max-md:py-3 md:px-6 md:py-1.5 lg:py-2 md:mr-1 flex items-center justify-center transition-all group cursor-pointer mb-2 md:mb-0 shrink-0"
      >
        <Search size={18} className="xl:mr-1.5" />
        <span className="font-semibold md:font-medium lg:font-semibold text-sm sm:text-base md:text-sm lg:text-base">Search</span>
      </button>
    </div>
  );
}