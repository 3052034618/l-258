export type PromotionType = 'discount' | 'full-reduction' | 'full_reduction' | 'bundle';
export type PromotionStatus = 'draft' | 'active' | 'upcoming' | 'ended';

export interface PromotionRule {
  type: PromotionType;
  threshold?: number;
  reduction?: number;
  discountRate?: number;
  bundleProducts?: string[];
  productIds?: string[];
  bundlePrice?: number;
  maxStack?: number;
}

export interface Promotion {
  id: string;
  name: string;
  description: string;
  type: PromotionType;
  rule: PromotionRule;
  startDate: string;
  endDate: string;
  minDiscountRate: number;
  memberStackable: boolean;
  productIds: string[];
  productNames?: string[];
  categoryIds?: string[];
  status: PromotionStatus;
  createdAt: string;
  createdBy: string;
  totalSales?: number;
  totalOrders?: number;
}

export interface PromotionProduct {
  id: string;
  promotionId: string;
  productId: string;
  productName: string;
  originalPrice: number;
  promotionPrice: number;
}
