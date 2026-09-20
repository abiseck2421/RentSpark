import React, { useState, useEffect, useRef, useCallback } from 'react';
import PropertyCard from './PropertyCard';
import { getProperties } from '../api';
import { Link } from 'react-router-dom';

export default function FeaturedProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const scrollRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(0);
  const [gap, setGap] = useState(20);

  const getCardsPerView = (width) => {
    if (width < 768) return 2;
    if (width < 1024) return 3;
    if (width < 1280) return 4;
    return 5;
  };

  const getGap = (cpv) => cpv === 2 ? 12 : cpv === 5 ? 20 : 16;

  const updateCardWidth = useCallback(() => {
    if (!scrollRef.current) return;
    const containerWidth = scrollRef.current.offsetWidth;
    const cpv = getCardsPerView(window.innerWidth);
    const newGap = getGap(cpv);
    setGap(newGap);
    setCardWidth(Math.floor((containerWidth - newGap * (cpv - 1) - 1) / cpv));
    scrollRef.current.scrollLeft = 0;
  }, []);

  useEffect(() => {
    if (!scrollRef.current) return;
    updateCardWidth();
    const observer = new ResizeObserver(updateCardWidth);
    observer.observe(scrollRef.current);
    return () => observer.disconnect();
  }, [updateCardWidth, loading]);

  const scroll = (direction) => {
    if (!scrollRef.current || !cardWidth) return;
    const cpv = getCardsPerView(window.innerWidth);
    const currentGap = getGap(cpv);
    scrollRef.current.scrollBy({ left: direction === 'left' ? -(cardWidth + currentGap) : (cardWidth + currentGap), behavior: 'smooth' });
  };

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
    <section className="pb-20 pt-2 md:pt-10 bg-gray-900">
      <div className="max-w-[90rem] mx-auto px-4 md:px-10">
        <div className="flex justify-between items-end mb-6 md:mb-8">
          <div>
            <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">Featured Properties</h2>
            <p className="hidden md:block text-gray-400 max-w-2xl text-sm md:text-lg">
              Explore our handpicked selection of top-rated rentals offering the best amenities, locations, and value.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => scroll('left')} className="p-2 rounded-full border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors cursor-pointer">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
            <button onClick={() => scroll('right')} className="p-2 rounded-full border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors cursor-pointer">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : properties.length > 0 ? (
          <div ref={scrollRef} className="overflow-x-auto pb-4 scrollbar-hide">
            <div className="flex items-stretch" style={{ gap }}>
              {properties.map(property => (
                <div key={property.id} className="flex-none" style={{ width: cardWidth }}>
                  <PropertyCard 
                    property={property} 
                    id={`featured-${property.id}`}
                  />
                </div>
              ))}
              <Link
                to="/rentals"
                className="flex-none bg-gray-800 rounded-2xl border border-gray-700 flex flex-col items-center justify-center gap-3 hover:border-blue-500 hover:bg-gray-750 transition-all duration-300 group"
                style={{ width: cardWidth }}
              >
                <div className="w-12 h-12 rounded-full bg-blue-600/20 flex items-center justify-center group-hover:bg-blue-600/30 transition-colors">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                </div>
                <span className="text-white font-bold text-sm group-hover:text-blue-400 transition-colors">View All</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="border border-gray-700 bg-gray-950/60 rounded-xl px-6 py-12 text-center">
            <h3 className="text-lg font-bold text-white mb-2">{hasError ? "Couldn't load featured properties" : "No featured properties available"}</h3>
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
      </div>
    </section>
  );
}