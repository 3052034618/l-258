import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface TabItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  activeTab?: string;
  onChange?: (key: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  defaultTab,
  activeTab: controlledActiveTab,
  onChange,
  variant = 'default',
  className,
}) => {
  const [internalTab, setInternalTab] = useState(defaultTab || tabs[0]?.key);
  const activeTab = controlledActiveTab || internalTab;

  const handleTabClick = (key: string) => {
    if (controlledActiveTab === undefined) {
      setInternalTab(key);
    }
    onChange?.(key);
  };

  const variantClasses = {
    default: 'bg-gray-100 p-1 rounded-lg',
    pills: 'gap-1',
    underline: 'border-b border-gray-200 gap-8',
  };

  const tabClasses = {
    default: (isActive: boolean, disabled: boolean) =>
      cn(
        'px-4 py-2 rounded-md text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-white text-primary-600 shadow-sm'
          : 'text-gray-500 hover:text-gray-700',
        disabled && 'opacity-50 cursor-not-allowed'
      ),
    pills: (isActive: boolean, disabled: boolean) =>
      cn(
        'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        disabled && 'opacity-50 cursor-not-allowed'
      ),
    underline: (isActive: boolean, disabled: boolean) =>
      cn(
        'px-1 py-3 text-sm font-medium transition-all duration-200 border-b-2 -mb-px',
        isActive
          ? 'border-primary-600 text-primary-600'
          : 'border-transparent text-gray-500 hover:text-gray-700',
        disabled && 'opacity-50 cursor-not-allowed'
      ),
  };

  return (
    <div className={cn('flex', variantClasses[variant], className)}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => !tab.disabled && handleTabClick(tab.key)}
          className={cn(
            'flex items-center gap-2',
            tabClasses[variant](activeTab === tab.key, !!tab.disabled)
          )}
          disabled={tab.disabled}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
};
