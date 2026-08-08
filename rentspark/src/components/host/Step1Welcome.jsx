import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function Step1Welcome({ onStart }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center py-6">
      <div className="text-center md:text-left">
        <div className="mx-auto md:mx-0 w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
          <Sparkles className="text-blue-600" size={28} />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
          Tell us about your property
        </h2>
        <p className="mt-3 text-gray-600 max-w-md mx-auto md:mx-0 leading-relaxed">
          Start with some basic details about the place you'd like to list on RentSpark.
        </p>
        <button
          onClick={onStart}
          className="mt-8 inline-flex items-center gap-2 px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors duration-300 cursor-pointer"
        >
          Start Listing
          <ArrowRight size={18} />
        </button>
      </div>

      <div className="hidden md:block">
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200"
          alt="Property"
          className="w-full h-72 object-cover rounded-2xl shadow-lg"
        />
      </div>
    </div>
  );
}
