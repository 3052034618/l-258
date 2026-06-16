import { create } from 'zustand';
import { mockPromotions, mockProducts } from '@/mock';
import type { Promotion, PromotionType, PromotionRule, PromotionStatus } from '@/types';

interface PromotionState {
  promotions: Promotion[];
  currentPromotion: Promotion | null;
  loading: boolean;

  setCurrentPromotion: (promotion: Promotion | null) => void;
  createPromotion: (data: Omit<Promotion, 'id' | 'createdAt'>) => void;
  updatePromotion: (id: string, data: Partial<Promotion>) => void;
  deletePromotion: (id: string) => void;
  changeStatus: (id: string, status: PromotionStatus) => void;
  validatePromotion: (rule: PromotionRule, minDiscountRate: number) => { valid: boolean; error?: string };
  getActivePromotions: () => Promotion[];
  getPromotionsByStatus: (status: PromotionStatus) => Promotion[];
}

export const usePromotionStore = create<PromotionState>((set, get) => ({
  promotions: mockPromotions,
  currentPromotion: null,
  loading: false,

  setCurrentPromotion: (promotion) => set({ currentPromotion: promotion }),

  createPromotion: (data) => {
    const newPromotion: Promotion = {
      ...data,
      id: `promo-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    set(state => ({ promotions: [...state.promotions, newPromotion] }));
  },

  updatePromotion: (id, data) => {
    set(state => ({
      promotions: state.promotions.map(p => 
        p.id === id ? { ...p, ...data } : p
      ),
    }));
  },

  deletePromotion: (id) => {
    set(state => ({
      promotions: state.promotions.filter(p => p.id !== id),
    }));
  },

  changeStatus: (id, status) => {
    set(state => ({
      promotions: state.promotions.map(p => 
        p.id === id ? { ...p, status } : p
      ),
    }));
  },

  validatePromotion: (rule, minDiscountRate) => {
    if (rule.type === 'discount' && rule.discountRate) {
      const actualDiscount = 1 - rule.discountRate;
      if (actualDiscount > (1 - minDiscountRate)) {
        return {
          valid: false,
          error: `折扣率过低，最低允许${(1 - minDiscountRate) * 100}%折扣`,
        };
      }
    }
    
    if (rule.type === 'full-reduction' && rule.threshold && rule.reduction) {
      const effectiveRate = rule.reduction / rule.threshold;
      if (effectiveRate > (1 - minDiscountRate)) {
        return {
          valid: false,
          error: `满减幅度过大，优惠比例不能超过${(1 - minDiscountRate) * 100}%`,
        };
      }
    }
    
    if (rule.type === 'bundle' && rule.bundleProducts && rule.bundlePrice) {
      const products = mockProducts.filter(p => rule.bundleProducts!.includes(p.id));
      const totalOriginal = products.reduce((sum, p) => sum + p.price, 0);
      const effectiveRate = (totalOriginal - rule.bundlePrice) / totalOriginal;
      if (effectiveRate > (1 - minDiscountRate)) {
        return {
          valid: false,
          error: `捆绑优惠过大，优惠比例不能超过${(1 - minDiscountRate) * 100}%`,
        };
      }
    }
    
    return { valid: true };
  },

  getActivePromotions: () => {
    return get().promotions.filter(p => p.status === 'active');
  },

  getPromotionsByStatus: (status: PromotionStatus) => {
    return get().promotions.filter(p => p.status === status);
  },
}));
