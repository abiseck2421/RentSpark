import React from 'react';
import { Link } from 'react-router-dom';

const SIZES = {
  standard: {
    bodyPadding: 'p-2 sm:p-4',
    rentRow: 'items-end justify-between pt-2 sm:pt-3',
    rentBlock: '',
    rentLabel: '',
    rentValue: '',
    statusGroup: 'shrink-0',
    ping: '',
    statusText: '',
    footer: 'px-2.5 py-2.5 sm:px-4 sm:py-3',
    cta: 'py-2 sm:py-2.5 text-sm',
  },
  compact: {
    bodyPadding: 'p-2',
    rentRow: 'items-center justify-between gap-1.5 pt-2',
    rentBlock: 'min-w-0',
    rentLabel: 'truncate',
    rentValue: 'truncate',
    statusGroup: 'shrink min-w-0',
    ping: 'hidden',
    statusText: 'truncate',
    footer: 'px-2.5 py-2',
    cta: 'py-2 text-xs',
  },
};

const PropertyCard = ({ property, id, isHovered, onMouseEnter, onMouseLeave, size = 'standard' }) => {
  const s = SIZES[size] || SIZES.standard;
  return (
    <div 
      id={id}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`h-full bg-gray-800 rounded-2xl shadow-lg transition-all duration-300 border overflow-hidden flex flex-col group transform ${isHovered ? '-translate-y-2 border-blue-500 shadow-blue-500/20' : 'hover:-translate-y-1 border-gray-700'}`}
    >
      <Link to={`/property/${property.id}`} className="block">
        <div className="relative aspect-[4/3] flex-shrink-0 overflow-hidden">
          <img 
            src={property.image || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800"} 
            alt={property.title} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-gray-900/80 backdrop-blur text-white text-xs sm:text-base font-medium px-2 py-0.5 sm:px-3 rounded-full border border-gray-700">
            {property.type}
          </div>
          <div className="absolute bottom-3 left-3 bg-gray-900/80 backdrop-blur text-white text-xs font-semibold px-2 py-1 rounded-lg flex items-center">
            <svg className="w-3.5 h-3.5 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
            {property.rating || "4.8"}
          </div>
        </div>
        
        <div className={`${s.bodyPadding} flex-1 flex flex-col justify-between`}>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1 leading-tight mb-1.5 sm:mb-2 group-hover:text-blue-400 transition-colors">{property.title}</h3>
            
            <p className="text-gray-400 mb-2 sm:mb-3 flex items-center text-xs sm:text-sm font-medium">
              <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              {property.location}
            </p>
          </div>
          
          <div className={`flex border-t border-gray-700 ${s.rentRow}`}>
            <div className={s.rentBlock}>
              <p className={`text-[10px] sm:text-xs font-semibold text-gray-400 uppercase tracking-widest mb-0.5 whitespace-nowrap ${s.rentLabel}`}>Monthly Rent</p>
              <p className={`text-sm sm:text-base font-black text-white tracking-tight ${s.rentValue}`}>₹{Number(property.price).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className={`flex items-center gap-1.5 ${s.statusGroup}`}>
              <span className="flex h-2 w-2 relative shrink-0">
                {property.available ? (
                  <>
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 ${s.ping}`}></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-500"></span>
                )}
              </span>
              <span className={`${property.available ? 'text-green-400' : 'text-gray-500'} font-bold text-[10px] sm:text-xs whitespace-nowrap ${s.statusText}`}>
                {property.available ? 'Available' : 'Booked'}
              </span>
            </div>
          </div>
        </div>
      </Link>
      
      <div className={`bg-gray-800 group-hover:bg-gray-750 transition-colors border-t border-gray-700 ${s.footer}`}>
        <Link
          to={`/property/${property.id}`}
          className={`block w-full rounded-xl font-bold transition-all duration-200 text-center ${s.cta} ${
            property.available 
              ? 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800' 
              : 'bg-gray-700 text-gray-500'
          }`}
        >
          {property.available ? 'View Details' : 'Unavailable'}
        </Link>
      </div>
    </div>
  );
};

export default PropertyCard;