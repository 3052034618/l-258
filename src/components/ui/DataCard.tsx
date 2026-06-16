import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from './Card';

interface DataCardProps {
  title: string;
  value: string | number;
  change?: number;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  description?: string;
  className?: string;
  onClick?: () => void;
}

export const DataCard: React.FC<DataCardProps> = ({
  title,
  value,
  change,
  prefix,
  suffix,
  icon,
  trend,
  trendLabel,
  description,
  className,
  onClick,
}) => {
  const getTrendIcon = () => {
    if (trend === 'up' || (change !== undefined && change > 0)) {
      return <TrendingUp className="h-4 w-4 text-success-500" />;
    }
    if (trend === 'down' || (change !== undefined && change < 0)) {
      return <TrendingDown className="h-4 w-4 text-danger-500" />;
    }
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  const getTrendColor = () => {
    if (trend === 'up' || (change !== undefined && change > 0)) {
      return 'text-success-600';
    }
    if (trend === 'down' || (change !== undefined && change < 0)) {
      return 'text-danger-600';
    }
    return 'text-gray-500';
  };

  return (
    <Card
      hoverable={!!onClick}
      className={cn('cursor-default', onClick && 'cursor-pointer', className)}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <div className="mt-2 flex items-baseline gap-1">
            {prefix && <span className="text-xl font-semibold text-gray-400">{prefix}</span>}
            <span className="text-2xl font-bold text-gray-900">{value}</span>
            {suffix && <span className="text-sm font-medium text-gray-500">{suffix}</span>}
          </div>
          {(change !== undefined || trend) && (
            <div className="mt-2 flex items-center gap-1.5">
              {getTrendIcon()}
              <span className={cn('text-sm font-medium', getTrendColor())}>
                {change !== undefined ? `${change > 0 ? '+' : ''}${change}%` : ''}
                {trendLabel && <span className="text-gray-500 ml-1">{trendLabel}</span>}
              </span>
            </div>
          )}
          {description && <p className="mt-2 text-xs text-gray-500">{description}</p>}
        </div>
        {icon && (
          <div className="ml-4 rounded-xl bg-primary-50 p-3 text-primary-600">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};
