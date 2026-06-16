export interface Store {
  id: string;
  name: string;
  address: string;
  manager: string;
  area: number;
  phone: string;
}

export interface Inventory {
  id: string;
  productId: string;
  storeId: string;
  quantity: number;
  lastRestock: string;
  minQuantity: number;
  maxQuantity: number;
}

export interface InventoryAlert {
  id: string;
  productId: string;
  productName: string;
  storeId: string;
  storeName: string;
  currentQuantity: number;
  safetyStock: number;
  level: 'yellow' | 'red';
  createdAt: string;
}
