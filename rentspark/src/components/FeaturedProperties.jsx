import React, { useState, useEffect } from 'react';
import PropertyCard from './PropertyCard';
import { getProperties } from '../api';
import { Link } from 'react-router-dom';

export default function FeaturedProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const data = await getProperties({ limit: 8, available: true });
        setProperties(data);
        setHasError(false);
      } catch {
        setProperties([]);
        setHasError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  return (
    <section className="pb-20 pt-6 md:pt-10 bg-gray-900">
      <div className="max-w-[90rem] mx-auto px-4 md:px-10">
        <div className="flex justify-between items-end mb-6 md:mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Featured Properties</h2>
            <p className="text-gray-400 max-w-2xl text-lg">
              Explore our handpicked selection of top-rated rentals offering the best amenities, locations, and value.
            </p>
          </div>
          <Link 
            to="/rentals" 
            className="hidden md:flex items-center text-blue-400 font-semibold hover:text-blue-300 transition-colors"
          >
            Explore All 
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {properties.map(property => (
              <PropertyCard 
                key={property.id} 
                property={property} 
                id={`featured-${property.id}`}
              />
            ))}
          </div>
        ) : (
          <div className="border border-gray-700 bg-gray-950/60 rounded-xl px-6 py-12 text-center">
            <h3 className="text-xl font-bold text-white mb-2">{hasError ? "Couldn't load featured properties" : "No featured properties available"}</h3>
            <p className="text-gray-400 mb-6">
              {hasError ? "Please check your connection and try again." : "All featured properties are currently booked. Browse all rentals to find your next home."}
            </p>
            {!hasError && (
              <Link
                to="/rentals"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Browse All Rentals
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              </Link>
            )}
          </div>
        )}
        
        <div className="mt-12 text-center md:hidden">
          <Link 
            to="/rentals" 
            className="inline-flex items-center text-blue-400 font-semibold hover:text-blue-300 transition-colors"
          >
            Explore All Properties
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
          </Link>
        </div>
      </div>
    </section>
  );
}