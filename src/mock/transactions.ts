import type { Transaction, TransactionItem, Member, SalesTrendData, HotProduct } from '@/types';

export const mockMembers: Member[] = [
  {
    id: 'member-001',
    name: '张三',
    phone: '139****0001',
    level: 'diamond',
    points: 12580,
    totalSpent: 58600,
    joinDate: '2023-03-15',
  },
  {
    id: 'member-002',
    name: '李四',
    phone: '139****0002',
    level: 'gold',
    points: 6820,
    totalSpent: 28500,
    joinDate: '2023-08-20',
  },
  {
    id: 'member-003',
    name: '王五',
    phone: '139****0003',
    level: 'silver',
    points: 2150,
    totalSpent: 8900,
    joinDate: '2024-01-10',
  },
  {
    id: 'member-004',
    name: '赵六',
    phone: '139****0004',
    level: 'normal',
    points: 380,
    totalSpent: 1200,
    joinDate: '2024-05-01',
  },
];

const generateTransactionItems = (transactionId: string): TransactionItem[] => {
  const products = [
    { id: 'prod-001', name: '农夫山泉500ml', price: 2.5 },
    { id: 'prod-002', name: '可口可乐330ml', price: 3.5 },
    { id: 'prod-003', name: '伊利纯牛奶250ml', price: 3.8 },
    { id: 'prod-005', name: '金龙鱼调和油5L', price: 79.9 },
    { id: 'prod-006', name: '康师傅红烧牛肉面', price: 4.5 },
    { id: 'prod-007', name: '乐事薯片原味', price: 9.9 },
    { id: 'prod-011', name: '国产红富士苹果', price: 8.9 },
  ];
  
  const itemCount = Math.floor(Math.random() * 5) + 2;
  const items: TransactionItem[] = [];
  
  for (let i = 0; i < itemCount; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const quantity = Math.floor(Math.random() * 5) + 1;
    const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 20) / 100 : 0;
    const subtotal = product.price * quantity * (1 - discount);
    
    items.push({
      id: `item-${transactionId}-${i}`,
      transactionId,
      productId: product.id,
      productName: product.name,
      quantity,
      unitPrice: product.price,
      discount,
      subtotal: Math.round(subtotal * 100) / 100,
    });
  }
  
  return items;
};

export const mockTransactions: Transaction[] = (() => {
  const transactions: Transaction[] = [];
  const paymentMethods: Array<'cash' | 'wechat' | 'alipay' | 'points' | 'card'> = ['cash', 'wechat', 'alipay', 'card'];
  const statuses: Array<'pending' | 'completed' | 'refunded'> = ['completed', 'completed', 'completed', 'refunded'];
  const cashiers = [
    { id: 'emp-002', name: '李娜' },
    { id: 'emp-003', name: '王强' },
    { id: 'emp-006', name: '赵丽' },
  ];
  
  for (let i = 1; i <= 50; i++) {
    const id = `trans-${i.toString().padStart(4, '0')}`;
    const items = generateTransactionItems(id);
    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const discountAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity * item.discount, 0);
    const cashier = cashiers[Math.floor(Math.random() * cashiers.length)];
    const hasMember = Math.random() > 0.5;
    const member = hasMember ? mockMembers[Math.floor(Math.random() * mockMembers.length)] : undefined;
    
    const now = new Date('2026-06-16T14:30:00');
    now.setMinutes(now.getMinutes() - i * 3);
    
    transactions.push({
      id,
      storeId: 'store-001',
      storeName: '朝阳路旗舰店',
      cashierId: cashier.id,
      cashierName: cashier.name,
      memberId: member?.id,
      memberName: member?.name,
      memberLevel: member?.level,
      timestamp: now.toISOString(),
      items,
      totalAmount: Math.round(totalAmount * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      pointsUsed: hasMember && member && Math.random() > 0.7 ? Math.floor(Math.random() * 500) : 0,
      pointsEarned: Math.floor(totalAmount * 0.1),
      paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      receiptNumber: `RCP${new Date().getFullYear()}${(i + 10000).toString()}`,
    });
  }
  
  return transactions;
})();

export const mockSalesTrendData: SalesTrendData[] = (() => {
  const data: SalesTrendData[] = [];
  const now = new Date('2026-06-16');
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    const baseSales = 15000 + Math.random() * 8000;
    const baseOrders = 200 + Math.random() * 150;
    
    data.push({
      date: date.toISOString().split('T')[0],
      sales: Math.round(baseSales),
      orders: Math.round(baseOrders),
      avgOrderValue: Math.round((baseSales / baseOrders) * 100) / 100,
    });
  }
  
  return data;
})();

export const mockHourlySalesData: SalesTrendData[] = (() => {
  const data: SalesTrendData[] = [];
  const today = '2026-06-16';
  
  for (let hour = 8; hour <= 21; hour++) {
    const baseSales = hour >= 9 && hour <= 11 ? 3000 : 
                      hour >= 17 && hour <= 19 ? 4000 : 
                      hour >= 12 && hour <= 13 ? 3500 : 1500;
    const baseOrders = Math.floor(baseSales / 65);
    
    data.push({
      date: today,
      time: `${hour.toString().padStart(2, '0')}:00`,
      sales: Math.round(baseSales + Math.random() * 800 - 400),
      orders: Math.round(baseOrders + Math.random() * 20 - 10),
      avgOrderValue: 65 + Math.random() * 15 - 7.5,
    });
  }
  
  return data;
})();

export const mockHotProducts: HotProduct[] = [
  { productId: 'prod-001', productName: '农夫山泉500ml', category: '食品饮料', quantity: 1258, sales: 3145, rank: 1 },
  { productId: 'prod-003', productName: '伊利纯牛奶250ml', category: '食品饮料', quantity: 986, sales: 3746.8, rank: 2 },
  { productId: 'prod-011', productName: '国产红富士苹果', category: '生鲜果蔬', quantity: 856, sales: 7618.4, rank: 3 },
  { productId: 'prod-002', productName: '可口可乐330ml', category: '食品饮料', quantity: 752, sales: 2632, rank: 4 },
  { productId: 'prod-006', productName: '康师傅红烧牛肉面', category: '休闲零食', quantity: 658, sales: 2961, rank: 5 },
  { productId: 'prod-005', productName: '金龙鱼调和油5L', category: '日用百货', quantity: 425, sales: 33957.5, rank: 6 },
  { productId: 'prod-007', productName: '乐事薯片原味', category: '休闲零食', quantity: 398, sales: 3940.2, rank: 7 },
  { productId: 'prod-008', productName: '维达抽纸3层120抽', category: '洗护清洁', quantity: 356, sales: 5660.4, rank: 8 },
  { productId: 'prod-012', productName: '有机西红柿', category: '生鲜果蔬', quantity: 325, sales: 2210, rank: 9 },
  { productId: 'prod-009', productName: '海飞丝洗发水750ml', category: '洗护清洁', quantity: 218, sales: 13058.2, rank: 10 },
];
