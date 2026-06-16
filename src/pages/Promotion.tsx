import React, { useState } from 'react';
import { Plus, Search, Filter, Eye, Edit, Trash2, Calendar, Tag, Percent, Gift, AlertTriangle, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, DataTable, Modal, Input, Badge, Tabs } from '@/components/ui';
import { usePromotionStore } from '@/store';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatDate, formatPercentage, getStatusColor } from '@/utils/format';
import type { Column } from '@/components/ui/DataTable';
import type { Promotion } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PromotionPage: React.FC = () => {
  const { promotions, validatePromotion, getActivePromotions, getPromotionsByStatus } = usePromotionStore();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredPromotions = promotions.filter((promo) => {
    const matchesTab = activeTab === 'all' || promo.status === activeTab;
    const matchesSearch =
      promo.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      promo.description.toLowerCase().includes(searchKeyword.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const activePromos = getActivePromotions();

  const columns: Column<Promotion>[] = [
    {
      key: 'name',
      header: '活动名称',
      sortable: true,
      accessor: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.name}</p>
          <p className="text-xs text-gray-500 truncate max-w-xs">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: '促销类型',
      sortable: true,
      accessor: (row) => {
        const typeConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
          full_reduction: { label: '满减', icon: <Gift className="h-4 w-4" />, color: 'bg-primary-100 text-primary-700' },
          discount: { label: '折扣', icon: <Percent className="h-4 w-4" />, color: 'bg-success-100 text-success-700' },
          bundle: { label: '捆绑', icon: <Tag className="h-4 w-4" />, color: 'bg-warning-100 text-warning-700' },
        };
        const config = typeConfig[row.type] || typeConfig.full_reduction;
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.icon}
            {config.label}
          </span>
        );
      },
    },
    {
      key: 'validPeriod',
      header: '有效期',
      sortable: true,
      accessor: (row) => (
        <div>
          <p className="text-sm text-gray-700">{formatDate(row.startDate)}</p>
          <p className="text-xs text-gray-500">至 {formatDate(row.endDate)}</p>
        </div>
      ),
    },
    {
      key: 'minDiscount',
      header: '折扣率',
      sortable: true,
      accessor: (row) => (
        <span className="text-sm font-medium text-gray-900">
          {row.type === 'discount' ? formatPercentage(row.rule.discountRate || 0) : '-'}
        </span>
      ),
    },
    {
      key: 'status',
      header: '状态',
      sortable: true,
      accessor: (row) => {
        const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
          draft: { label: '草稿', color: 'bg-gray-100 text-gray-700', icon: <Edit className="h-3 w-3" /> },
          active: { label: '进行中', color: 'bg-success-100 text-success-700', icon: <CheckCircle2 className="h-3 w-3" /> },
          upcoming: { label: '即将开始', color: 'bg-primary-100 text-primary-700', icon: <Clock className="h-3 w-3" /> },
          ended: { label: '已结束', color: 'bg-gray-100 text-gray-500', icon: <XCircle className="h-3 w-3" /> },
        };
        const config = statusConfig[row.status] || statusConfig.draft;
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.icon}
            {config.label}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: '操作',
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            icon={<Eye className="h-4 w-4" />}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPromotion(row);
              setShowDetailModal(true);
            }}
          >
            详情
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<Edit className="h-4 w-4" />}
            onClick={(e) => e.stopPropagation()}
          >
            编辑
          </Button>
        </div>
      ),
    },
  ];

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'active', label: '进行中' },
    { key: 'upcoming', label: '即将开始' },
    { key: 'draft', label: '草稿' },
    { key: 'ended', label: '已结束' },
  ];

  const effectData = [
    { name: '满减活动A', orders: 234, discount: 12500 },
    { name: '折扣活动B', orders: 189, discount: 8900 },
    { name: '捆绑活动C', orders: 156, discount: 6700 },
    { name: '会员专享', orders: 312, discount: 15600 },
    { name: '新品促销', orders: 98, discount: 4200 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">促销活动管理</h1>
          <p className="text-sm text-gray-500 mt-1">满减、折扣、捆绑销售活动配置与效果分析</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setShowCreateModal(true)}>
          新建促销
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary-600 to-primary-700 text-white">
          <CardContent>
            <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100 text-sm">进行中活动</p>
              <p className="text-3xl font-bold mt-2">{activePromos.length}</p>
            </div>
            <div className="bg-white/20 rounded-xl p-3">
              <Tag className="h-6 w-6" />
            </div>
          </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">本月优惠金额</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">¥47,900</p>
            </div>
            <div className="bg-success-50 rounded-xl p-3 text-success-600">
              <Percent className="h-6 w-6" />
            </div>
          </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">带动订单量</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">1,289</p>
            </div>
            <div className="bg-warning-50 rounded-xl p-3 text-warning-600">
              <Gift className="h-6 w-6" />
            </div>
          </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">即将开始</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{getPromotionsByStatus('upcoming').length}</p>
            </div>
            <div className="bg-primary-50 rounded-xl p-3 text-primary-600">
              <Calendar className="h-6 w-6" />
            </div>
          </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" />
            <div className="flex items-center gap-3">
              <Input
                icon={<Search className="h-4 w-4" />}
                placeholder="搜索活动名称"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-64"
              />
              <Button variant="outline" icon={<Filter className="h-4 w-4" />}>
                筛选
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={filteredPromotions}
            rowKey="id"
            pageSize={6}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>促销效果分析</CardTitle>
          <p className="text-sm text-gray-500 mt-1">各促销活动订单量与优惠金额</p>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={effectData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} stroke="#9CA3AF" width={80} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number, name: string) => [
                    name === 'orders' ? `${value} 单` : formatCurrency(value),
                    name === 'orders' ? '订单量' : '优惠金额',
                  ]}
                />
                <Bar dataKey="orders" name="订单量" fill="#1E3A5F" radius={[0, 4, 4, 0]} />
                <Bar dataKey="discount" name="优惠金额" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>

      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="促销活动详情"
        size="lg"
      >
        {selectedPromotion && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">活动名称</p>
                <p className="font-semibold text-gray-900">{selectedPromotion.name}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">促销类型</p>
                <p className="font-semibold text-gray-900">
                  {selectedPromotion.type === 'full_reduction' ? '满减' : selectedPromotion.type === 'discount' ? '折扣' : '捆绑销售'}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">开始时间</p>
                <p className="font-semibold text-gray-900">{formatDate(selectedPromotion.startDate)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">结束时间</p>
                <p className="font-semibold text-gray-900">{formatDate(selectedPromotion.endDate)}</p>
              </div>
            </div>

            <div className="bg-primary-50 rounded-xl p-4">
              <p className="text-sm text-primary-700 font-medium mb-2">活动规则</p>
              <p className="text-sm text-gray-700">{selectedPromotion.description}</p>
              <div className="mt-3 pt-3 border-t border-primary-100">
                {selectedPromotion.type === 'full_reduction' && (
                  <p className="text-sm text-gray-600">
                    满 {selectedPromotion.rule.threshold} 减 {selectedPromotion.rule.reduction}，最高可叠加 {selectedPromotion.rule.maxStack || 1} 次
                  </p>
                )}
                {selectedPromotion.type === 'discount' && (
                  <p className="text-sm text-gray-600">
                    折扣率：{formatPercentage(selectedPromotion.rule.discountRate || 0)}，最低折扣率：{formatPercentage(selectedPromotion.minDiscountRate)}
                  </p>
                )}
                {selectedPromotion.type === 'bundle' && (
                  <p className="text-sm text-gray-600">
                    捆绑价：{formatCurrency(selectedPromotion.rule.bundlePrice || 0)}，包含 {selectedPromotion.rule.productIds?.length || 0} 件商品
                  </p>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-900 mb-3">适用商品</p>
              <div className="flex flex-wrap gap-2">
                {selectedPromotion.productNames?.map((name, i) => (
                  <Badge key={i} variant="primary">{name}</Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-primary-600">1,234</p>
                <p className="text-sm text-gray-500 mt-1">使用订单</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-success-600">{formatCurrency(45600)}</p>
                <p className="text-sm text-gray-500 mt-1">优惠金额</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-warning-600">{formatCurrency(156700)}</p>
                <p className="text-sm text-gray-500 mt-1">带动销售</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="新建促销活动"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>
              取消
            </Button>
            <Button onClick={() => { success('促销活动已创建'); setShowCreateModal(false); }}>
              创建
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活动名称</label>
            <Input placeholder="请输入活动名称" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活动描述</label>
            <textarea
              placeholder="请输入活动描述"
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">促销类型</label>
              <select className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                <option value="full_reduction">满减</option>
                <option value="discount">折扣</option>
                <option value="bundle">捆绑销售</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">最低折扣率</label>
              <Input placeholder="0.7" type="number" step="0.01" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">开始时间</label>
              <Input type="date" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">结束时间</label>
              <Input type="date" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">适用商品</label>
            <div className="flex flex-wrap gap-2">
              {['生鲜', '食品', '日用品', '饮料', '洗护'].map((cat) => (
                <label key={cat} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm text-gray-700">{cat}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PromotionPage;
