import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, Users, Calendar, Clock, UserCheck, UserX, AlertCircle, Check, X } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, DataTable, Modal, Input, Badge, Tabs } from '@/components/ui';
import { useSchedulingStore } from '@/store';
import { useToast } from '@/hooks/useToast';
import { formatDate, formatShift, formatShiftShort, getStatusColor } from '@/utils/format';
import type { Column } from '@/components/ui/DataTable';
import type { Schedule, SwapRequest } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SchedulingPage: React.FC = () => {
  const {
    schedules,
    employees,
    swapRequests,
    passengerForecast,
    currentWeekStart,
    setCurrentWeek,
    getWeekSchedules,
    createSwapRequest,
    processSwapRequest,
    generateSchedule,
  } = useSchedulingStore();

  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState<'calendar' | 'requests'>('calendar');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [swapTargetEmployee, setSwapTargetEmployee] = useState('');
  const [swapReason, setSwapReason] = useState('');

  const weekStart = new Date(currentWeekStart);
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const weekSchedules = getWeekSchedules('store-001');
  const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  const getSchedulesForDateAndShift = (date: string, shift: string) => {
    return weekSchedules.filter((s) => s.date === date && s.shift === shift);
  };

  const handlePrevWeek = () => {
    const newDate = new Date(weekStart);
    newDate.setDate(weekStart.getDate() - 7);
    setCurrentWeek(newDate.toISOString().split('T')[0]);
  };

  const handleNextWeek = () => {
    const newDate = new Date(weekStart);
    newDate.setDate(weekStart.getDate() + 7);
    setCurrentWeek(newDate.toISOString().split('T')[0]);
  };

  const handleCreateSwap = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setSwapTargetEmployee('');
    setSwapReason('');
    setShowSwapModal(true);
  };

  const handleSubmitSwap = () => {
    if (!selectedSchedule || !swapTargetEmployee || !swapReason) {
      toastError('请填写完整信息');
      return;
    }
    const targetEmp = employees.find((e) => e.id === swapTargetEmployee);
    createSwapRequest({
      requesterId: selectedSchedule.employeeId,
      requesterName: selectedSchedule.employeeName,
      targetEmployeeId: swapTargetEmployee,
      targetEmployeeName: targetEmp?.name || '',
      date: selectedSchedule.date,
      shift: selectedSchedule.shift,
      reason: swapReason,
      storeId: 'store-001',
    });
    success('调班申请已提交');
    setShowSwapModal(false);
  };

  const handleProcessSwap = (requestId: string, approved: boolean) => {
    processSwapRequest(
      requestId,
      approved ? 'approved' : 'rejected',
      'emp-001',
      '店长',
      approved ? '同意调班' : '不同意调班'
    );
    success(approved ? '已批准调班' : '已驳回调班');
  };

  const handleGenerateSchedule = () => {
    generateSchedule('store-001', weekDates[0]);
    success('排班已生成');
    setShowGenerateModal(false);
  };

  const columns: Column<SwapRequest>[] = [
    {
      key: 'requesterName',
      header: '申请人',
      sortable: true,
      accessor: (row) => <span className="text-sm font-medium">{row.requesterName}</span>,
    },
    {
      key: 'targetEmployeeName',
      header: '调班对象',
      sortable: true,
      accessor: (row) => <span className="text-sm">{row.targetEmployeeName}</span>,
    },
    {
      key: 'date',
      header: '日期',
      sortable: true,
      accessor: (row) => <span className="text-sm">{formatDate(row.date)}</span>,
    },
    {
      key: 'shift',
      header: '班次',
      sortable: true,
      accessor: (row) => <Badge variant="primary">{formatShift(row.shift)}</Badge>,
    },
    {
      key: 'status',
      header: '状态',
      sortable: true,
      accessor: (row) => {
        const statusConfig: Record<string, { label: string; color: string }> = {
          pending: { label: '待审批', color: 'bg-warning-100 text-warning-700' },
          approved: { label: '已批准', color: 'bg-success-100 text-success-700' },
          rejected: { label: '已驳回', color: 'bg-danger-100 text-danger-700' },
        };
        const config = statusConfig[row.status] || statusConfig.pending;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: '操作',
      accessor: (row) => (
        row.status === 'pending' ? (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="success"
              icon={<Check className="h-4 w-4" />}
              onClick={(e) => {
                e.stopPropagation();
                handleProcessSwap(row.id, true);
              }}
            >
              批准
            </Button>
            <Button
              size="sm"
              variant="danger"
              icon={<X className="h-4 w-4" />}
              onClick={(e) => {
                e.stopPropagation();
                handleProcessSwap(row.id, false);
              }}
            >
              驳回
            </Button>
          </div>
        ) : null
      ),
    },
  ];

  const shiftColors: Record<string, string> = {
    morning: 'bg-success-100 text-success-700 border-success-200',
    afternoon: 'bg-warning-100 text-warning-700 border-warning-200',
    evening: 'bg-primary-100 text-primary-700 border-primary-200',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">员工排班管理</h1>
          <p className="text-sm text-gray-500 mt-1">智能排班生成与调班申请审批</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setShowGenerateModal(true)}>
          生成排班
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">本周排班</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{weekSchedules.length}</p>
              </div>
              <div className="bg-primary-50 rounded-xl p-3 text-primary-600">
                <Calendar className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">在岗员工</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{employees.filter(e => e.status === 'on-duty').length}</p>
              </div>
              <div className="bg-success-50 rounded-xl p-3 text-success-600">
                <UserCheck className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">休假员工</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{employees.filter(e => e.status === 'off-duty').length}</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3 text-gray-600">
                <UserX className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">待审批调班</p>
                <p className="text-2xl font-bold text-warning-600 mt-2">{swapRequests.filter(r => r.status === 'pending').length}</p>
              </div>
              <div className="bg-warning-50 rounded-xl p-3 text-warning-600">
                <AlertCircle className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs
        tabs={[
          { key: 'calendar', label: '排班日历', icon: <Calendar className="h-4 w-4" /> },
          { key: 'requests', label: '调班申请', icon: <Users className="h-4 w-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(k) => setActiveTab(k as 'calendar' | 'requests')}
        variant="pills"
      />

      {activeTab === 'calendar' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handlePrevWeek}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {formatDate(weekDates[0])} - {formatDate(weekDates[6])}
                  </h3>
                  <button
                    onClick={handleNextWeek}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-success-500" />
                    <span className="text-sm text-gray-500">早班</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-warning-500" />
                    <span className="text-sm text-gray-500">中班</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-primary-600" />
                    <span className="text-sm text-gray-500">晚班</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 bg-gray-50 w-32">
                        班次
                      </th>
                      {weekDates.map((date, i) => (
                        <th
                          key={date}
                          className={`px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider bg-gray-50 ${
                            new Date().toISOString().split('T')[0] === date ? 'bg-primary-50 text-primary-600' : 'text-gray-500'
                          }`}
                        >
                          <p>{dayNames[i]}</p>
                          <p className="text-sm font-normal mt-1">{date.slice(5)}</p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {['morning', 'afternoon', 'evening'].map((shift) => (
                      <tr key={shift} className="border-t border-gray-100">
                        <td className="px-4 py-3 bg-gray-50">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${shiftColors[shift]}`}>
                            <Clock className="h-3 w-3 mr-1" />
                            {formatShift(shift)}
                          </span>
                        </td>
                        {weekDates.map((date) => {
                          const daySchedules = getSchedulesForDateAndShift(date, shift);
                          return (
                            <td
                              key={`${date}-${shift}`}
                              className={`px-2 py-2 border-l border-gray-100 align-top ${
                                new Date().toISOString().split('T')[0] === date ? 'bg-primary-50/30' : ''
                              }`}
                            >
                              <div className="space-y-1 min-h-[80px]">
                                {daySchedules.map((sched) => (
                                  <div
                                    key={sched.id}
                                    className={`p-2 rounded-lg border text-sm cursor-pointer hover:shadow-md transition-shadow ${shiftColors[shift]}`}
                                    onClick={() => handleCreateSwap(sched)}
                                  >
                                    <p className="font-medium truncate">{sched.employeeName}</p>
                                  </div>
                                ))}
                                {daySchedules.length === 0 && (
                                  <div className="h-full flex items-center justify-center text-gray-300 text-xs">
                                    休息
                                  </div>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>客流预测</CardTitle>
              <p className="text-sm text-gray-500 mt-1">今日各时段预计客流量</p>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={passengerForecast}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="hour" tick={{ fontSize: 12 }} stroke="#9CA3AF" tickFormatter={(h) => `${h}:00`} />
                    <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number) => [`${value} 人`, '预计客流']}
                    />
                    <Bar dataKey="forecast" name="预计客流" fill="#1E3A5F" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" name="实际客流" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>调班申请列表</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={swapRequests}
              rowKey="id"
              pageSize={10}
            />
          </CardContent>
        </Card>
      )}

      <Modal
        isOpen={showSwapModal}
        onClose={() => setShowSwapModal(false)}
        title="申请调班"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowSwapModal(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitSwap}>
              提交申请
            </Button>
          </>
        }
      >
        {selectedSchedule && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">申请人</p>
                <p className="font-semibold text-gray-900">{selectedSchedule.employeeName}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">调班日期</p>
                <p className="font-semibold text-gray-900">{formatDate(selectedSchedule.date)}</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-500 mb-1">原班次</p>
              <p className="font-semibold text-gray-900">{formatShift(selectedSchedule.shift)}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">调班对象</label>
              <select
                value={swapTargetEmployee}
                onChange={(e) => setSwapTargetEmployee(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="">请选择调班对象</option>
                {employees
                  .filter((e) => e.id !== selectedSchedule.employeeId && e.role !== 'manager')
                  .map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">调班原因</label>
              <textarea
                value={swapReason}
                onChange={(e) => setSwapReason(e.target.value)}
                placeholder="请详细说明调班原因"
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        title="生成排班"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowGenerateModal(false)}>
              取消
            </Button>
            <Button onClick={handleGenerateSchedule}>
              生成
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            系统将根据历史客流预测自动生成本周排班计划。
          </p>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-1">排班周期</p>
            <p className="font-semibold text-gray-900">
              {formatDate(weekDates[0])} - {formatDate(weekDates[6])}
            </p>
          </div>
          <div className="bg-primary-50 rounded-xl p-4">
            <p className="text-sm text-primary-700">
              <AlertCircle className="h-4 w-4 inline mr-1" />
              已存在的排班将被保留，系统仅补充缺失的排班。
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SchedulingPage;
