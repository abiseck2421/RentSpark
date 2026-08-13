import React from 'react';
import { Wifi, SquareParking, Snowflake, ChefHat, Tv, WashingMachine, ShieldCheck, PlugZap, Dumbbell, Waves, Building2 } from 'lucide-react';
import StepHeader from './StepHeader';

const AMENITIES = [
  { label: 'WiFi', Icon: Wifi },
  { label: 'Parking', Icon: SquareParking },
  { label: 'Air Conditioning', Icon: Snowflake },
  { label: 'Kitchen', Icon: ChefHat },
  { label: 'TV', Icon: Tv },
  { label: 'Washing Machine', Icon: WashingMachine },
  { label: 'Security', Icon: ShieldCheck },
  { label: 'Power Backup', Icon: PlugZap },
  { label: 'Gym', Icon: Dumbbell },
  { label: 'Pool', Icon: Waves },
  { label: 'Elevator', Icon: Building2 },
];

export default function Step5Amenities({ amenities, toggleAmenity }) {
  return (
    <div>
      <StepHeader title="What amenities do you offer?" />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {AMENITIES.map(item => {
          const isSelected = amenities.includes(item.label);
          return (
            <label
              key={item.label}
              className={`flex flex-col items-center justify-center gap-2.5 px-3 py-5 rounded-2xl border-2 cursor-pointer transition-all text-center ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-sm'
                  : 'border-gray-200 bg-gray-50 hover:bg-white hover:border-blue-300 hover:shadow-sm'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleAmenity(item.label)}
                className="sr-only"
              />
              <div
                className={`w-15 h-15 rounded-2xl flex items-center justify-center transition-colors ${
                  isSelected ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
                }`}
              >
                <item.Icon size={28} />
              </div>
              <span
                className={`text-sm font-semibold leading-tight ${
                  isSelected ? 'text-blue-700' : 'text-gray-700'
                }`}
              >
                {item.label}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
