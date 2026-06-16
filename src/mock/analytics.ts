import type { SalesStatistics, InventoryTurnover, ReportData, CategorySales } from '@/types';

export const mockSalesStatistics: SalesStatistics[] = [
  {
    storeId: 'store-001',
    storeName: '朝阳路旗舰店',
    period: '2026-06',
    totalSales: 1258000,
    totalProfit: 440300,
    profitMargin: 35,
    totalOrders: 18500,
    avgOrderValue: 68,
    growthRate: 12.5,
    categoryBreakdown: [
      { categoryId: 'cat-001', categoryName: '食品饮料', sales: 450000, profit: 180000, profitMargin: 40, proportion: 35.8 },
      { categoryId: 'cat-002', categoryName: '生鲜果蔬', sales: 280000, profit: 84000, profitMargin: 30, proportion: 22.3 },
      { categoryId: 'cat-003', categoryName: '日用百货', sales: 220000, profit: 77000, profitMargin: 35, proportion: 17.5 },
      { categoryId: 'cat-004', categoryName: '洗护清洁', sales: 150000, profit: 60000, profitMargin: 40, proportion: 11.9 },
      { categoryId: 'cat-005', categoryName: '母婴用品', sales: 88000, profit: 30800, profitMargin: 35, proportion: 7.0 },
      { categoryId: 'cat-006', categoryName: '休闲零食', sales: 70000, profit: 24500, profitMargin: 35, proportion: 5.5 },
    ],
  },
  {
    storeId: 'store-002',
    storeName: '海淀中关村店',
    period: '2026-06',
    totalSales: 986000,
    totalProfit: 345100,
    profitMargin: 35,
    totalOrders: 14200,
    avgOrderValue: 69.4,
    growthRate: 8.3,
    categoryBreakdown: [],
  },
  {
    storeId: 'store-003',
    storeName: '西城金融街店',
    period: '2026-06',
    totalSales: 856000,
    totalProfit: 299600,
    profitMargin: 35,
    totalOrders: 12800,
    avgOrderValue: 66.9,
    growthRate: 15.2,
    categoryBreakdown: [],
  },
];

export const mockInventoryTurnover: InventoryTurnover[] = [
  { productId: 'prod-001', productName: '农夫山泉500ml', category: '食品饮料', turnoverDays: 3.2, turnoverRate: 93.75, avgStock: 120, salesVolume: 3750 },
  { productId: 'prod-002', productName: '可口可乐330ml', category: '食品饮料', turnoverDays: 4.5, turnoverRate: 66.67, avgStock: 85, salesVolume: 2800 },
  { productId: 'prod-003', productName: '伊利纯牛奶250ml', category: '食品饮料', turnoverDays: 2.8, turnoverRate: 107.14, avgStock: 40, salesVolume: 4200 },
  { productId: 'prod-005', productName: '金龙鱼调和油5L', category: '日用百货', turnoverDays: 15.5, turnoverRate: 19.35, avgStock: 200, salesVolume: 1200 },
  { productId: 'prod-006', productName: '康师傅红烧牛肉面', category: '休闲零食', turnoverDays: 8.2, turnoverRate: 36.59, avgStock: 50, salesVolume: 1800 },
  { productId: 'prod-007', productName: '乐事薯片原味', category: '休闲零食', turnoverDays: 6.5, turnoverRate: 46.15, avgStock: 35, salesVolume: 1600 },
  { productId: 'prod-011', productName: '国产红富士苹果', category: '生鲜果蔬', turnoverDays: 1.8, turnoverRate: 166.67, avgStock: 150, salesVolume: 12500 },
  { productId: 'prod-012', productName: '有机西红柿', category: '生鲜果蔬', turnoverDays: 2.1, turnoverRate: 142.86, avgStock: 80, salesVolume: 11200 },
];

export const mockReportData: ReportData = {
  reportId: 'report-2026-05',
  reportMonth: '2026-05',
  generatedAt: '2026-06-01 09:00:00',
  storeId: 'store-001',
  storeName: '朝阳路旗舰店',
  summary: {
    totalSales: 1580000,
    totalProfit: 553000,
    profitMargin: 35,
    totalOrders: 23500,
    avgOrderValue: 67.23,
    inventoryTurnoverDays: 8.5,
    salesGrowth: 12.5,
    profitGrowth: 15.2,
  },
  salesTrend: Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    const baseSales = 45000 + Math.random() * 20000;
    return {
      date: `2026-05-${day.toString().padStart(2, '0')}`,
      sales: Math.round(baseSales),
      profit: Math.round(baseSales * 0.35),
    };
  }),
  categoryPerformance: [
    { category: 'cat-001', categoryName: '食品饮料', sales: 560000, profit: 224000, margin: 40, growth: 15.2 },
    { category: 'cat-002', categoryName: '生鲜果蔬', sales: 350000, profit: 105000, margin: 30, growth: 8.5 },
    { category: 'cat-003', categoryName: '日用百货', sales: 280000, profit: 98000, margin: 35, growth: 12.3 },
    { category: 'cat-004', categoryName: '洗护清洁', sales: 190000, profit: 76000, margin: 40, growth: 18.6 },
    { category: 'cat-005', categoryName: '母婴用品', sales: 110000, profit: 38500, margin: 35, growth: 5.2 },
    { category: 'cat-006', categoryName: '休闲零食', sales: 90000, profit: 31500, margin: 35, growth: 22.1 },
  ],
  inventoryMetrics: {
    totalStockValue: 680000,
    turnoverDays: 8.5,
    outOfStockCount: 12,
    overstockCount: 5,
  },
  employeePerformance: [
    { employeeId: 'emp-002', employeeName: '李娜', role: 'cashier', transactions: 3200, salesAmount: 215000, sales: 215000, attendanceRate: 100 },
    { employeeId: 'emp-003', employeeName: '王强', role: 'cashier', transactions: 2950, salesAmount: 198000, sales: 198000, attendanceRate: 98.5 },
    { employeeId: 'emp-006', employeeName: '赵丽', role: 'cashier', transactions: 2800, salesAmount: 189000, sales: 189000, attendanceRate: 99.2 },
    { employeeId: 'emp-004', employeeName: '刘芳', role: 'warehouse', transactions: 0, salesAmount: 0, sales: 0, attendanceRate: 100 },
    { employeeId: 'emp-005', employeeName: '陈明', role: 'warehouse', transactions: 0, salesAmount: 0, sales: 0, attendanceRate: 97.8 },
  ],
  topProducts: [
    { productName: '农夫山泉500ml', sales: 45000, quantity: 18000 },
    { productName: '可口可乐330ml', sales: 38000, quantity: 12667 },
    { productName: '伊利纯牛奶250ml', sales: 35000, quantity: 10000 },
    { productName: '国产红富士苹果', sales: 32000, quantity: 2500 },
    { productName: '金龙鱼调和油5L', sales: 28000, quantity: 412 },
    { productName: '乐事薯片原味', sales: 22000, quantity: 2472 },
    { productName: '康师傅红烧牛肉面', sales: 18000, quantity: 4000 },
    { productName: '蒙牛酸奶原味', sales: 15000, quantity: 2500 },
    { productName: '维达抽纸3层120抽', sales: 12000, quantity: 755 },
    { productName: '有机西红柿', sales: 10000, quantity: 1176 },
  ],
};

export const mockCategorySalesByTime = (): CategorySales[] => {
  const categories = [
    { id: 'cat-001', name: '食品饮料' },
    { id: 'cat-002', name: '生鲜果蔬' },
    { id: 'cat-003', name: '日用百货' },
    { id: 'cat-004', name: '洗护清洁' },
    { id: 'cat-005', name: '母婴用品' },
    { id: 'cat-006', name: '休闲零食' },
  ];
  
  return categories.map(cat => {
    const sales = Math.round(20000 + Math.random() * 80000);
    const margin = 0.3 + Math.random() * 0.15;
    return {
      categoryId: cat.id,
      categoryName: cat.name,
      sales,
      profit: Math.round(sales * margin),
      profitMargin: Math.round(margin * 100),
      proportion: 0,
    };
  });
};
