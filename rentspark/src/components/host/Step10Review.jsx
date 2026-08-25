import React from 'react';
import StepHeader from './StepHeader';

export default function Step10Review({ formData, images = [] }) {
  const cover = images.find(Boolean);
  const details = [
    { label: 'Title', value: formData.title },
    { label: 'Property Type', value: formData.type },
    { label: 'Location', value: formData.location },
    { label: 'Price / month', value: formData.price },
    { label: 'Bedrooms', value: formData.bedrooms },
    { label: 'Bathrooms', value: formData.bathrooms },
    { label: 'Area (sq.ft)', value: formData.area },
    { label: 'Furnished', value: formData.furnished },
    { label: 'Bathroom Type', value: formData.bathroom_type },
    { label: 'Amenities', value: formData.amenities.join(', ') },
  ];

  return (
    <div>
      <StepHeader
        title="Review your listing"
        subtitle="Take a final look at your property before publishing."
      />

      {cover && (
        <img
          src={cover.preview}
          alt="Property preview"
          className="w-full h-48 sm:h-64 object-cover rounded-xl shadow-md mb-5"
        />
      )}

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {details.map(({ label, value }) => (
          <div key={label} className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</dt>
            <dd className="mt-1 text-sm font-medium text-gray-900 break-words">{value || '—'}</dd>
          </div>
        ))}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <dt className="text-xs font-medium uppercase tracking-wider text-gray-400">Description</dt>
          <dd className="mt-1 text-sm font-medium text-gray-900 break-words">
            {formData.description || '—'}
          </dd>
        </div>
      </dl>
    </div>
  );
}