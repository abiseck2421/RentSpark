import React from 'react';
import { Home } from 'lucide-react';
import InputField from './InputField';
import SelectField from './SelectField';
import StepHeader from './StepHeader';

const PROPERTY_TYPES = ['Apartment', 'House', 'Room', 'PG / Co-living'];

export default function Step2PropertyBasics({ formData, handleChange, handleSelect }) {
  return (
    <div>
      <StepHeader
        eyebrow="Step 2 of 8"
        title="Let's start with the basics"
        subtitle="Tell us what kind of place you're listing so we can match you with the right renters."
      />
      <div className="space-y-5">
        <InputField
          label="Property Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          icon={Home}
          required
          placeholder="e.g. Modern Glass Villa"
        />
        <SelectField
          label="Property Type"
          value={formData.type}
          options={PROPERTY_TYPES}
          placeholder="Select Type"
          onChange={value => handleSelect('type', value)}
        />
      </div>
    </div>
  );
}