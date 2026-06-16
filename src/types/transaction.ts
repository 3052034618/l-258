export type PaymentMethod = 'cash' | 'wechat' | 'alipay' | 'points' | 'card' | 'qrcode';
export type TransactionStatus = 'pending' | 'completed' | 'refunded' | 'cancelled';
export type MemberLevel = 'normal' | 'silver' | 'gold' | 'diamond';

export interface TransactionItem {
  id: string;
  transactionId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
  promotionId?: string;
}

export interface Transaction {
  id: string;
  storeId: string;
  storeName: string;
  cashierId: string;
  cashierName: string;
  memberId?: string;
  memberName?: string;
  memberLevel?: MemberLevel;
  timestamp: string;
  items: TransactionItem[];
  totalAmount: number;
  discountAmount: number;
  pointsUsed?: number;
  pointsEarned?: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  receiptNumber: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  barcode: string;
  price: number;
  quantity: number;
  discount: number;
  subtotal: number;
  promotionDiscount: number;
  memberDiscount: number;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  level: MemberLevel;
  points: number;
  totalSpent: number;
  joinDate: string;
}

export interface SalesTrendData {
  date: string;
  time?: string;
  sales: number;
  orders: number;
  avgOrderValue: number;
}

export interface HotProduct {
  productId: string;
  productName: string;
  category: string;
  quantity: number;
  sales: number;
  rank: number;
}
