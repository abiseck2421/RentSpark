import React from 'react';
import StepHeader from './StepHeader';

const AMENITIES = [
  'Wi-Fi',
  'Air Conditioning',
  'Parking',
  'Security',
  'Power Backup',
  'Water Heater',
  'Balcony',
  'Gym',
  'Swimming Pool',
  'Housekeeping',
  'Furnished',
  'Pets Allowed',
];

export default function Step5Amenities({ amenities, toggleAmenity }) {
  return (
    <div>
      <StepHeader
        eyebrow="Step 5 of 8"
        title="What amenities do you offer?"
        subtitle="Select all the features your place includes."
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {AMENITIES.map(amenity => {
          const isSelected = amenities.includes(amenity);
          return (
            <label
              key={amenity}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-sm'
                  : 'border-gray-200 bg-gray-50 hover:bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleAmenity(amenity)}
                className="sr-only"
              />
              <div
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0 ${
                  isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-400 bg-white'
                }`}
              >
                {isSelected && (
                  <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span
                className={`text-sm font-medium transition-colors ${
                  isSelected ? 'text-blue-700' : 'text-gray-600'
                }`}
              >
                {amenity}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}