import type { CartItem, Promotion, MemberLevel } from '@/types';

export const calculateReplenishmentQuantity = (
  forecastSales: number,
  currentStock: number,
  safetyStock: number,
  seasonFactor: number = 1.0,
  promotionFactor: number = 1.0
): number => {
  const suggested = Math.round(
    forecastSales * seasonFactor * promotionFactor - currentStock + safetyStock * 0.5
  );
  return Math.max(0, suggested);
};

export const calculateFullReduction = (
  totalAmount: number,
  threshold: number,
  reduction: number,
  maxStack: number = 1
): number => {
  if (totalAmount < threshold) return 0;
  const stackCount = Math.min(Math.floor(totalAmount / threshold), maxStack);
  return stackCount * reduction;
};

export const calculateDiscount = (totalAmount: number, discountRate: number): number => {
  return totalAmount * (1 - discountRate);
};

export const calculateBundlePrice = (
  productPrices: number[],
  bundlePrice: number
): number => {
  const total = productPrices.reduce((sum, p) => sum + p, 0);
  return Math.max(0, total - bundlePrice);
};

export const calculateMemberDiscount = (
  totalAmount: number,
  memberLevel: MemberLevel
): number => {
  const discountMap: Record<MemberLevel, number> = {
    normal: 0,
    silver: totalAmount * 0.05,
    gold: totalAmount * 0.1,
    diamond: totalAmount * 0.15,
  };
  return discountMap[memberLevel];
};

export const validateDiscountRate = (
  discountRate: number,
  minDiscountRate: number
): boolean => {
  return discountRate >= minDiscountRate;
};

export const getApplicablePromotions = (
  cartItems: CartItem[],
  promotions: Promotion[]
): Promotion[] => {
  const productIds = cartItems.map(item => item.productId);
  const categoryIds = new Set<string>();
  
  return promotions.filter(promo => {
    if (promo.status !== 'active') return false;
    
    if (promo.productIds.length > 0) {
      return promo.productIds.some(id => productIds.includes(id));
    }
    
    if (promo.categoryIds && promo.categoryIds.length > 0) {
      return promo.categoryIds.some(id => categoryIds.has(id));
    }
    
    return promo.productIds.length === 0 && (!promo.categoryIds || promo.categoryIds.length === 0);
  });
};

export const calculateCartTotals = (
  items: CartItem[],
  promotions: Promotion[],
  memberLevel?: MemberLevel
): {
  subtotal: number;
  promotionDiscount: number;
  memberDiscount: number;
  totalDiscount: number;
  finalTotal: number;
} => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  let promotionDiscount = 0;
  const applicablePromotions = getApplicablePromotions(items, promotions);
  
  applicablePromotions.forEach(promo => {
    if (promo.rule.type === 'full-reduction' && promo.rule.threshold && promo.rule.reduction) {
      promotionDiscount += calculateFullReduction(
        subtotal,
        promo.rule.threshold,
        promo.rule.reduction,
        promo.rule.maxStack
      );
    } else if (promo.rule.type === 'discount' && promo.rule.discountRate) {
      const promoItemsTotal = items
        .filter(item => promo.productIds.includes(item.productId))
        .reduce((sum, item) => sum + item.price * item.quantity, 0);
      promotionDiscount += calculateDiscount(promoItemsTotal, promo.rule.discountRate);
    } else if (promo.rule.type === 'bundle' && promo.rule.bundlePrice) {
    }
  });
  
  const memberDiscount = memberLevel ? calculateMemberDiscount(subtotal - promotionDiscount, memberLevel) : 0;
  const totalDiscount = promotionDiscount + memberDiscount;
  const finalTotal = Math.max(0, subtotal - totalDiscount);
  
  return {
    subtotal,
    promotionDiscount: Math.round(promotionDiscount * 100) / 100,
    memberDiscount: Math.round(memberDiscount * 100) / 100,
    totalDiscount: Math.round(totalDiscount * 100) / 100,
    finalTotal: Math.round(finalTotal * 100) / 100,
  };
};

export const calculateInventoryTurnover = (
  salesVolume: number,
  avgStock: number,
  days: number = 30
): { turnoverRate: number; turnoverDays: number } => {
  if (avgStock === 0) return { turnoverRate: 0, turnoverDays: 0 };
  const turnoverRate = (salesVolume / avgStock) * (30 / days);
  const turnoverDays = days / (salesVolume / avgStock);
  return {
    turnoverRate: Math.round(turnoverRate * 100) / 100,
    turnoverDays: Math.round(turnoverDays * 10) / 10,
  };
};

export const calculateProfitMargin = (sales: number, cost: number): number => {
  if (sales === 0) return 0;
  return Math.round(((sales - cost) / sales) * 10000) / 100;
};

export const calculateGrowthRate = (current: number, previous: number): number => {
  if (previous === 0) return 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
};

export const getInventoryAlertLevel = (
  currentQuantity: number,
  safetyStock: number
): 'normal' | 'yellow' | 'red' => {
  const ratio = currentQuantity / safetyStock;
  if (ratio < 0.5) return 'red';
  if (ratio < 0.8) return 'yellow';
  return 'normal';
};

export const calculateRequiredStaff = (
  forecastPassengers: number,
  efficiencyPerPerson: number = 20
): number => {
  return Math.ceil(forecastPassengers / efficiencyPerPerson);
};
