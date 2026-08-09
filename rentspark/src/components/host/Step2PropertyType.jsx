import React from 'react';
import { Building, House, DoorOpen, Users } from 'lucide-react';

const PROPERTY_TYPES = [
  { label: 'Apartment', icon: Building, description: 'A unit in a multi-floor building' },
  { label: 'House', icon: House, description: 'An independent home with private space' },
  { label: 'Room', icon: DoorOpen, description: 'A single room within a shared space' },
  { label: 'PG', icon: Users, description: 'Paying guest accommodation with shared amenities' },
];

export default function Step2PropertyType({ formData, handleSelect }) {
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-6">
        What type of property is it?
      </h2>
      <div className="grid grid-cols-1 gap-4">
        {PROPERTY_TYPES.map(({ label, icon: Icon, description }) => {
          const isSelected = formData.type === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => handleSelect('type', label)}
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
        })}
      </div>
    </div>
  );
}
