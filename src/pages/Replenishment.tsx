import React, { useState } from 'react';
import { Plus, Search, Filter, Eye, Check, X, Truck, Package, Calendar, User, FileText, Clock, ChevronRight, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, DataTable, Modal, Input, Badge, StatusBadge, Tabs } from '@/components/ui';
import { useReplenishmentStore } from '@/store';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatDate, formatNumber, getStatusColor } from '@/utils/format';
import type { Column } from '@/components/ui/DataTable';
import type { ReplenishmentPlan } from '@/types';

const ReplenishmentPage: React.FC = () => {
  const { plans, currentPlan, approvalHistory, getPlansByStatus, approvePlan, rejectPlan, confirmWarehouse, requestAdjust, updateItemQuantity, markAsDelivered } = useReplenishmentStore();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<ReplenishmentPlan | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [approvalOpinion, setApprovalOpinion] = useState('');
  const [adjustOpinion, setAdjustOpinion] = useState('');
  const [isApproveType, setIsApproveType] = useState<'approve' | 'reject'>('approve');

  const filteredPlans = plans.filter((plan) => {
    const matchesTab = activeTab === 'all' || plan.status === activeTab;
    const matchesSearch =
      plan.planNumber.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      plan.storeName.includes(searchKeyword);
    return matchesTab && matchesSearch;
  });

  const columns: Column<ReplenishmentPlan>[] = [
    {
      key: 'planNumber',
      header: '计划单号',
      sortable: true,
      accessor: (row) => (
        <span className="font-mono text-sm font-medium text-primary-600">{row.planNumber}</span>
      ),
    },
    {
      key: 'storeName',
      header: '门店',
      sortable: true,
      accessor: (row) => <span className="text-sm">{row.storeName}</span>,
    },
    {
      key: 'totalAmount',
      header: '补货金额',
      sortable: true,
      accessor: (row) => (
        <span className="text-sm font-semibold text-gray-900">{formatCurrency(row.totalAmount)}</span>
      ),
    },
    {
      key: 'itemCount',
      header: '商品种类',
      sortable: true,
      accessor: (row) => <span className="text-sm">{row.items.length} 种</span>,
    },
    {
      key: 'createdAt',
      header: '创建时间',
      sortable: true,
      accessor: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'status',
      header: '状态',
      sortable: true,
      accessor: (row) => <StatusBadge status={row.status} />,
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
              handleViewDetail(row);
            }}
          >
            详情
          </Button>
        </div>
      ),
    },
  ];

  const handleViewDetail = (plan: ReplenishmentPlan) => {
    setSelectedPlan(plan);
    setShowDetailModal(true);
  };

  const handleApprove = () => {
    if (!selectedPlan) return;
    setIsApproveType('approve');
    setApprovalOpinion('');
    setShowApproveModal(true);
  };

  const handleReject = () => {
    if (!selectedPlan) return;
    setIsApproveType('reject');
    setApprovalOpinion('');
    setShowApproveModal(true);
  };

  const handleSubmitApproval = () => {
    if (!selectedPlan) return;
    try {
      if (isApproveType === 'approve') {
        approvePlan(selectedPlan.id, approvalOpinion, 'emp-001', '王经理');
        success('补货计划已批准');
      } else {
        rejectPlan(selectedPlan.id, approvalOpinion, 'emp-001', '王经理');
        success('补货计划已驳回');
      }
      setShowApproveModal(false);
      setShowDetailModal(false);
    } catch (e) {
      toastError('操作失败，请重试');
    }
  };

  const handleWarehouseConfirm = () => {
    if (!selectedPlan) return;
    try {
      confirmWarehouse(selectedPlan.id, 'emp-003', '张库管', '');
      success('已确认收货');
      setShowDetailModal(false);
    } catch (e) {
      toastError('操作失败，请重试');
    }
  };

  const handleRequestAdjust = () => {
    if (!selectedPlan) return;
    setAdjustOpinion('');
    setShowAdjustModal(true);
  };

  const handleSubmitAdjust = () => {
    if (!selectedPlan) return;
    try {
      requestAdjust(selectedPlan.id, 'emp-003', '张库管', adjustOpinion);
      success('已提交调整申请');
      setShowAdjustModal(false);
      setShowDetailModal(false);
    } catch (e) {
      toastError('操作失败，请重试');
    }
  };

  const handleMarkDelivered = () => {
    if (!selectedPlan) return;
    try {
      markAsDelivered(selectedPlan.id);
      success('已标记为已送达');
      setShowDetailModal(false);
    } catch (e) {
      toastError('操作失败，请重试');
    }
  };

  const renderActionButtons = () => {
    if (!selectedPlan) return null;

    switch (selectedPlan.status) {
      case 'pending_approval':
        return (
          <>
            <Button variant="success" icon={<Check className="h-4 w-4" />} onClick={handleApprove}>
              批准
            </Button>
            <Button variant="danger" icon={<X className="h-4 w-4" />} onClick={handleReject}>
              驳回
            </Button>
          </>
        );
      case 'approved':
        return (
          <Button variant="primary" icon={<Truck className="h-4 w-4" />} onClick={handleMarkDelivered}>
            标记配送
          </Button>
        );
      case 'warehouse_confirm':
        return (
          <>
            <Button variant="success" icon={<Package className="h-4 w-4" />} onClick={handleWarehouseConfirm}>
              确认收货
            </Button>
            <Button variant="warning" icon={<AlertTriangle className="h-4 w-4" />} onClick={handleRequestAdjust}>
              申请调整
            </Button>
          </>
        );
      case 'in_transit':
        return (
          <Button variant="primary" icon={<Check className="h-4 w-4" />} onClick={handleMarkDelivered}>
            标记送达
          </Button>
        );
      default:
        return null;
    }
  };

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'pending_approval', label: '待审批' },
    { key: 'approved', label: '已批准' },
    { key: 'warehouse_confirm', label: '待库房确认' },
    { key: 'adjust_requested', label: '调整申请' },
    { key: 'in_transit', label: '配送中' },
    { key: 'delivered', label: '已送达' },
    { key: 'rejected', label: '已驳回' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">补货计划管理</h1>
          <p className="text-sm text-gray-500 mt-1">智能补货计划生成与审批流程管理</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />}>
          生成计划
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" />
            </div>
            <div className="flex items-center gap-3">
              <Input
                icon={<Search className="h-4 w-4" />}
                placeholder="搜索单号或门店"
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
            data={filteredPlans}
            rowKey="id"
            onRowClick={handleViewDetail}
            pageSize={10}
          />
        </CardContent>
      </Card>

      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="补货计划详情"
        size="xl"
        footer={renderActionButtons()}
      >
        {selectedPlan && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <FileText className="h-4 w-4" />
                  <span>计划单号</span>
                </div>
                <p className="font-mono font-semibold text-gray-900">{selectedPlan.planNumber}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <User className="h-4 w-4" />
                  <span>门店</span>
                </div>
                <p className="font-semibold text-gray-900">{selectedPlan.storeName}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <Calendar className="h-4 w-4" />
                  <span>创建时间</span>
                </div>
                <p className="font-semibold text-gray-900">{formatDate(selectedPlan.createdAt)}</p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">补货明细</h3>
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">商品名称</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">分类</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">当前库存</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">安全库存</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">建议补货</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">单价</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">小计</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedPlan.items.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.categoryName}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatNumber(item.currentStock)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatNumber(item.safetyStock)}</td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={item.suggestedQuantity}
                            onChange={(e) => updateItemQuantity(selectedPlan.id, item.id, parseInt(e.target.value) || 0)}
                            className="w-20 rounded-lg border border-gray-300 px-2 py-1 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                            disabled={selectedPlan.status !== 'adjust_requested'}
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-primary-600">
                          {formatCurrency(item.suggestedQuantity * item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end mt-4 p-4 bg-primary-50 rounded-xl">
                <div className="text-right">
                  <p className="text-sm text-gray-500">合计金额</p>
                  <p className="text-2xl font-bold text-primary-600">{formatCurrency(selectedPlan.totalAmount)}</p>
                </div>
              </div>
            </div>

            {approvalHistory.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">审批历史</h3>
                <div className="space-y-3">
                  {approvalHistory.filter((h) => h.planId === selectedPlan.id).map((record) => (
                    <div key={record.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="mt-1">
                        {record.action === 'approve' ? (
                          <Check className="h-5 w-5 text-success-500" />
                        ) : record.action === 'reject' ? (
                          <X className="h-5 w-5 text-danger-500" />
                        ) : (
                          <Clock className="h-5 w-5 text-warning-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900">{record.operatorName}</p>
                          <p className="text-xs text-gray-500">{formatDate(record.timestamp)}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {record.action === 'approve' ? '已批准' : record.action === 'reject' ? '已驳回' : '申请调整'}
                        </p>
                        {record.opinion && (
                          <p className="text-sm text-gray-600 mt-2 p-2 bg-white rounded-lg border border-gray-200">
                            {record.opinion}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title={isApproveType === 'approve' ? '批准补货计划' : '驳回补货计划'}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowApproveModal(false)}>
              取消
            </Button>
            <Button variant={isApproveType === 'approve' ? 'success' : 'danger'} onClick={handleSubmitApproval}>
              确认{isApproveType === 'approve' ? '批准' : '驳回'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {isApproveType === 'approve' ? '批准后，补货计划将推送至库房。' : '驳回后，补货计划将被退回，需重新提交。'}
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">审批意见</label>
            <textarea
              value={approvalOpinion}
              onChange={(e) => setApprovalOpinion(e.target.value)}
              placeholder="请输入审批意见（选填）"
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showAdjustModal}
        onClose={() => setShowAdjustModal(false)}
        title="申请调整"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAdjustModal(false)}>
              取消
            </Button>
            <Button variant="warning" onClick={handleSubmitAdjust}>
              提交申请
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            提交调整申请后，补货计划将返回采购主管重新审批。
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">调整说明</label>
            <textarea
              value={adjustOpinion}
              onChange={(e) => setAdjustOpinion(e.target.value)}
              placeholder="请详细说明调整原因"
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ReplenishmentPage;
