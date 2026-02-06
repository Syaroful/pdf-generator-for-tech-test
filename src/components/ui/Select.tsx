import type { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  options: string[];
  placeholder?: string;
}

export const Select = ({ className, error, options, placeholder, ...props }: SelectProps) => {
  return (
    <div className="w-full">
      <select
        className={`flex h-10 w-full appearance-none rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors ${
            error 
              ? 'border-red-500 focus:ring-red-500' 
              : 'border-slate-200'
          } ${className || ''}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};
