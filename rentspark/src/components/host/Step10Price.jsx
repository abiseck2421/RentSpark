import React from 'react';
import { IndianRupee, Wallet } from 'lucide-react';
import StepHeader from './StepHeader';
import InputField from './InputField';

export default function Step10Price({ formData, handleChange }) {
  return (
    <div className="space-y-5">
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
      <div>
        <InputField
          label="Advance amount"
          name="advance_amount"
          type="number"
          value={formData.advance_amount}
          onChange={handleChange}
          icon={Wallet}
          placeholder="e.g. 30000"
          min="0"
          step="100"
        />
        <p className="mt-1.5 text-sm text-gray-500">
          Leave blank if you do not require an advance deposit.
        </p>
      </div>
    </div>
  );
}
