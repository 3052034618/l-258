export type ReplenishmentStatus = 'pending' | 'pending_approval' | 'approved' | 'rejected' | 'warehouse_confirm' | 'warehouse-confirmed' | 'adjust_requested' | 'adjust-requested' | 'in_transit' | 'shipping' | 'delivered';

export interface ReplenishmentItem {
  id: string;
  planId: string;
  productId: string;
  productName: string;
  category: string;
  categoryName: string;
  currentStock: number;
  safetyStock: number;
  forecastSales: number;
  seasonFactor: number;
  promotionFactor: number;
  suggestQuantity: number;
  suggestedQuantity: number;
  approvedQuantity?: number;
  actualQuantity?: number;
  unit: string;
  unitPrice: number;
}

export interface ReplenishmentPlan {
  id: string;
  planNumber: string;
  storeId: string;
  storeName: string;
  generateDate: string;
  createdAt: string;
  status: ReplenishmentStatus;
  items: ReplenishmentItem[];
  totalAmount: number;
  approverId?: string;
  approverName?: string;
  approvalDate?: string;
  approvalOpinion?: string;
  warehouseConfirmerId?: string;
  warehouseConfirmerName?: string;
  warehouseConfirmDate?: string;
  warehouseOpinion?: string;
  estimatedDeliveryDate?: string;
  actualDeliveryDate?: string;
  trackingNumber?: string;
}

export interface ApprovalHistory {
  id: string;
  planId: string;
  operatorId: string;
  operatorName: string;
  action: 'submit' | 'approve' | 'reject' | 'adjust' | 'confirm' | 'deliver';
  opinion?: string;
  timestamp: string;
}

export interface ReplenishmentHeatmapData {
  shelfId: string;
  shelfName: string;
  category: string;
  areaId: string;
  areaName: string;
  replenishmentCount: number;
  urgencyLevel: number;
  x: number;
  y: number;
  width: number;
  height: number;
}
