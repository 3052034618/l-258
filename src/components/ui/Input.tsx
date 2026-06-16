import React from 'react';
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';

type InputSize = 'sm' | 'md' | 'lg';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  size?: InputSize;
  icon?: React.ReactNode;
  showClear?: boolean;
  onClear?: () => void;
}

const sizeClasses: Record<InputSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-4 py-3 text-base',
};

export const Input: React.FC<InputProps> = ({
  label,
  error,
  size = 'md',
  icon,
  showClear,
  onClear,
  className,
  value,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <input
          className={cn(
            'w-full rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
            sizeClasses[size],
            icon && 'pl-10',
            showClear && value && 'pr-10',
            error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20',
            className
          )}
          value={value}
          {...props}
        />
        {showClear && value && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-danger-500">{error}</p>}
    </div>
  );
};

interface SearchInputProps extends Omit<InputProps, 'onSearch'> {
  onSearch?: (value: string) => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({ onSearch, className, ...props }) => {
  return (
    <Input
      icon={<Search className="h-4 w-4" />}
      className={className}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && onSearch) {
          onSearch((e.target as HTMLInputElement).value);
        }
      }}
      {...props}
    />
  );
};
