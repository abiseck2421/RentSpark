import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Sparkles } from 'lucide-react';

export default function HostBanner() {
  return (
    <section className="py-14 md:py-24 relative overflow-hidden bg-blue-600">
      <div className="absolute inset-0 z-0 opacity-20">
        <img 
          src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=2573&ixlib=rb-4.0.3" 
          alt="Home interior" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-700 via-blue-800 to-transparent mix-blend-multiply"></div>
      </div>
      
      <div className="relative z-10 max-w-[90rem] mx-auto px-4 md:px-10">
        <div className="bg-gray-900/40 backdrop-blur-md border border-white/10 p-6 md:p-14 rounded-3xl max-w-3xl">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-yellow-400" />
            <h2 className="text-2xl md:text-5xl font-bold text-white">Become a Host</h2>
          </div>
          <p className="text-base md:text-xl text-blue-100 mb-6 md:mb-10 max-w-xl font-light leading-relaxed">
            Earn extra income and unlock new opportunities by sharing your space. It's safe, simple, and you have complete control over your availability and prices.
          </p>
          <Link 
            to="/host" 
            className="inline-flex items-center justify-center px-6 py-3 md:px-8 md:py-4 text-base md:text-lg font-bold text-blue-900 bg-white rounded-xl hover:bg-gray-100 shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] transition-all duration-300 transform hover:-translate-y-1 group"
          >
            <Home className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
            List Your Property
          </Link>
        </div>
      </div>
    </section>
  );
}