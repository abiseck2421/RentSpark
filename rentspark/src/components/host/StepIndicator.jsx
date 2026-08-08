import React from 'react';

const STEP_TITLES = [
  'Welcome',
  'Property Basics',
  'Location',
  'Property Details',
  'Amenities',
  'Photos',
  'Description',
  'Review',
];

export default function StepIndicator({ currentStep, totalSteps = STEP_TITLES.length }) {
  const progress = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step number + current title */}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-900">
          Step {currentStep} of {totalSteps}
        </span>
        <span className="text-sm font-medium text-blue-600">{STEP_TITLES[currentStep - 1]}</span>
      </div>
    </div>
  );
}