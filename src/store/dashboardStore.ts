import { create } from 'zustand';
import { mockTransactions, mockInventory, mockInventoryAlerts, mockEmployees, mockSalesTrendData, mockHourlySalesData, mockHotProducts, mockStores } from '@/mock';
import type { Transaction, InventoryAlert, Employee, SalesTrendData, HotProduct, Inventory } from '@/types';

interface DashboardState {
  realtimeTransactions: Transaction[];
  inventoryOverview: {
    totalStock: number;
    totalValue: number;
    totalQuantity: number;
    turnoverDays: number;
    lowStockCount: number;
  };
  inventoryAlerts: InventoryAlert[];
  employees: Employee[];
  salesTrendData: SalesTrendData[];
  hourlySalesData: SalesTrendData[];
  hotProducts: HotProduct[];
  currentStoreId: string;
  currentStore: string;
  currentTime: string;
  loading: boolean;
  lastUpdated: Date | null;
  
  setCurrentStore: (storeId: string) => void;
  addTransaction: (transaction: Transaction) => void;
  updateInventory: (productId: string, quantity: number) => void;
  refreshData: () => void;
  simulateRealtimeUpdate: () => void;
  updateCurrentTime: () => void;
}

const calculateInventoryOverview = (inventory: Inventory[]) => {
  const totalStock = inventory.reduce((sum, inv) => sum + inv.quantity, 0);
  const totalValue = inventory.reduce((sum, inv) => sum + inv.quantity * 10, 0);
  const totalQuantity = totalStock;
  const lowStockCount = mockInventoryAlerts.length;
  
  return {
    totalStock,
    totalValue,
    totalQuantity,
    turnoverDays: 8.5,
    lowStockCount,
  };
};

let transactionCounter = 0;

export const useDashboardStore = create<DashboardState>((set, get) => ({
  realtimeTransactions: mockTransactions.slice(0, 20),
  inventoryOverview: calculateInventoryOverview(mockInventory),
  inventoryAlerts: mockInventoryAlerts,
  employees: mockEmployees,
  salesTrendData: mockSalesTrendData,
  hourlySalesData: mockHourlySalesData,
  hotProducts: mockHotProducts,
  currentStoreId: 'store-001',
  currentStore: 'store-001',
  currentTime: new Date().toLocaleString('zh-CN'),
  loading: false,
  lastUpdated: new Date(),

  setCurrentStore: (storeId: string) => {
    set({ currentStoreId: storeId });
    get().refreshData();
  },

  addTransaction: (transaction: Transaction) => {
    set(state => ({
      realtimeTransactions: [transaction, ...state.realtimeTransactions].slice(0, 50),
      lastUpdated: new Date(),
    }));
  },

  updateInventory: (productId: string, quantity: number) => {
    set(state => ({
      inventoryOverview: {
        ...state.inventoryOverview,
        totalStock: state.inventoryOverview.totalStock - quantity,
      },
      lastUpdated: new Date(),
    }));
  },

  refreshData: () => {
    set({ loading: true });
    setTimeout(() => {
      set({
        inventoryOverview: calculateInventoryOverview(mockInventory),
        loading: false,
        lastUpdated: new Date(),
      });
    }, 500);
  },

  simulateRealtimeUpdate: () => {
    transactionCounter++;
    const products = ['农夫山泉500ml', '可口可乐330ml', '伊利纯牛奶250ml', '国产红富士苹果'];
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    const randomAmount = Math.floor(Math.random() * 100) + 10;
    const timestamp = Date.now();
    
    const newTransaction: Transaction = {
      id: `trans-realtime-${timestamp}-${transactionCounter}`,
      storeId: get().currentStoreId,
      storeName: mockStores.find(s => s.id === get().currentStoreId)?.name || '',
      cashierId: 'emp-002',
      cashierName: '李娜',
      timestamp: new Date().toISOString(),
      items: [{
        id: `item-${timestamp}-${transactionCounter}`,
        transactionId: `trans-realtime-${timestamp}-${transactionCounter}`,
        productId: 'prod-001',
        productName: randomProduct,
        quantity: 1,
        unitPrice: randomAmount,
        discount: 0,
        subtotal: randomAmount,
      }],
      totalAmount: randomAmount,
      discountAmount: 0,
      paymentMethod: 'wechat',
      status: 'completed',
      receiptNumber: `RCP${timestamp}${transactionCounter}`,
    };

    set(state => ({
      realtimeTransactions: [newTransaction, ...state.realtimeTransactions].slice(0, 50),
      lastUpdated: new Date(),
    }));
  },

  updateCurrentTime: () => {
    set({ currentTime: new Date().toLocaleString('zh-CN') });
  },
}));
