import React from 'react';
import LocationSelector from './LocationSelector';
import InputField from './InputField';
import { MapPin } from 'lucide-react';

export default function Step3Location({ formData, handleChange, ...props }) {
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-6">
        Where is your property located?
      </h2>
      <LocationSelector formData={formData} handleChange={handleChange} {...props} />
      <div className="mt-6">
        <InputField
          label="Full Address"
          name="full_address"
          value={formData.full_address}
          onChange={handleChange}
          icon={MapPin}
          placeholder="e.g. 12, Anna Nagar Main Road, Salem, Tamil Nadu - 636007"
          inputClassName="py-4 text-base"
        />
      </div>
    </div>
  );
}