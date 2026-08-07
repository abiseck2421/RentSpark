import React from 'react';
import { Check } from 'lucide-react';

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

      {/* Full dot rail (large screens) */}
      <div className="hidden xl:flex items-start justify-between mt-6">
        {STEP_TITLES.map((title, index) => {
          const step = index + 1;
          const isDone = step < currentStep;
          const isActive = step === currentStep;
          const isConnectorDone = step <= currentStep;
          return (
            <div key={title} className="flex-1 flex flex-col items-center relative">
              {index > 0 && (
                <div
                  className={`absolute top-4 -left-1/2 w-full h-0.5 -translate-y-1/2 transition-colors duration-500 ${
                    isConnectorDone ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                  isDone
                    ? 'bg-blue-600 text-white'
                    : isActive
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                      : 'bg-gray-200 text-gray-500'
                }`}
              >
                {isDone ? <Check size={15} /> : step}
              </div>
              <span
                className={`mt-2 text-xs font-medium whitespace-nowrap ${
                  isActive ? 'text-blue-600' : isDone ? 'text-gray-700' : 'text-gray-400'
                }`}
              >
                {title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}