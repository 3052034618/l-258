import { create } from 'zustand';
import { mockSalesStatistics, mockInventoryTurnover, mockReportData, mockReplenishmentHeatmap, mockEmployeeHeatmap } from '@/mock';
import type { SalesStatistics, InventoryTurnover, ReportData, ReplenishmentHeatmapData, EmployeeHeatmapData } from '@/types';

interface AnalyticsState {
  salesStatistics: SalesStatistics[];
  inventoryTurnover: InventoryTurnover[];
  reportData: ReportData | null;
  replenishmentHeatmap: ReplenishmentHeatmapData[];
  employeeHeatmap: EmployeeHeatmapData[];
  selectedStoreId: string;
  selectedPeriod: 'day' | 'week' | 'month' | 'year';
  selectedDateRange: { start: string; end: string };

  setSelectedStore: (storeId: string) => void;
  setSelectedPeriod: (period: 'day' | 'week' | 'month' | 'year') => void;
  setDateRange: (start: string, end: string) => void;
  getSalesByCategory: () => { category: string; sales: number; profit: number }[];
  getSalesTrend: () => { date: string; sales: number; profit: number }[];
  generateReport: (storeId: string, month: string) => ReportData;
  exportReport: (storeId: string, month: string) => Promise<void>;
  refreshHeatmapData: () => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  salesStatistics: mockSalesStatistics,
  inventoryTurnover: mockInventoryTurnover,
  reportData: mockReportData,
  replenishmentHeatmap: mockReplenishmentHeatmap,
  employeeHeatmap: mockEmployeeHeatmap,
  selectedStoreId: 'store-001',
  selectedPeriod: 'month',
  selectedDateRange: { start: '2026-06-01', end: '2026-06-16' },

  setSelectedStore: (storeId) => set({ selectedStoreId: storeId }),

  setSelectedPeriod: (period) => set({ selectedPeriod: period }),

  setDateRange: (start, end) => set({ selectedDateRange: { start, end } }),

  getSalesByCategory: () => {
    const stats = get().salesStatistics.find(s => s.storeId === get().selectedStoreId);
    if (!stats) return [];
    return stats.categoryBreakdown.map(c => ({
      category: c.categoryName,
      sales: c.sales,
      profit: c.profit,
    }));
  },

  getSalesTrend: () => {
    if (get().reportData) {
      return get().reportData!.salesTrend.slice(-14);
    }
    return [];
  },

  generateReport: (storeId, month) => {
    const report: ReportData = {
      ...mockReportData,
      reportId: `report-${month}-${storeId}`,
      reportMonth: month,
      storeId,
      storeName: mockSalesStatistics.find(s => s.storeId === storeId)?.storeName || '',
      generatedAt: new Date().toISOString(),
    };
    set({ reportData: report });
    return report;
  },

  exportReport: async (storeId, month) => {
    const report = get().generateReport(storeId, month);
    const { generateMonthlyReport } = await import('@/utils/pdf');
    await generateMonthlyReport(report);
  },

  refreshHeatmapData: () => {
    const replenishmentData = get().replenishmentHeatmap.map(d => ({
      ...d,
      replenishmentCount: d.replenishmentCount + Math.floor(Math.random() * 3 - 1),
      urgencyLevel: Math.min(1, Math.max(0, d.urgencyLevel + (Math.random() * 0.2 - 0.1))),
    }));
    
    const employeeData = get().employeeHeatmap.map(d => ({
      ...d,
      busyLevel: Math.min(1, Math.max(0, d.busyLevel + (Math.random() * 0.2 - 0.1))),
    }));

    set({
      replenishmentHeatmap: replenishmentData,
      employeeHeatmap: employeeData,
    });
  },
}));
