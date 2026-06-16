import React, { useState, useEffect } from 'react';
import { Plus, Minus, Trash2, Scan, User, CreditCard, Smartphone, Wallet, Gift, Receipt, ShoppingCart, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, DataTable, Modal, Input, Badge, Tabs } from '@/components/ui';
import { useCashierStore, usePromotionStore } from '@/store';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatDateTime, formatMemberLevel, getMemberDiscount } from '@/utils/format';
import type { Column } from '@/components/ui/DataTable';
import type { CartItem, Transaction, PaymentMethod } from '@/types';

const CashierPage: React.FC = () => {
  const {
    cartItems,
    currentMember,
    transactions,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    setMember,
    searchMember,
    getCartTotals,
    processPayment,
  } = useCashierStore();

  const { getActivePromotions } = usePromotionStore();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState<'checkout' | 'history'>('checkout');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [memberPhoneInput, setMemberPhoneInput] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('qrcode');
  const [memberSearchResult, setMemberSearchResult] = useState<any>(null);

  const cartTotals = getCartTotals();
  const activePromotions = getActivePromotions();

  const handleAddItem = (barcode: string) => {
    const success = addToCart(barcode);
    if (!success) {
      toastError('未找到该商品');
    }
    setBarcodeInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && barcodeInput) {
      handleAddItem(barcodeInput);
    }
  };

  const handleMemberSearch = () => {
    if (!memberPhoneInput) return;
    const member = searchMember(memberPhoneInput);
    setMemberSearchResult(member);
    if (!member) {
      toastError('未找到该会员');
    }
  };

  const handlePayment = () => {
    if (cartItems.length === 0) {
      toastError('购物车为空');
      return;
    }
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = () => {
    const transaction = processPayment(selectedPaymentMethod);
    if (transaction) {
      setLastTransaction(transaction);
      setShowPaymentModal(false);
      setShowSuccessModal(true);
      success('支付成功');
    } else {
      toastError('支付失败');
    }
  };

  const handleNewCart = () => {
    clearCart();
    setShowSuccessModal(false);
    setLastTransaction(null);
    setMember(null);
    setMemberPhoneInput('');
    setMemberSearchResult(null);
  };

  const columns: Column<Transaction>[] = [
    {
      key: 'receiptNumber',
      header: '交易单号',
      sortable: true,
      accessor: (row) => (
        <span className="font-mono text-sm text-primary-600">{row.receiptNumber}</span>
      ),
    },
    {
      key: 'timestamp',
      header: '交易时间',
      sortable: true,
      accessor: (row) => <span className="text-sm text-gray-600">{formatDateTime(row.timestamp)}</span>,
    },
    {
      key: 'memberName',
      header: '会员',
      sortable: true,
      accessor: (row) => (
        <span className="text-sm">
          {row.memberName || '散客'}
          {row.memberLevel && (
            <Badge variant="primary" className="ml-2" size="sm">
              {formatMemberLevel(row.memberLevel)}
            </Badge>
          )}
        </span>
      ),
    },
    {
      key: 'itemCount',
      header: '商品数量',
      sortable: true,
      accessor: (row) => <span className="text-sm">{row.items.length} 件</span>,
    },
    {
      key: 'totalAmount',
      header: '实收金额',
      sortable: true,
      accessor: (row) => (
        <span className="text-sm font-semibold text-primary-600">{formatCurrency(row.totalAmount)}</span>
      ),
    },
    {
      key: 'paymentMethod',
      header: '支付方式',
      sortable: true,
      accessor: (row) => (
        <span className="text-sm">
          {row.paymentMethod === 'cash' ? '现金' : row.paymentMethod === 'qrcode' ? '扫码支付' : '积分支付'}
        </span>
      ),
    },
  ];

  const quickProducts = [
    { barcode: '6901234567890', name: '农夫山泉', price: 2.5 },
    { barcode: '6901234567891', name: '康师傅方便面', price: 5.5 },
    { barcode: '6901234567892', name: '伊利牛奶', price: 68.0 },
    { barcode: '6901234567893', name: '乐事薯片', price: 9.9 },
    { barcode: '6901234567894', name: '可口可乐', price: 3.5 },
    { barcode: '6901234567895', name: '面包', price: 12.0 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">收银台</h1>
          <p className="text-sm text-gray-500 mt-1">快速扫码、会员识别、多种支付方式</p>
        </div>
      </div>

      <Tabs
        tabs={[
          { key: 'checkout', label: '收银台', icon: <ShoppingCart className="h-4 w-4" /> },
          { key: 'history', label: '交易记录', icon: <Receipt className="h-4 w-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(k) => setActiveTab(k as 'checkout' | 'history')}
        variant="pills"
      />

      {activeTab === 'checkout' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>商品录入</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      icon={<Scan className="h-4 w-4" />}
                      placeholder="请扫描或输入商品条码"
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      autoFocus
                      size="lg"
                    />
                  </div>
                  <Button size="lg" onClick={() => handleAddItem(barcodeInput)}>
                    添加商品
                  </Button>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-2">快捷商品</p>
                  <div className="flex flex-wrap gap-2">
                    {quickProducts.map((product) => (
                      <button
                        key={product.barcode}
                        onClick={() => handleAddItem(product.barcode)}
                        className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-primary-50 hover:border-primary-200 transition-colors text-sm"
                      >
                        <span className="font-medium">{product.name}</span>
                        <span className="text-gray-500 ml-2">{formatCurrency(product.price)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>购物车</CardTitle>
                  {cartItems.length > 0 && (
                    <Button variant="ghost" size="sm" icon={<Trash2 className="h-4 w-4" />} onClick={clearCart}>
                      清空
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {cartItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <ShoppingCart className="h-16 w-16 mb-4 opacity-50" />
                    <p className="text-lg">购物车为空</p>
                    <p className="text-sm">请扫描商品条码开始结账</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">商品</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">单价</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">数量</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">小计</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {cartItems.map((item: CartItem) => (
                          <tr key={item.productId} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                              <p className="text-xs text-gray-500 font-mono">{item.barcode}</p>
                              {(item.promotionDiscount > 0 || item.memberDiscount > 0) && (
                                <div className="flex gap-1 mt-1">
                                  {item.promotionDiscount > 0 && (
                                    <Badge variant="warning" size="sm">促销 {formatCurrency(item.promotionDiscount)}</Badge>
                                  )}
                                  {item.memberDiscount > 0 && (
                                    <Badge variant="primary" size="sm">会员 {formatCurrency(item.memberDiscount)}</Badge>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(item.price)}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                  className="p-1 rounded hover:bg-gray-100 text-gray-500"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                  className="p-1 rounded hover:bg-gray-100 text-gray-500"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <p className="text-sm font-semibold text-gray-900">
                                {formatCurrency(item.price * item.quantity - item.promotionDiscount - item.memberDiscount)}
                              </p>
                              {(item.promotionDiscount > 0 || item.memberDiscount > 0) && (
                                <p className="text-xs text-gray-400 line-through">{formatCurrency(item.subtotal)}</p>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => removeFromCart(item.productId)}
                                className="p-1 rounded hover:bg-danger-50 text-gray-400 hover:text-danger-500"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>会员信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    icon={<User className="h-4 w-4" />}
                    placeholder="输入会员手机号"
                    value={memberPhoneInput}
                    onChange={(e) => setMemberPhoneInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleMemberSearch()}
                  />
                  <Button variant="outline" onClick={handleMemberSearch}>
                    查询
                  </Button>
                </div>

                {currentMember ? (
                  <div className="bg-primary-50 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary-100 rounded-full p-2">
                        <User className="h-5 w-5 text-primary-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{currentMember.name}</p>
                          <Badge variant="primary" size="sm">{formatMemberLevel(currentMember.level)}</Badge>
                        </div>
                        <p className="text-sm text-gray-500">{currentMember.phone}</p>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-primary-100 grid grid-cols-2 gap-4 text-center">
                      <div>
                        <p className="text-lg font-bold text-primary-600">{currentMember.points}</p>
                        <p className="text-xs text-gray-500">可用积分</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-primary-600">{getMemberDiscount(currentMember.level) * 10}折</p>
                        <p className="text-xs text-gray-500">会员折扣</p>
                      </div>
                    </div>
                    <button
                      onClick={() => { setMember(null); setMemberPhoneInput(''); }}
                      className="w-full mt-3 text-sm text-gray-500 hover:text-danger-500"
                    >
                      清除会员
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center">
                    <User className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">请输入会员手机号</p>
                    <p className="text-xs text-gray-400 mt-1">享受会员专属折扣和积分</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {activePromotions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">进行中的促销</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {activePromotions.slice(0, 3).map((promo) => (
                    <div key={promo.id} className="flex items-start gap-2 p-2 rounded-lg bg-warning-50">
                      <Gift className="h-4 w-4 text-warning-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{promo.name}</p>
                        <p className="text-xs text-gray-500">{promo.description}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card className="border-2 border-primary-600">
              <CardHeader className="bg-primary-600 text-white rounded-t-xl">
                <CardTitle className="text-white">收款合计</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">商品总额</span>
                  <span className="text-gray-900">{formatCurrency(cartTotals.subtotal)}</span>
                </div>
                {cartTotals.promotionDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">促销优惠</span>
                    <span className="text-danger-600">-{formatCurrency(cartTotals.promotionDiscount)}</span>
                  </div>
                )}
                {cartTotals.memberDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">会员折扣</span>
                    <span className="text-primary-600">-{formatCurrency(cartTotals.memberDiscount)}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-gray-200 flex justify-between items-end">
                  <span className="text-gray-700 font-medium">应付金额</span>
                  <span className="text-3xl font-bold text-primary-600">{formatCurrency(cartTotals.finalTotal)}</span>
                </div>
                <Button
                  size="lg"
                  className="w-full mt-4"
                  icon={<CheckCircle2 className="h-5 w-5" />}
                  onClick={handlePayment}
                  disabled={cartItems.length === 0}
                >
                  确认收款
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>交易记录</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={transactions}
              rowKey="id"
              pageSize={10}
            />
          </CardContent>
        </Card>
      )}

      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="选择支付方式"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowPaymentModal(false)}>
              取消
            </Button>
            <Button onClick={handleConfirmPayment}>
              确认支付 {formatCurrency(cartTotals.finalTotal)}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-2xl font-bold text-center text-primary-600 py-4">
            {formatCurrency(cartTotals.finalTotal)}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { key: 'qrcode', label: '扫码支付', icon: <Smartphone className="h-6 w-6" />, color: 'text-success-500 bg-success-50' },
              { key: 'cash', label: '现金', icon: <Wallet className="h-6 w-6" />, color: 'text-primary-500 bg-primary-50' },
              { key: 'points', label: '积分', icon: <Gift className="h-6 w-6" />, color: 'text-warning-500 bg-warning-50' },
            ].map((method) => (
              <button
                key={method.key}
                onClick={() => setSelectedPaymentMethod(method.key as PaymentMethod)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedPaymentMethod === method.key
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`rounded-full w-12 h-12 mx-auto mb-2 flex items-center justify-center ${method.color}`}>
                  {method.icon}
                </div>
                <p className="text-sm font-medium text-gray-900">{method.label}</p>
              </button>
            ))}
          </div>
          {currentMember && selectedPaymentMethod !== 'points' && (
            <div className="bg-primary-50 rounded-xl p-4 mt-4">
              <p className="text-sm text-primary-700">
                本次消费可获得 <span className="font-bold">{Math.floor(cartTotals.finalTotal * 0.1)}</span> 积分
              </p>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={showSuccessModal}
        onClose={handleNewCart}
        title="支付成功"
        size="md"
        footer={
          <Button onClick={handleNewCart} className="w-full">
            开始新结账
          </Button>
        }
      >
        <div className="text-center py-6">
          <div className="w-20 h-20 bg-success-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-success-500" />
          </div>
          <p className="text-xl font-bold text-gray-900 mb-2">支付成功</p>
          <p className="text-3xl font-bold text-primary-600 mb-4">
            {formatCurrency(lastTransaction?.totalAmount || 0)}
          </p>
          {lastTransaction && (
            <div className="text-sm text-gray-500 space-y-1">
              <p>单号：{lastTransaction.receiptNumber}</p>
              <p>时间：{formatDateTime(lastTransaction.timestamp)}</p>
              <p>支付方式：{lastTransaction.paymentMethod === 'cash' ? '现金' : lastTransaction.paymentMethod === 'qrcode' ? '扫码支付' : '积分支付'}</p>
              {lastTransaction.pointsEarned > 0 && (
                <p className="text-primary-600">获得积分：+{lastTransaction.pointsEarned}</p>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CashierPage;
