import type { ReplenishmentPlan, ReplenishmentItem, ApprovalHistory, ReplenishmentHeatmapData } from '@/types';

const calculateTotalAmount = (items: ReplenishmentItem[]): number => {
  return items.reduce((sum, item) => sum + item.suggestedQuantity * item.unitPrice, 0);
};

const generateReplenishmentItems = (planId: string): ReplenishmentItem[] => {
  const products = [
    { id: 'prod-001', name: '农夫山泉500ml', category: '食品饮料', categoryName: '食品饮料', currentStock: 120, safetyStock: 50, unit: '瓶', unitPrice: 2.5 },
    { id: 'prod-002', name: '可口可乐330ml', category: '食品饮料', categoryName: '食品饮料', currentStock: 85, safetyStock: 60, unit: '罐', unitPrice: 3.0 },
    { id: 'prod-003', name: '伊利纯牛奶250ml', category: '食品饮料', categoryName: '食品饮料', currentStock: 25, safetyStock: 40, unit: '盒', unitPrice: 3.5 },
    { id: 'prod-004', name: '蒙牛酸奶原味', category: '食品饮料', categoryName: '食品饮料', currentStock: 18, safetyStock: 30, unit: '杯', unitPrice: 6.0 },
    { id: 'prod-005', name: '金龙鱼调和油5L', category: '日用百货', categoryName: '日用百货', currentStock: 200, safetyStock: 80, unit: '桶', unitPrice: 68.0 },
    { id: 'prod-006', name: '康师傅红烧牛肉面', category: '休闲零食', categoryName: '休闲零食', currentStock: 45, safetyStock: 50, unit: '袋', unitPrice: 4.5 },
    { id: 'prod-007', name: '乐事薯片原味', category: '休闲零食', categoryName: '休闲零食', currentStock: 15, safetyStock: 25, unit: '袋', unitPrice: 8.9 },
    { id: 'prod-008', name: '维达抽纸3层120抽', category: '洗护清洁', categoryName: '洗护清洁', currentStock: 150, safetyStock: 60, unit: '提', unitPrice: 15.9 },
    { id: 'prod-011', name: '国产红富士苹果', category: '生鲜果蔬', categoryName: '生鲜果蔬', currentStock: 80, safetyStock: 100, unit: 'kg', unitPrice: 12.8 },
    { id: 'prod-012', name: '有机西红柿', category: '生鲜果蔬', categoryName: '生鲜果蔬', currentStock: 65, safetyStock: 80, unit: 'kg', unitPrice: 8.5 },
  ];
  
  return products.map((p, index) => {
    const seasonFactor = 1.0 + Math.random() * 0.5;
    const promotionFactor = Math.random() > 0.5 ? 1.2 + Math.random() * 0.8 : 1.0;
    const forecastSales = Math.floor((p.safetyStock * 2) * (0.8 + Math.random() * 0.4));
    const suggestQuantity = Math.max(0, Math.floor(
      forecastSales * seasonFactor * promotionFactor - p.currentStock + p.safetyStock * 0.5
    ));
    
    return {
      id: `${planId}-item-${index + 1}`,
      planId,
      productId: p.id,
      productName: p.name,
      category: p.category,
      categoryName: p.categoryName,
      currentStock: p.currentStock,
      safetyStock: p.safetyStock,
      forecastSales,
      seasonFactor: Math.round(seasonFactor * 100) / 100,
      promotionFactor: Math.round(promotionFactor * 100) / 100,
      suggestQuantity,
      suggestedQuantity: suggestQuantity,
      approvedQuantity: suggestQuantity,
      unit: p.unit,
      unitPrice: p.unitPrice,
    };
  });
};

const items001 = generateReplenishmentItems('plan-20260616-001');
const items002 = generateReplenishmentItems('plan-20260616-002');
const items003 = generateReplenishmentItems('plan-20260615-001');
const items004 = generateReplenishmentItems('plan-20260615-002');
const items005 = generateReplenishmentItems('plan-20260614-001');
const items006 = generateReplenishmentItems('plan-20260613-001').map(item => ({
  ...item,
  actualQuantity: item.approvedQuantity,
}));
const items007 = generateReplenishmentItems('plan-20260616-003');
const items008 = generateReplenishmentItems('plan-20260615-003');

export const mockReplenishmentPlans: ReplenishmentPlan[] = [
  {
    id: 'plan-20260616-001',
    planNumber: 'RP-20260616-001',
    storeId: 'store-001',
    storeName: '朝阳路旗舰店',
    generateDate: '2026-06-16',
    status: 'pending',
    items: items001,
    totalAmount: calculateTotalAmount(items001),
    createdAt: '2026-06-16 06:00:00',
  },
  {
    id: 'plan-20260616-002',
    planNumber: 'RP-20260616-002',
    storeId: 'store-002',
    storeName: '海淀中关村店',
    generateDate: '2026-06-16',
    status: 'pending',
    items: items002,
    totalAmount: calculateTotalAmount(items002),
    createdAt: '2026-06-16 06:05:00',
  },
  {
    id: 'plan-20260615-001',
    planNumber: 'RP-20260615-001',
    storeId: 'store-001',
    storeName: '朝阳路旗舰店',
    generateDate: '2026-06-15',
    status: 'approved',
    items: items003,
    totalAmount: calculateTotalAmount(items003),
    approverId: 'emp-009',
    approverName: '吴涛',
    approvalDate: '2026-06-15 10:30:00',
    approvalOpinion: '同意补货计划，请注意生鲜商品的配送时效',
    createdAt: '2026-06-15 06:00:00',
  },
  {
    id: 'plan-20260615-002',
    planNumber: 'RP-20260615-002',
    storeId: 'store-003',
    storeName: '西城金融街店',
    generateDate: '2026-06-15',
    status: 'warehouse-confirmed',
    items: items004,
    totalAmount: calculateTotalAmount(items004),
    approverId: 'emp-009',
    approverName: '吴涛',
    approvalDate: '2026-06-15 09:15:00',
    approvalOpinion: '同意',
    warehouseConfirmerId: 'emp-004',
    warehouseConfirmerName: '刘芳',
    warehouseConfirmDate: '2026-06-15 14:00:00',
    estimatedDeliveryDate: '2026-06-16',
    createdAt: '2026-06-15 06:10:00',
  },
  {
    id: 'plan-20260614-001',
    planNumber: 'RP-20260614-001',
    storeId: 'store-001',
    storeName: '朝阳路旗舰店',
    generateDate: '2026-06-14',
    status: 'shipping',
    items: items005,
    totalAmount: calculateTotalAmount(items005),
    approverId: 'emp-009',
    approverName: '吴涛',
    approvalDate: '2026-06-14 11:00:00',
    approvalOpinion: '同意',
    warehouseConfirmerId: 'emp-005',
    warehouseConfirmerName: '陈明',
    warehouseConfirmDate: '2026-06-14 15:30:00',
    estimatedDeliveryDate: '2026-06-16',
    trackingNumber: 'SF1234567890',
    createdAt: '2026-06-14 06:00:00',
  },
  {
    id: 'plan-20260613-001',
    planNumber: 'RP-20260613-001',
    storeId: 'store-001',
    storeName: '朝阳路旗舰店',
    generateDate: '2026-06-13',
    status: 'delivered',
    items: items006,
    totalAmount: calculateTotalAmount(items006),
    approverId: 'emp-009',
    approverName: '吴涛',
    approvalDate: '2026-06-13 10:00:00',
    approvalOpinion: '同意',
    warehouseConfirmerId: 'emp-004',
    warehouseConfirmerName: '刘芳',
    warehouseConfirmDate: '2026-06-13 14:00:00',
    estimatedDeliveryDate: '2026-06-14',
    actualDeliveryDate: '2026-06-14 10:30:00',
    trackingNumber: 'SF0987654321',
    createdAt: '2026-06-13 06:00:00',
  },
  {
    id: 'plan-20260616-003',
    planNumber: 'RP-20260616-003',
    storeId: 'store-001',
    storeName: '朝阳路旗舰店',
    generateDate: '2026-06-16',
    status: 'adjust-requested',
    items: items007,
    totalAmount: calculateTotalAmount(items007),
    approverId: 'emp-009',
    approverName: '吴涛',
    approvalDate: '2026-06-16 09:00:00',
    approvalOpinion: '同意',
    warehouseConfirmerId: 'emp-004',
    warehouseConfirmerName: '刘芳',
    warehouseConfirmDate: '2026-06-16 11:00:00',
    warehouseOpinion: '牛奶库存较充足，建议减半',
    createdAt: '2026-06-16 06:00:00',
  },
  {
    id: 'plan-20260615-003',
    planNumber: 'RP-20260615-003',
    storeId: 'store-004',
    storeName: '东城王府井店',
    generateDate: '2026-06-15',
    status: 'rejected',
    items: items008,
    totalAmount: calculateTotalAmount(items008),
    approverId: 'emp-009',
    approverName: '吴涛',
    approvalDate: '2026-06-15 14:00:00',
    approvalOpinion: '当前库存充足，下周再考虑补货',
    createdAt: '2026-06-15 06:00:00',
  },
];

export const mockApprovalHistory: ApprovalHistory[] = [
  {
    id: 'history-001',
    planId: 'plan-20260616-001',
    operatorId: 'system',
    operatorName: '系统',
    action: 'submit',
    timestamp: '2026-06-16 06:00:00',
  },
  {
    id: 'history-002',
    planId: 'plan-20260615-001',
    operatorId: 'system',
    operatorName: '系统',
    action: 'submit',
    timestamp: '2026-06-15 06:00:00',
  },
  {
    id: 'history-003',
    planId: 'plan-20260615-001',
    operatorId: 'emp-009',
    operatorName: '吴涛',
    action: 'approve',
    opinion: '同意补货计划，请注意生鲜商品的配送时效',
    timestamp: '2026-06-15 10:30:00',
  },
  {
    id: 'history-004',
    planId: 'plan-20260614-001',
    operatorId: 'emp-009',
    operatorName: '吴涛',
    action: 'approve',
    timestamp: '2026-06-14 11:00:00',
  },
  {
    id: 'history-005',
    planId: 'plan-20260614-001',
    operatorId: 'emp-005',
    operatorName: '陈明',
    action: 'confirm',
    timestamp: '2026-06-14 15:30:00',
  },
  {
    id: 'history-006',
    planId: 'plan-20260613-001',
    operatorId: 'emp-004',
    operatorName: '刘芳',
    action: 'deliver',
    timestamp: '2026-06-14 10:30:00',
  },
];

export const mockReplenishmentHeatmap: ReplenishmentHeatmapData[] = [
  { shelfId: 'shelf-001', shelfName: '饮料货架A', category: '食品饮料', areaId: 'area-001', areaName: '食品区', replenishmentCount: 8, urgencyLevel: 0.8, x: 50, y: 50, width: 130, height: 110 },
  { shelfId: 'shelf-002', shelfName: '饮料货架B', category: '食品饮料', areaId: 'area-001', areaName: '食品区', replenishmentCount: 5, urgencyLevel: 0.5, x: 190, y: 50, width: 130, height: 110 },
  { shelfId: 'shelf-003', shelfName: '奶制品冷柜', category: '食品饮料', areaId: 'area-001', areaName: '食品区', replenishmentCount: 12, urgencyLevel: 0.95, x: 50, y: 170, width: 130, height: 110 },
  { shelfId: 'shelf-004', shelfName: '零食货架A', category: '休闲零食', areaId: 'area-001', areaName: '食品区', replenishmentCount: 10, urgencyLevel: 0.85, x: 190, y: 170, width: 130, height: 110 },
  { shelfId: 'shelf-005', shelfName: '零食货架B', category: '休闲零食', areaId: 'area-001', areaName: '食品区', replenishmentCount: 6, urgencyLevel: 0.6, x: 50, y: 290, width: 130, height: 110 },
  { shelfId: 'shelf-006', shelfName: '水果区', category: '生鲜果蔬', areaId: 'area-002', areaName: '生鲜区', replenishmentCount: 7, urgencyLevel: 0.7, x: 350, y: 50, width: 100, height: 110 },
  { shelfId: 'shelf-007', shelfName: '蔬菜区', category: '生鲜果蔬', areaId: 'area-002', areaName: '生鲜区', replenishmentCount: 9, urgencyLevel: 0.78, x: 460, y: 50, width: 100, height: 110 },
  { shelfId: 'shelf-008', shelfName: '肉类冷柜', category: '生鲜果蔬', areaId: 'area-002', areaName: '生鲜区', replenishmentCount: 4, urgencyLevel: 0.45, x: 350, y: 170, width: 100, height: 110 },
  { shelfId: 'shelf-009', shelfName: '日用品货架', category: '日用百货', areaId: 'area-003', areaName: '百货区', replenishmentCount: 3, urgencyLevel: 0.35, x: 460, y: 170, width: 100, height: 110 },
  { shelfId: 'shelf-010', shelfName: '洗护用品区', category: '洗护清洁', areaId: 'area-003', areaName: '百货区', replenishmentCount: 5, urgencyLevel: 0.5, x: 350, y: 290, width: 100, height: 110 },
  { shelfId: 'shelf-011', shelfName: '母婴用品区', category: '母婴用品', areaId: 'area-003', areaName: '百货区', replenishmentCount: 2, urgencyLevel: 0.25, x: 460, y: 290, width: 100, height: 110 },
  { shelfId: 'shelf-012', shelfName: '粮油区', category: '日用百货', areaId: 'area-003', areaName: '百货区', replenishmentCount: 6, urgencyLevel: 0.55, x: 190, y: 290, width: 130, height: 110 },
];
