import React from 'react';

export default function StepIndicator({ currentStep, totalSteps = 11 }) {
  const progress = Math.round(((currentStep - 2) / (totalSteps - 2)) * 100);

  return (
    <div className="w-full">
      <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}