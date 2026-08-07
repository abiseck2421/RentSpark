import React from 'react';
import { Bed, Bath, Ruler, DollarSign } from 'lucide-react';
import InputField from './InputField';
import SelectField from './SelectField';
import StepHeader from './StepHeader';

const FURNISHED_OPTIONS = ['Fully Furnished', 'Semi Furnished', 'Unfurnished'];
const BATHROOM_TYPE_OPTIONS = ['Private', 'Shared'];

export default function Step4PropertyDetails({ formData, handleChange, handleSelect }) {
  return (
    <div>
      <StepHeader
        eyebrow="Step 4 of 8"
        title="Add the property details"
        subtitle="Help renters understand the size, price, and setup of your place."
      />
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <InputField
            type="number"
            label="Price / month"
            name="price"
            value={formData.price}
            onChange={handleChange}
            icon={DollarSign}
            required
            min="0"
            step="100"
            placeholder="2000"
          />
          <InputField
            type="number"
            label="Bedrooms"
            name="bedrooms"
            value={formData.bedrooms}
            onChange={handleChange}
            icon={Bed}
            required
            min="0"
            placeholder="2"
          />
          <InputField
            type="number"
            label="Bathrooms"
            name="bathrooms"
            value={formData.bathrooms}
            onChange={handleChange}
            icon={Bath}
            required
            min="0"
            placeholder="1"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <InputField
            type="number"
            label="Area (sq.ft)"
            name="area"
            value={formData.area}
            onChange={handleChange}
            icon={Ruler}
            min="0"
            placeholder="1200"
          />
          <SelectField
            label="Furnished"
            value={formData.furnished}
            options={FURNISHED_OPTIONS}
            placeholder="Select"
            onChange={value => handleSelect('furnished', value)}
          />
        </div>

        <SelectField
          label="Bathroom Type"
          value={formData.bathroom_type}
          options={BATHROOM_TYPE_OPTIONS}
          placeholder="Select Type"
          onChange={value => handleSelect('bathroom_type', value)}
        />
      </div>
    </div>
  );
}