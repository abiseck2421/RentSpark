import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function Step1Welcome({ onStart }) {
  return (
    <div className="py-6 text-center">
      <div className="mx-auto w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
        <Sparkles className="text-blue-600" size={28} />
      </div>
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">Become a Host</h2>
      <p className="mt-3 text-gray-600 max-w-md mx-auto leading-relaxed">
        List your property on RentSpark and reach thousands of verified renters. It only takes a
        few minutes.
      </p>
      <button
        onClick={onStart}
        className="mt-8 inline-flex items-center gap-2 px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors duration-300 cursor-pointer"
      >
        Start Listing
        <ArrowRight size={18} />
      </button>
    </div>
  );
}