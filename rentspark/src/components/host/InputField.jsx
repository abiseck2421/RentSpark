import React from 'react';

export default function InputField({
  label,
  name,
  value,
  onChange,
  onKeyDown,
  icon: Icon,
  type = 'text',
  placeholder,
  required = false,
  min,
  step,
  disabled = false,
  id,
  action,
  inputClassName,
  multiline = false,
  rows,
}) {
  return (
    <div>
      {label && (
        <label htmlFor={id || name} className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <div
            className={`absolute left-0 pl-3.5 flex pointer-events-none ${multiline ? '' : 'inset-y-0 items-center'}`}
            style={multiline ? { top: '20px', height: '28px', alignItems: 'center' } : undefined}
          >
            <Icon size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
        )}
        {multiline ? (
          <textarea
            id={id || name}
            name={name}
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            required={required}
            disabled={disabled}
            placeholder={placeholder}
            rows={rows}
            className={`w-full bg-gray-50 border border-gray-300 rounded-xl ${Icon ? 'pl-10' : 'pl-4'} ${action ? 'pr-14' : 'pr-4'} py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white disabled:opacity-60 disabled:cursor-not-allowed ${inputClassName || ''}`}
          />
        ) : (
          <input
            type={type}
            id={id || name}
            name={name}
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            required={required}
            min={min}
            step={step}
            disabled={disabled}
            placeholder={placeholder}
            className={`w-full bg-gray-50 border border-gray-300 rounded-xl ${Icon ? 'pl-10' : 'pl-4'} ${action ? 'pr-14' : 'pr-4'} py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white disabled:opacity-60 disabled:cursor-not-allowed ${inputClassName || ''}`}
          />
        )}
        {action && (
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}