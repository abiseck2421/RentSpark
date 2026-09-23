import React from 'react';
import { IndianRupee } from 'lucide-react';
import StepHeader from './StepHeader';
import InputField from './InputField';

export default function Step10Price({ formData, handleChange }) {
  return (
    <div>
      <StepHeader
        title="Now, set your price"
        subtitle="How much would you like to charge per month?"
      />
      <InputField
        label="Price / month"
        name="price"
        type="number"
        value={formData.price}
        onChange={handleChange}
        icon={IndianRupee}
        placeholder="e.g. 15000"
        min="0"
        step="100"
        required
        inputClassName="py-8 text-2xl"
      />
    </div>
  );
}
