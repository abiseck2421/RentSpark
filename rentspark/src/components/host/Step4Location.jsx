import React from 'react';
import { MapPin } from 'lucide-react';
import InputField from './InputField';
import StepHeader from './StepHeader';

export default function Step4Location({ formData, handleChange }) {
  return (
    <div>
      <StepHeader title="Where is your property located?" />
      <InputField
        label="Location"
        name="location"
        value={formData.location}
        onChange={handleChange}
        icon={MapPin}
        required
        placeholder="City, Area"
      />
    </div>
  );
}