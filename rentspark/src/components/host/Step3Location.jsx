import React from 'react';
import LocationSelector from './LocationSelector';

export default function Step3Location(props) {
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-6">
        Where is your property located?
      </h2>
      <LocationSelector {...props} />
    </div>
  );
}