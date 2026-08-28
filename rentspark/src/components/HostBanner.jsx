import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Sparkles } from 'lucide-react';

export default function HostBanner() {
  return (
    <section className="py-10 md:py-16 relative overflow-hidden bg-blue-600">
      <div className="absolute inset-0 z-0 opacity-20">
        <img 
          src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=2573&ixlib=rb-4.0.3" 
          alt="Home interior" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-700 via-blue-800 to-transparent mix-blend-multiply"></div>
      </div>
      
      <div className="relative z-10 max-w-[90rem] mx-auto px-4 md:px-10">
        <div className="bg-gray-900/40 backdrop-blur-md border border-white/10 p-5 md:p-10 rounded-3xl max-w-3xl">
          <div className="flex items-center gap-3 mb-3 md:mb-4">
            <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-yellow-400" />
            <h2 className="text-2xl md:text-4xl font-bold text-white">Become a Host</h2>
          </div>
          <p className="text-base md:text-lg text-blue-100 mb-5 md:mb-7 max-w-xl font-light leading-relaxed">
            Earn extra income and unlock new opportunities by sharing your space. It's safe, simple, and you have complete control over your availability and prices.
          </p>
          <Link 
            to="/host" 
            className="inline-flex items-center justify-center px-5 py-2.5 md:px-7 md:py-3.5 text-base md:text-lg font-bold text-blue-900 bg-white rounded-xl hover:bg-gray-100 shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group"
          >
            <Home className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
            List Your Property
          </Link>
        </div>
      </div>
    </section>
  );
}