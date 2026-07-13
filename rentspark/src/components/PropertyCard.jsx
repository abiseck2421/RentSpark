import React from 'react';
import { Link } from 'react-router-dom';

const PropertyCard = ({ property, id, isHovered, onMouseEnter, onMouseLeave }) => {
  return (
    <div 
      id={id}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`bg-gray-800 rounded-2xl shadow-lg transition-all duration-300 border overflow-hidden flex flex-col group transform ${isHovered ? '-translate-y-2 border-blue-500 shadow-blue-500/20' : 'hover:-translate-y-1 border-gray-700'}`}
    >
      <Link to={`/property/${property.id}`} className="block">
        <div className="relative aspect-[4/3] flex-shrink-0 overflow-hidden">
          <img 
            src={property.image || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800"} 
            alt={property.title} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute top-3 right-3 bg-gray-900/80 backdrop-blur text-white text-base font-medium px-3 py-0.5 rounded-full border border-gray-700">
            {property.type}
          </div>
          <div className="absolute bottom-3 left-3 bg-gray-900/80 backdrop-blur text-white text-xs font-semibold px-2 py-1 rounded-lg flex items-center">
            <svg className="w-3.5 h-3.5 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
            {property.rating || "4.8"}
          </div>
        </div>
        
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white line-clamp-1 leading-tight mb-2 group-hover:text-blue-400 transition-colors">{property.title}</h3>
            
            <p className="text-gray-400 mb-3 flex items-center text-sm font-medium">
              <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              {property.location}
            </p>
          </div>
          
          <div className="flex items-end justify-between pt-3 border-t border-gray-700">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-0.5 whitespace-nowrap">Monthly Rent</p>
              <p className="text-base font-black text-white tracking-tight">₹{Number(property.price).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="text-right flex items-center gap-2">
              {property.available ? (
                <>
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  <span className="text-green-400 font-bold text-xs">Available</span>
                </>
              ) : (
                <>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gray-500"></span>
                  <span className="text-gray-500 font-bold text-xs">Booked</span>
                </>
              )}
            </div>
          </div>
        </div>
      </Link>
      
      <div className="px-4 py-3 bg-gray-800 group-hover:bg-gray-750 transition-colors border-t border-gray-700">
        <Link
          to={`/property/${property.id}`}
          className={`block w-full py-2.5 rounded-xl font-bold transition-all duration-200 text-center text-sm ${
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