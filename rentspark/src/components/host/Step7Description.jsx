import React from 'react';
import StepHeader from './StepHeader';

export default function Step7Description({ formData, handleChange }) {
  return (
    <div>
      <StepHeader
        eyebrow="Step 7 of 8"
        title="Describe your property"
        subtitle="Tell renters what makes your place special."
      />
      <div className="relative group">
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows="6"
          placeholder="Tell us about the property..."
          className="w-full bg-gray-50 border border-gray-300 rounded-xl p-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none hover:bg-white focus:bg-white"
        ></textarea>
      </div>
    </div>
  );
}