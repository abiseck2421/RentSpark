import React from 'react';
import {
  Bed,
  Bath,
  Ruler,
  Sofa,
  Lamp,
  Package,
  ShowerHead,
  Users,
  Minus,
  Plus,
} from 'lucide-react';
import InputField from './InputField';
import StepHeader from './StepHeader';

const FURNISHED_OPTIONS = [
  { label: 'Fully Furnished', icon: Sofa, description: 'Comes with all essential furniture' },
  { label: 'Semi Furnished', icon: Lamp, description: 'Includes basic furniture and fixtures' },
  { label: 'Unfurnished', icon: Package, description: 'Empty space, you bring your own stuff' },
];

const BATHROOM_TYPE_OPTIONS = [
  { label: 'Private', icon: ShowerHead, description: 'Exclusive bathroom for you' },
  { label: 'Shared', icon: Users, description: 'Bathroom shared with others' },
];

function SelectionCard({ label, description, icon: Icon, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex items-center gap-4 p-5 rounded-xl border-2 transition-all cursor-pointer text-left ${
        isSelected
          ? 'border-blue-500 bg-blue-50 shadow-sm'
          : 'border-gray-200 bg-gray-50 hover:bg-blue-50 hover:border-blue-300'
      }`}
    >
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          isSelected ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
        }`}
      >
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <span
          className={`block text-lg font-semibold ${
            isSelected ? 'text-blue-700' : 'text-gray-700'
          }`}
        >
          {label}
        </span>
        <span className="block text-base text-gray-500 mt-1">{description}</span>
      </div>
    </button>
  );
}

function CountCard({ label, name, value, icon: Icon, min = 0, max = 20, onChange }) {
  const num = parseInt(value, 10);
  const current = Number.isNaN(num) ? 0 : num;

  const setValue = val => {
    const next = Math.min(max, Math.max(min, val));
    onChange({ target: { name, value: String(next) } });
  };

  return (
    <div
      className={`flex items-center gap-4 p-5 rounded-xl border-2 transition-all ${
        current > 0
          ? 'border-blue-500 bg-blue-50 shadow-sm'
          : 'border-gray-200 bg-gray-50'
      }`}
    >
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          current > 0 ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
        }`}
      >
        <Icon size={22} />
      </div>
      <span className="text-lg font-semibold text-gray-700 flex-1 min-w-0">{label}</span>
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        onClick={() => setValue(current - 1)}
        disabled={current <= min}
        className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 bg-white border border-gray-200 hover:border-blue-400 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-sm shrink-0"
      >
        <Minus size={16} />
      </button>
      <span className="w-8 text-center text-xl font-bold text-gray-900 shrink-0">{current}</span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        onClick={() => setValue(current + 1)}
        disabled={current >= max}
        className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 bg-white border border-gray-200 hover:border-blue-400 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-sm shrink-0"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

export default function Step4PropertyDetails({ formData, handleChange, handleSelect }) {
  return (
    <div>
      <StepHeader title="Add the property details" />
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CountCard
            label="Bedrooms"
            name="bedrooms"
            value={formData.bedrooms}
            onChange={handleChange}
            icon={Bed}
          />
          <CountCard
            label="Bathrooms"
            name="bathrooms"
            value={formData.bathrooms}
            onChange={handleChange}
            icon={Bath}
          />
        </div>

        <InputField
          type="number"
          label="Area (sq.ft)"
          name="area"
          value={formData.area}
          onChange={handleChange}
          icon={Ruler}
          min="0"
          placeholder="1200"
          inputClassName="py-4"
        />

        <div>
          <p className="text-base font-semibold text-gray-700 mb-3">Furnished</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FURNISHED_OPTIONS.map(({ label, description, icon }) => (
              <SelectionCard
                key={label}
                label={label}
                description={description}
                icon={icon}
                isSelected={formData.furnished === label}
                onSelect={() => handleSelect('furnished', label)}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-700 mb-3">Bathroom Type</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BATHROOM_TYPE_OPTIONS.map(({ label, description, icon }) => (
              <SelectionCard
                key={label}
                label={label}
                description={description}
                icon={icon}
                isSelected={formData.bathroom_type === label}
                onSelect={() => handleSelect('bathroom_type', label)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
