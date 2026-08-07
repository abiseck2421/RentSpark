import React from 'react';

export default function StepHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">{eyebrow}</p>
      )}
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">{title}</h2>
      {subtitle && <p className="text-gray-600 mt-2 max-w-xl leading-relaxed">{subtitle}</p>}
    </div>
  );
}