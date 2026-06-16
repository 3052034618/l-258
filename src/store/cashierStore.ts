import { create } from 'zustand';
import { mockProducts, mockMembers, mockTransactions } from '@/mock';
import type { CartItem, Transaction, Member, PaymentMethod, MemberLevel } from '@/types';
import { calculateCartTotals } from '@/utils/calculator';
import { usePromotionStore } from './promotionStore';
import { useDashboardStore } from './dashboardStore';

interface CashierState {
  cartItems: CartItem[];
  currentMember: Member | null;
  transactions: Transaction[];
  currentTransaction: Transaction | null;
  loading: boolean;

  addToCart: (barcode: string, quantity?: number) => boolean;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setMember: (member: Member | null) => void;
  searchMember: (phone: string) => Member | null;
  getCartTotals: () => ReturnType<typeof calculateCartTotals>;
  processPayment: (method: PaymentMethod, pointsUsed?: number) => Transaction | null;
  refundTransaction: (transactionId: string, reason: string) => boolean;
  getTransactions: (filters?: { date?: string; cashierId?: string }) => Transaction[];
}

export const useCashierStore = create<CashierState>((set, get) => ({
  cartItems: [],
  currentMember: null,
  transactions: mockTransactions,
  currentTransaction: null,
  loading: false,

  addToCart: (barcode, quantity = 1) => {
    const product = mockProducts.find(p => p.barcode === barcode || p.id === barcode);
    if (!product) return false;

    set(state => {
      const existingItem = state.cartItems.find(item => item.productId === product.id);
      if (existingItem) {
        return {
          cartItems: state.cartItems.map(item =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + quantity, subtotal: item.price * (item.quantity + quantity) }
              : item
          ),
        };
      }
      
      return {
        cartItems: [
          ...state.cartItems,
          {
            productId: product.id,
            productName: product.name,
            barcode: product.barcode,
            price: product.price,
            quantity,
            discount: 0,
            subtotal: product.price * quantity,
            promotionDiscount: 0,
            memberDiscount: 0,
          },
        ],
      };
    });
    
    return true;
  },

  removeFromCart: (productId) => {
    set(state => ({
      cartItems: state.cartItems.filter(item => item.productId !== productId),
    }));
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set(state => ({
      cartItems: state.cartItems.map(item =>
        item.productId === productId
          ? { ...item, quantity, subtotal: item.price * quantity }
          : item
      ),
    }));
  },

  clearCart: () => {
    set({ cartItems: [], currentMember: null });
  },

  setMember: (member) => set({ currentMember: member }),

  searchMember: (phone) => {
    const member = mockMembers.find(m => m.phone.includes(phone) || phone.includes(m.phone.replace(/\*/g, '')));
    if (member) {
      set({ currentMember: member });
    }
    return member || null;
  },

  getCartTotals: () => {
    const { cartItems, currentMember } = get();
    const promotions = usePromotionStore.getState().getActivePromotions();
    return calculateCartTotals(cartItems, promotions, currentMember?.level);
  },

  processPayment: (method, pointsUsed = 0) => {
    const { cartItems, currentMember } = get();
    if (cartItems.length === 0) return null;

    const totals = get().getCartTotals();
    const promotions = usePromotionStore.getState().getActivePromotions();

    const transactionItems = cartItems.map((item, index) => ({
      id: `item-${Date.now()}-${index}`,
      transactionId: `trans-${Date.now()}`,
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.price,
      discount: (item.promotionDiscount + item.memberDiscount) / (item.price * item.quantity) || 0,
      subtotal: item.subtotal,
      promotionId: promotions.find(p => p.productIds.includes(item.productId))?.id,
    }));

    const transaction: Transaction = {
      id: `trans-${Date.now()}`,
      storeId: 'store-001',
      storeName: '朝阳路旗舰店',
      cashierId: 'emp-002',
      cashierName: '李娜',
      memberId: currentMember?.id,
      memberName: currentMember?.name,
      memberLevel: currentMember?.level,
      timestamp: new Date().toISOString(),
      items: transactionItems,
      totalAmount: totals.finalTotal,
      discountAmount: totals.totalDiscount,
      pointsUsed,
      pointsEarned: Math.floor(totals.finalTotal * 0.1),
      paymentMethod: method,
      status: 'completed',
      receiptNumber: `RCP${new Date().getFullYear()}${Date.now().toString().slice(-8)}`,
    };

    set(state => ({
      transactions: [transaction, ...state.transactions],
      currentTransaction: transaction,
    }));

    useDashboardStore.getState().addTransaction(transaction);
    cartItems.forEach(item => {
      useDashboardStore.getState().updateInventory(item.productId, item.quantity);
    });

    return transaction;
  },

  refundTransaction: (transactionId, reason) => {
    set(state => ({
      transactions: state.transactions.map(t =>
        t.id === transactionId ? { ...t, status: 'refunded' } : t
      ),
    }));
    return true;
  },

  getTransactions: (filters) => {
    let result = [...get().transactions];
    if (filters?.date) {
      result = result.filter(t => t.timestamp.startsWith(filters.date!));
    }
    if (filters?.cashierId) {
      result = result.filter(t => t.cashierId === filters.cashierId);
    }
    return result;
  },
}));
