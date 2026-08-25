import React from 'react';
import { Home } from 'lucide-react';
import InputField from './InputField';

export default function Step7PropertyTitle({ formData, handleChange }) {
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-2">
        Give your property a name
      </h2>
      <p className="text-gray-500 mb-6">A catchy title helps your listing stand out to potential tenants.</p>
      <InputField
        label="Property Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        icon={Home}
        required
        placeholder="e.g. Modern Glass Villa"
        multiline
        inputClassName="h-48 text-xl resize-none pt-5"
      />
    </div>
  );
}
