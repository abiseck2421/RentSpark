import React from 'react';
import { MapPin } from 'lucide-react';
import InputField from './InputField';

export default function Step3Location({ formData, handleChange }) {
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-2">
        Where is your property located?
      </h2>
      <p className="text-gray-500 mb-6">
        Tell us the area and the exact address.
      </p>
      <div className="space-y-6">
        <div>
          <InputField
            label="Location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            icon={MapPin}
            required
            placeholder="e.g. Salem"
            inputClassName="py-4 text-base"
          />
          <p className="mt-1.5 text-sm text-gray-500">Enter your city, town, or locality name. (This will be displayed as the location on your property card.)</p>
        </div>
        <div>
          <InputField
            label="Full Address"
            name="full_address"
            value={formData.full_address}
            onChange={handleChange}
            icon={MapPin}
            required
            placeholder="e.g. 12, Anna Nagar Main Road, Salem, Tamil Nadu - 636007"
            inputClassName="py-4 text-base"
          />
          <p className="mt-1.5 text-sm text-gray-500">Enter the complete address of your property.</p>
        </div>
      </div>
    </div>
  );
}