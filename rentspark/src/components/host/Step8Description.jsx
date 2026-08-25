import React from 'react';
import StepHeader from './StepHeader';

export default function Step8Description({ formData, handleChange }) {
  return (
    <div>
      <StepHeader title="Describe your property" subtitle="Highlight what makes your property special." />
      <div className="relative group">
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows="12"
          placeholder="Tell us about the property..."
          className="w-full bg-gray-50 border border-gray-300 rounded-xl p-4 text-xl leading-6 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none hover:bg-white focus:bg-white"
        ></textarea>
      </div>
    </div>
  );
}