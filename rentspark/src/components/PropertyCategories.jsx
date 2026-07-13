import React from 'react';
import { Home, Building2, Building, Store, Hotel } from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
  {
    name: "Apartments",
    count: "2,400+ properties",
    icon: <Building2 className="w-10 h-10" />,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Houses",
    count: "1,200+ properties",
    icon: <Home className="w-10 h-10" />,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "PG",
    count: "800+ properties",
    icon: <Hotel className="w-10 h-10" />,
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Villas",
    count: "150+ properties",
    icon: <Home className="w-10 h-10" />,
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Commercial Spaces",
    count: "400+ properties",
    icon: <Store className="w-10 h-10" />,
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Co-Living",
    count: "600+ properties",
    icon: <Building className="w-10 h-10" />,
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=600"
  }
];

export default function PropertyCategories() {
  return (
    <section className="py-12 md:py-20 bg-gray-900">
      <div className="max-w-[90rem] mx-auto px-4 md:px-10">
        <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">Explore Property Types</h2>
        <p className="text-gray-400 max-w-2xl text-sm md:text-lg mb-8 md:mb-12">
          Find exactly what you're looking for. From cozy PGs to luxurious villas, we have it all.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category, index) => (
            <Link 
              to="/rentals" 
              key={index} 
              className="group relative h-36 md:h-48 rounded-2xl overflow-hidden cursor-pointer flex flex-col items-center justify-center p-3 md:p-4 border border-gray-700 bg-gray-800 hover:border-blue-500 transition-colors"
            >
              <div className="absolute inset-0 bg-gray-800 z-0 group-hover:opacity-0 transition-opacity duration-500"></div>
              <img 
                src={category.image} 
                alt={category.name} 
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-40 transition-opacity duration-500 z-0"
              />
              <div className="relative z-10 text-gray-400 group-hover:text-white transition-colors duration-300 mb-3 group-hover:-translate-y-2 transform">
                {category.icon}
              </div>
              <h3 className="relative z-10 font-bold text-white text-sm md:text-base text-center transform group-hover:-translate-y-1 transition-transform duration-300">{category.name}</h3>
              <p className="relative z-10 text-xs text-gray-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">{category.count}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}