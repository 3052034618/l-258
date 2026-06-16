import React from 'react';
import { cn } from '@/lib/utils';

interface HeatmapCell {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  subLabel?: string;
}

interface HeatmapProps {
  width: number;
  height: number;
  cells: HeatmapCell[];
  getCellColor: (cell: HeatmapCell, index: number) => string;
  getCellOpacity?: (cell: HeatmapCell, index: number) => number;
  onClickCell?: (cell: HeatmapCell, index: number) => void;
  className?: string;
  showLabels?: boolean;
  legendItems?: { label: string; color: string }[];
}

export const Heatmap: React.FC<HeatmapProps> = ({
  width,
  height,
  cells,
  getCellColor,
  getCellOpacity,
  onClickCell,
  className,
  showLabels = true,
  legendItems,
}) => {
  return (
    <div className={className}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto rounded-xl border border-gray-200 bg-gray-50"
      >
        {cells.map((cell, index) => (
          <g key={index} onClick={() => onClickCell?.(cell, index)} className={onClickCell ? 'cursor-pointer' : ''}>
            <rect
              x={cell.x}
              y={cell.y}
              width={cell.width}
              height={cell.height}
              rx="4"
              ry="4"
              fill={getCellColor(cell, index)}
              fillOpacity={getCellOpacity ? getCellOpacity(cell, index) : 0.8}
              stroke="#fff"
              strokeWidth="2"
              className="transition-all duration-300 hover:opacity-100"
            />
            {showLabels && cell.label && (
              <>
                <text
                  x={cell.x + cell.width / 2}
                  y={cell.y + cell.height / 2 - 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-xs font-medium fill-gray-800 pointer-events-none"
                >
                  {cell.label}
                </text>
                {cell.subLabel && (
                  <text
                    x={cell.x + cell.width / 2}
                    y={cell.y + cell.height / 2 + 10}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-[10px] fill-gray-500 pointer-events-none"
                  >
                    {cell.subLabel}
                  </text>
                )}
              </>
            )}
          </g>
        ))}
      </svg>
      {legendItems && legendItems.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {legendItems.map((item, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-gray-500">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface StoreFloorplanProps {
  replenishmentData?: { areaId: string; areaName: string; urgencyLevel: number }[];
  employeeData?: { areaId: string; areaName: string; busyLevel: number }[];
  mode?: 'replenishment' | 'employee';
  onAreaClick?: (areaId: string) => void;
  className?: string;
}

export const StoreFloorplan: React.FC<StoreFloorplanProps> = ({
  replenishmentData = [],
  employeeData = [],
  mode = 'replenishment',
  onAreaClick,
  className,
}) => {
  const areas = [
    { id: 'area-1', name: '生鲜区', x: 20, y: 20, width: 120, height: 80 },
    { id: 'area-2', name: '熟食区', x: 150, y: 20, width: 100, height: 80 },
    { id: 'area-3', name: '零食区', x: 260, y: 20, width: 120, height: 80 },
    { id: 'area-4', name: '饮料区', x: 20, y: 110, width: 120, height: 80 },
    { id: 'area-5', name: '日用品', x: 150, y: 110, width: 100, height: 80 },
    { id: 'area-6', name: '洗护区', x: 260, y: 110, width: 120, height: 80 },
    { id: 'area-7', name: '收银台', x: 150, y: 200, width: 100, height: 50 },
  ];

  const getColor = (areaId: string) => {
    if (mode === 'replenishment') {
      const data = replenishmentData.find((d) => d.areaId === areaId);
      const urgency = data?.urgencyLevel ?? 0;
      if (urgency > 0.7) return '#EF4444';
      if (urgency > 0.4) return '#F59E0B';
      if (urgency > 0.2) return '#10B981';
      return '#D1D5DB';
    } else {
      const data = employeeData.find((d) => d.areaId === areaId);
      const busy = data?.busyLevel ?? 0;
      if (busy > 0.7) return '#7C3AED';
      if (busy > 0.4) return '#3B82F6';
      if (busy > 0.2) return '#06B6D4';
      return '#D1D5DB';
    }
  };

  const getOpacity = (areaId: string) => {
    if (mode === 'replenishment') {
      const data = replenishmentData.find((d) => d.areaId === areaId);
      return Math.max(0.4, data?.urgencyLevel ?? 0.4);
    } else {
      const data = employeeData.find((d) => d.areaId === areaId);
      return Math.max(0.4, data?.busyLevel ?? 0.4);
    }
  };

  const getSubLabel = (areaId: string) => {
    if (mode === 'replenishment') {
      const data = replenishmentData.find((d) => d.areaId === areaId);
      return data ? `${Math.round(data.urgencyLevel * 100)}%` : '-';
    } else {
      const data = employeeData.find((d) => d.areaId === areaId);
      return data ? `${Math.round(data.busyLevel * 100)}%` : '-';
    }
  };

  const legendItems =
    mode === 'replenishment'
      ? [
          { label: '紧急', color: '#EF4444' },
          { label: '需补货', color: '#F59E0B' },
          { label: '正常', color: '#10B981' },
          { label: '充足', color: '#D1D5DB' },
        ]
      : [
          { label: '繁忙', color: '#7C3AED' },
          { label: '较忙', color: '#3B82F6' },
          { label: '正常', color: '#06B6D4' },
          { label: '空闲', color: '#D1D5DB' },
        ];

  return (
    <Heatmap
      width={400}
      height={270}
      cells={areas.map((a) => ({
        x: a.x,
        y: a.y,
        width: a.width,
        height: a.height,
        label: a.name,
        subLabel: getSubLabel(a.id),
      }))}
      getCellColor={(_, i) => getColor(areas[i].id)}
      getCellOpacity={(_, i) => getOpacity(areas[i].id)}
      onClickCell={(_, i) => onAreaClick?.(areas[i].id)}
      className={className}
      legendItems={legendItems}
    />
  );
};
