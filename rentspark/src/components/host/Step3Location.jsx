import React from 'react';
import { MapPin } from 'lucide-react';
import InputField from './InputField';
import StepHeader from './StepHeader';

export default function Step3Location({ formData, handleChange }) {
  return (
    <div>
      <StepHeader
        eyebrow="Step 3 of 8"
        title="Where is your property located?"
        subtitle="Add the city or area so renters can easily find you."
      />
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