import React from 'react';
import LocationSelector from './LocationSelector';

export default function Step4Map({ formData, handleSelect }) {
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-2">
        Pin the exact location
      </h2>
      <p className="text-gray-500 mb-6">
        Search for the area or click on the map to drop the pin at the exact spot.
      </p>
      <LocationSelector formData={formData} handleSelect={handleSelect} />
    </div>
  );
}