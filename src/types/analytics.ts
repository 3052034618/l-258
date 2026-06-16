export interface SalesStatistics {
  storeId: string;
  storeName: string;
  period: string;
  totalSales: number;
  totalProfit: number;
  profitMargin: number;
  totalOrders: number;
  avgOrderValue: number;
  growthRate: number;
  categoryBreakdown: CategorySales[];
}

export interface CategorySales {
  categoryId: string;
  categoryName: string;
  sales: number;
  profit: number;
  profitMargin: number;
  proportion: number;
}

export interface InventoryTurnover {
  productId: string;
  productName: string;
  category: string;
  turnoverDays: number;
  turnoverRate: number;
  avgStock: number;
  salesVolume: number;
}

export interface ReportData {
  reportId: string;
  reportMonth: string;
  generatedAt: string;
  storeId: string;
  storeName: string;
  summary: ReportSummary;
  salesTrend: SalesTrendPoint[];
  categoryPerformance: CategoryPerformance[];
  inventoryMetrics: InventoryMetrics;
  employeePerformance: EmployeePerformance[];
  topProducts: { productName: string; sales: number; quantity: number }[];
}

export interface ReportSummary {
  totalSales: number;
  totalProfit: number;
  profitMargin: number;
  totalOrders: number;
  avgOrderValue: number;
  inventoryTurnoverDays: number;
  salesGrowth: number;
  profitGrowth: number;
}

export interface SalesTrendPoint {
  date: string;
  sales: number;
  profit: number;
}

export interface CategoryPerformance {
  category: string;
  categoryName: string;
  sales: number;
  profit: number;
  margin: number;
  growth: number;
}

export interface InventoryMetrics {
  totalStockValue: number;
  turnoverDays: number;
  outOfStockCount: number;
  overstockCount: number;
}

export interface EmployeePerformance {
  employeeId: string;
  employeeName: string;
  role: string;
  transactions: number;
  salesAmount: number;
  sales: number;
  attendanceRate: number;
}
