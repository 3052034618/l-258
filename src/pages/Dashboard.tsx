import React, { useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { ShoppingCart, Package, Users, AlertTriangle, TrendingUp, Clock, RefreshCw, MapPin } from 'lucide-react';
import { DataCard, Card, CardHeader, CardTitle, CardContent, StatusBadge, StoreFloorplan, Button } from '@/components/ui';
import { useDashboardStore, useAnalyticsStore } from '@/store';
import { useRealtime } from '@/hooks/useRealtime';
import { formatCurrency, formatNumber, formatTime, formatDateTime, getRelativeTime } from '@/utils/format';

const Dashboard: React.FC = () => {
  const {
    realtimeTransactions,
    inventoryOverview,
    inventoryAlerts,
    employees,
    salesTrendData,
    hourlySalesData,
    hotProducts,
    currentStore,
    simulateRealtimeUpdate,
    setCurrentStore,
  } = useDashboardStore();

  const { replenishmentHeatmap, employeeHeatmap, refreshHeatmapData } = useAnalyticsStore();

  const fetchLiveData = useCallback(async () => {
    simulateRealtimeUpdate();
    return useDashboardStore.getState().realtimeTransactions.slice(0, 10);
  }, [simulateRealtimeUpdate]);

  const { data: liveData, lastUpdated, refresh } = useRealtime(
    fetchLiveData,
    3000,
    true
  );

  useEffect(() => {
    const interval = setInterval(refreshHeatmapData, 5000);
    return () => clearInterval(interval);
  }, [refreshHeatmapData]);

  const CHART_COLORS = ['#1E3A5F', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const storeOptions = [
    { value: 'store-001', label: '朝阳路旗舰店' },
    { value: 'store-002', label: '西直门分店' },
    { value: 'store-003', label: '中关村分店' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">实时数据看板</h1>
          <p className="text-sm text-gray-500 mt-1">
            最后更新: {lastUpdated ? formatDateTime(lastUpdated) : '--'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={currentStore}
            onChange={(e) => setCurrentStore(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          >
            {storeOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <Button variant="outline" icon={<RefreshCw className="h-4 w-4" />} onClick={refresh}>
            刷新
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DataCard
          title="今日销售额"
          value={formatCurrency(inventoryOverview?.totalValue ? inventoryOverview.totalValue * 0.1 : 156780)}
          prefix="¥"
          change={8.5}
          trendLabel="较昨日"
          icon={<ShoppingCart className="h-6 w-6" />}
        />
        <DataCard
          title="库存总量"
          value={formatNumber(inventoryOverview?.totalQuantity || 28560)}
          change={-2.3}
          trendLabel="较昨日"
          icon={<Package className="h-6 w-6" />}
        />
        <DataCard
          title="在岗员工"
          value={`${employees.filter(e => e.status === 'on-duty').length}/${employees.length}`}
          icon={<Users className="h-6 w-6" />}
          description="早班 8 人 | 中班 12 人 | 晚班 6 人"
        />
        <DataCard
          title="库存预警"
          value={inventoryAlerts.filter(a => a.level === 'red').length}
          suffix="项"
          icon={<AlertTriangle className="h-6 w-6" />}
          className={inventoryAlerts.filter(a => a.level === 'red').length > 0 ? 'border-l-4 border-l-danger-500' : ''}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>销售趋势</CardTitle>
                <p className="text-sm text-gray-500 mt-1">最近7天销售额走势</p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4 text-success-500" />
                <span className="text-success-600 font-medium">+12.5% 周同比</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesTrendData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1E3A5F" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1E3A5F" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" tickFormatter={(v) => `¥${(v / 10000).toFixed(0)}万`} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => formatCurrency(value)}
                    labelStyle={{ fontWeight: 600, color: '#374151' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#1E3A5F"
                    strokeWidth={2}
                    fill="url(#colorSales)"
                    name="销售额"
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    stroke="#10B981"
                    strokeWidth={2}
                    fill="transparent"
                    name="利润"
                    strokeDasharray="5 5"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>品类销售占比</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: '生鲜', value: 28 },
                      { name: '食品', value: 25 },
                      { name: '日用品', value: 18 },
                      { name: '饮料', value: 15 },
                      { name: '洗护', value: 14 },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {[...Array(5)].map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `${value}%`}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {['生鲜', '食品', '日用品', '饮料', '洗护'].map((name, i) => (
                <div key={name} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS[i] }} />
                  <span className="text-xs text-gray-600">{name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>实时交易流水</CardTitle>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success-500"></span>
                </span>
                <span className="text-xs text-success-600 font-medium">实时同步中</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">时间</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">单号</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">商品</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">金额</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">支付方式</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {liveData?.slice(0, 8).map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600">{formatTime(tx.timestamp)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-gray-600">{tx.receiptNumber}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {tx.items.slice(0, 2).map((item) => item.productName).join('、')}
                        {tx.items.length > 2 && `等${tx.items.length}件`}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-primary-600">
                        {formatCurrency(tx.totalAmount)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {tx.paymentMethod === 'cash' ? '现金' : tx.paymentMethod === 'qrcode' ? '扫码' : '积分'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>库存预警</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {inventoryAlerts.slice(0, 4).map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    alert.level === 'red' ? 'bg-danger-50 border border-danger-100' : 'bg-warning-50 border border-warning-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <AlertTriangle
                      className={`h-5 w-5 ${alert.level === 'red' ? 'text-danger-500' : 'text-warning-500'}`}
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{alert.productName}</p>
                      <p className="text-xs text-gray-500">
                        当前: {alert.currentQuantity} | 安全: {alert.safetyStock}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium ${alert.level === 'red' ? 'text-danger-600' : 'text-warning-600'}`}>
                    {alert.level === 'red' ? '紧急' : '预警'}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>热销商品 Top 5</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {hotProducts.slice(0, 5).map((product, index) => (
                <div key={product.productId} className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      index === 0
                        ? 'bg-amber-100 text-amber-700'
                        : index === 1
                        ? 'bg-gray-100 text-gray-700'
                        : index === 2
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-gray-50 text-gray-500'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{product.productName}</p>
                    <p className="text-xs text-gray-500">销量: {formatNumber(product.quantity)}</p>
                  </div>
                  <p className="text-sm font-semibold text-primary-600">{formatCurrency(product.sales)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>补货热力图</CardTitle>
            <p className="text-sm text-gray-500 mt-1">各货架补货紧急程度分布</p>
          </CardHeader>
          <CardContent>
            <StoreFloorplan
              mode="replenishment"
              replenishmentData={replenishmentHeatmap.map((r) => ({
                areaId: r.areaId,
                areaName: r.areaName,
                urgencyLevel: r.urgencyLevel,
              }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>员工忙闲分布</CardTitle>
            <p className="text-sm text-gray-500 mt-1">各区域员工工作负荷</p>
          </CardHeader>
          <CardContent>
            <StoreFloorplan
              mode="employee"
              employeeData={employeeHeatmap.map((e) => ({
                areaId: e.areaId,
                areaName: e.areaName,
                busyLevel: e.busyLevel,
              }))}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
