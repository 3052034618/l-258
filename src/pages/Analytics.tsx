import React, { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Download, TrendingUp, Package, DollarSign, Percent, Calendar,
  Map, BarChart3, FileText, Users, Store
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, DataTable, Modal, Input, Badge, Tabs, Select, StoreFloorplan } from '@/components/ui';
import { useAnalyticsStore, useDashboardStore } from '@/store';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatNumber, formatPercentage, formatDate } from '@/utils/format';
import type { Column } from '@/components/ui/DataTable';

const CHART_COLORS = ['#1E3A5F', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899'];

const AnalyticsPage: React.FC = () => {
  const {
    salesStatistics,
    inventoryTurnover,
    reportData,
    replenishmentHeatmap,
    employeeHeatmap,
    selectedStoreId,
    selectedPeriod,
    setSelectedStore,
    setSelectedPeriod,
    generateReport,
    exportReport,
  } = useAnalyticsStore();

  const { currentStore } = useDashboardStore();
  const { success } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'heatmap' | 'report'>('overview');
  const [heatmapMode, setHeatmapMode] = useState<'replenishment' | 'employee'>('replenishment');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportMonth, setExportMonth] = useState('2026-05');

  const storeOptions = [
    { value: 'store-001', label: '朝阳路旗舰店' },
    { value: 'store-002', label: '西直门分店' },
    { value: 'store-003', label: '中关村分店' },
  ];

  const periodOptions = [
    { value: 'day', label: '今日' },
    { value: 'week', label: '本周' },
    { value: 'month', label: '本月' },
    { value: 'year', label: '本年' },
  ];

  const currentStats = salesStatistics.find((s) => s.storeId === selectedStoreId);

  const handleExportPdf = async () => {
    await exportReport(selectedStoreId, exportMonth);
    success('月度报告已导出');
    setShowExportModal(false);
  };

  const salesTrendData = reportData?.salesTrend.slice(-14) || [];
  const categoryData = currentStats?.categoryBreakdown.map((c) => ({
    name: c.categoryName,
    sales: c.sales,
    profit: c.profit,
    margin: c.profit / c.sales,
  })) || [];

  const turnoverColumns: Column<any>[] = [
    {
      key: 'categoryName',
      header: '品类',
      sortable: true,
      accessor: (row) => <span className="text-sm font-medium">{row.categoryName}</span>,
    },
    {
      key: 'turnoverDays',
      header: '周转天数',
      sortable: true,
      accessor: (row) => (
        <span className={`text-sm font-semibold ${
          row.turnoverDays > 60 ? 'text-danger-600' : row.turnoverDays > 30 ? 'text-warning-600' : 'text-success-600'
        }`}>
          {row.turnoverDays.toFixed(1)} 天
        </span>
      ),
    },
    {
      key: 'turnoverRate',
      header: '周转率',
      sortable: true,
      accessor: (row) => <span className="text-sm">{formatPercentage(row.turnoverRate)}</span>,
    },
    {
      key: 'avgStock',
      header: '平均库存',
      sortable: true,
      accessor: (row) => <span className="text-sm">{formatNumber(row.avgStock)}</span>,
    },
    {
      key: 'salesVolume',
      header: '销售量',
      sortable: true,
      accessor: (row) => <span className="text-sm">{formatNumber(row.salesVolume)}</span>,
    },
    {
      key: 'trend',
      header: '趋势',
      accessor: (row) => {
        const Icon = row.trend === 'up' ? TrendingUp : row.trend === 'down' ? TrendingUp : TrendingUp;
        const color = row.trend === 'up' ? 'text-success-500' : row.trend === 'down' ? 'text-danger-500' : 'text-gray-400';
        return (
          <span className={`inline-flex items-center gap-1 text-sm ${color}`}>
            <Icon className={`h-4 w-4 ${row.trend === 'down' ? 'rotate-180' : ''}`} />
            {row.changePercentage ? `${row.changePercentage > 0 ? '+' : ''}${row.changePercentage.toFixed(1)}%` : '-'}
          </span>
        );
      },
    },
  ];

  const topProducts = reportData?.topProducts.slice(0, 10) || [];
  const employeePerformance = reportData?.employeePerformance.slice(0, 5) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">统计分析</h1>
          <p className="text-sm text-gray-500 mt-1">多维度经营数据分析与报表导出</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={selectedStoreId}
            onChange={setSelectedStore}
            options={storeOptions}
            className="w-44"
          />
          <Select
            value={selectedPeriod}
            onChange={(v) => setSelectedPeriod(v as any)}
            options={periodOptions}
            className="w-32"
          />
          <Button icon={<Download className="h-4 w-4" />} onClick={() => setShowExportModal(true)}>
            导出报告
          </Button>
        </div>
      </div>

      {currentStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-primary-600 to-primary-700 text-white">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-100 text-sm">销售总额</p>
                  <p className="text-3xl font-bold mt-2">{formatCurrency(currentStats.totalSales)}</p>
                </div>
                <div className="bg-white/20 rounded-xl p-3">
                  <DollarSign className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/20 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm">+{currentStats.growthRate}% 同比增长</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">毛利额</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(currentStats.totalProfit)}</p>
                </div>
                <div className="bg-success-50 rounded-xl p-3 text-success-600">
                  <Percent className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100">
                <span className="text-sm text-gray-500">毛利率 </span>
                <span className="text-sm font-semibold text-success-600">
                  {formatPercentage(currentStats.profitMargin)}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">订单数</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{formatNumber(currentStats.totalOrders)}</p>
                </div>
                <div className="bg-warning-50 rounded-xl p-3 text-warning-600">
                  <Package className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100">
                <span className="text-sm text-gray-500">客单价 </span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatCurrency(currentStats.totalSales / currentStats.totalOrders)}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">库存周转</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">28.5 天</p>
                </div>
                <div className="bg-primary-50 rounded-xl p-3 text-primary-600">
                  <Calendar className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100">
                <span className="text-sm text-gray-500">周转次数 </span>
                <span className="text-sm font-semibold text-gray-900">12.6 次/年</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs
        tabs={[
          { key: 'overview', label: '经营概览', icon: <BarChart3 className="h-4 w-4" /> },
          { key: 'inventory', label: '库存周转', icon: <Package className="h-4 w-4" /> },
          { key: 'heatmap', label: '热力图', icon: <Map className="h-4 w-4" /> },
          { key: 'report', label: '经营报告', icon: <FileText className="h-4 w-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(k) => setActiveTab(k as any)}
        variant="pills"
      />

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>销售趋势</CardTitle>
                <p className="text-sm text-gray-500 mt-1">近14天销售额与利润走势</p>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesTrendData}>
                      <defs>
                        <linearGradient id="colorSales2" x1="0" y1="0" x2="0" y2="1">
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
                      />
                      <Area type="monotone" dataKey="sales" stroke="#1E3A5F" strokeWidth={2} fill="url(#colorSales2)" name="销售额" />
                      <Line type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={2} dot={false} name="利润" />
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
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="sales"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {categoryData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>品类销售对比</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9CA3AF" tickFormatter={(v) => `¥${(v / 10000).toFixed(1)}万`} />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} stroke="#9CA3AF" width={70} />
                      <Tooltip
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === 'sales' ? '销售额' : '利润',
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="sales" name="销售额" fill="#1E3A5F" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="profit" name="利润" fill="#10B981" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>员工业绩排名</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {employeePerformance.map((emp, index) => (
                  <div key={emp.employeeId} className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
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
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">{emp.employeeName}</p>
                        <p className="text-sm font-semibold text-primary-600">{formatCurrency(emp.sales)}</p>
                      </div>
                      <div className="mt-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500"
                          style={{ width: `${(emp.sales / (employeePerformance[0]?.sales || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <Card>
          <CardHeader>
            <CardTitle>库存周转分析</CardTitle>
            <p className="text-sm text-gray-500 mt-1">各品类库存周转天数与周转率</p>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={turnoverColumns}
              data={inventoryTurnover}
              rowKey="productId"
              pagination={false}
            />
          </CardContent>
        </Card>
      )}

      {activeTab === 'heatmap' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Tabs
              tabs={[
                { key: 'replenishment', label: '补货热力图', icon: <Package className="h-4 w-4" /> },
                { key: 'employee', label: '员工忙闲分布', icon: <Users className="h-4 w-4" /> },
              ]}
              activeTab={heatmapMode}
              onChange={(k) => setHeatmapMode(k as any)}
              variant="pills"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{heatmapMode === 'replenishment' ? '补货热力图' : '员工忙闲分布'}</CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  {heatmapMode === 'replenishment' ? '各货架补货紧急程度分布' : '各区域员工工作负荷分布'}
                </p>
              </CardHeader>
              <CardContent>
                <StoreFloorplan
                  mode={heatmapMode}
                  replenishmentData={replenishmentHeatmap.map((r) => ({
                    areaId: r.areaId,
                    areaName: r.areaName,
                    urgencyLevel: r.urgencyLevel,
                  }))}
                  employeeData={employeeHeatmap.map((e) => ({
                    areaId: e.areaId,
                    areaName: e.areaName,
                    busyLevel: e.busyLevel,
                  }))}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>区域详情</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(heatmapMode === 'replenishment' ? replenishmentHeatmap : employeeHeatmap).map((item) => (
                  <div key={item.areaId} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-4 w-4 rounded"
                        style={{
                          backgroundColor: heatmapMode === 'replenishment'
                            ? (item as any).urgencyLevel > 0.7 ? '#EF4444' : (item as any).urgencyLevel > 0.4 ? '#F59E0B' : (item as any).urgencyLevel > 0.2 ? '#10B981' : '#D1D5DB'
                            : (item as any).busyLevel > 0.7 ? '#7C3AED' : (item as any).busyLevel > 0.4 ? '#3B82F6' : (item as any).busyLevel > 0.2 ? '#06B6D4' : '#D1D5DB',
                        }}
                      />
                      <span className="text-sm font-medium text-gray-900">{item.areaName}</span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {heatmapMode === 'replenishment'
                        ? `${(item as any).replenishmentCount} 次补货 / ${Math.round((item as any).urgencyLevel * 100)}%`
                        : `${(item as any).employeeCount} 人 / ${Math.round((item as any).busyLevel * 100)}%`}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'report' && reportData && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>月度经营报告</CardTitle>
              <p className="text-sm text-gray-500 mt-1">
                {reportData.storeName} | {reportData.reportMonth}
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-8" id="report-content">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-sm text-gray-500">销售总额</p>
                    <p className="text-2xl font-bold text-primary-600 mt-1">{formatCurrency(reportData.summary.totalSales)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-sm text-gray-500">毛利额</p>
                    <p className="text-2xl font-bold text-success-600 mt-1">{formatCurrency(reportData.summary.totalProfit)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-sm text-gray-500">毛利率</p>
                    <p className="text-2xl font-bold text-warning-600 mt-1">{formatPercentage(reportData.summary.profitMargin)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-sm text-gray-500">订单数</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(reportData.summary.totalOrders)}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">销售趋势</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={reportData.salesTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                        <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" tickFormatter={(v) => `¥${(v / 10000).toFixed(0)}万`} />
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Line type="monotone" dataKey="sales" stroke="#1E3A5F" strokeWidth={2} dot={false} name="销售额" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">品类表现</h3>
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">品类</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">销售额</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">利润</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">毛利率</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">占比</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {reportData.categoryPerformance.map((cat) => (
                          <tr key={cat.categoryName} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{cat.categoryName}</td>
                            <td className="px-4 py-3 text-sm text-right text-gray-700">{formatCurrency(cat.sales)}</td>
                            <td className="px-4 py-3 text-sm text-right text-gray-700">{formatCurrency(cat.profit)}</td>
                            <td className="px-4 py-3 text-sm text-right text-success-600">{formatPercentage(cat.profit / cat.sales)}</td>
                            <td className="px-4 py-3 text-sm text-right text-gray-600">{formatPercentage(cat.sales / reportData.summary.totalSales)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">员工业绩 TOP 5</h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {reportData.employeePerformance.slice(0, 5).map((emp, i) => (
                      <div key={emp.employeeId} className="bg-gray-50 rounded-xl p-4 text-center">
                        <span
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold mb-2 ${
                            i === 0
                              ? 'bg-amber-100 text-amber-700'
                              : i === 1
                              ? 'bg-gray-100 text-gray-700'
                              : i === 2
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-gray-50 text-gray-500'
                          }`}
                        >
                          {i + 1}
                        </span>
                        <p className="text-sm font-medium text-gray-900">{emp.employeeName}</p>
                        <p className="text-lg font-bold text-primary-600 mt-1">{formatCurrency(emp.sales)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button icon={<Download className="h-4 w-4" />} onClick={handleExportPdf}>
                  导出 PDF 报告
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="导出月度报告"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowExportModal(false)}>
              取消
            </Button>
            <Button onClick={handleExportPdf}>
              确认导出
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">门店</label>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {storeOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">月份</label>
            <Input
              type="month"
              value={exportMonth}
              onChange={(e) => setExportMonth(e.target.value)}
            />
          </div>
          <p className="text-sm text-gray-500">
            将导出所选门店指定月份的完整经营报告，包含销售趋势、品类分析、库存指标和员工业绩等内容。
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default AnalyticsPage;
