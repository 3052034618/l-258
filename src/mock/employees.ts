import type { Employee, Schedule, SwapRequest, PassengerForecast, EmployeeHeatmapData } from '@/types';

export const mockEmployees: Employee[] = [
  { id: 'emp-001', name: '张伟', role: 'manager', storeId: 'store-001', phone: '138****8801', status: 'on-duty', currentShift: 'morning' },
  { id: 'emp-002', name: '李娜', role: 'cashier', storeId: 'store-001', phone: '138****8802', status: 'busy', currentShift: 'morning' },
  { id: 'emp-003', name: '王强', role: 'cashier', storeId: 'store-001', phone: '138****8803', status: 'on-duty', currentShift: 'morning' },
  { id: 'emp-004', name: '刘芳', role: 'warehouse', storeId: 'store-001', phone: '138****8804', status: 'idle', currentShift: 'morning' },
  { id: 'emp-005', name: '陈明', role: 'warehouse', storeId: 'store-001', phone: '138****8805', status: 'busy', currentShift: 'morning' },
  { id: 'emp-006', name: '赵丽', role: 'cashier', storeId: 'store-001', phone: '138****8806', status: 'on-duty', currentShift: 'afternoon' },
  { id: 'emp-007', name: '孙磊', role: 'cashier', storeId: 'store-001', phone: '138****8807', status: 'off-duty', currentShift: undefined },
  { id: 'emp-008', name: '周婷', role: 'warehouse', storeId: 'store-001', phone: '138****8808', status: 'off-duty', currentShift: undefined },
  { id: 'emp-009', name: '吴涛', role: 'purchaser', storeId: 'store-001', phone: '138****8809', status: 'on-duty', currentShift: 'morning' },
  { id: 'emp-010', name: '郑雪', role: 'cashier', storeId: 'store-001', phone: '138****8810', status: 'busy', currentShift: 'evening' },
  { id: 'emp-011', name: '马超', role: 'cashier', storeId: 'store-002', phone: '138****8811', status: 'on-duty', currentShift: 'morning' },
  { id: 'emp-012', name: '胡静', role: 'manager', storeId: 'store-002', phone: '138****8812', status: 'on-duty', currentShift: 'morning' },
];

const generateWeekDates = (): string[] => {
  const dates: string[] = [];
  const today = new Date('2026-06-16');
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i - 3);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
};

export const mockSchedules: Schedule[] = (() => {
  const schedules: Schedule[] = [];
  const dates = generateWeekDates();
  const shifts: Array<'morning' | 'afternoon' | 'evening'> = ['morning', 'afternoon', 'evening'];
  const statuses: Array<'scheduled' | 'completed' | 'absent'> = ['scheduled', 'completed', 'absent'];
  
  let scheduleId = 1;
  dates.forEach((date, dateIdx) => {
    mockEmployees.slice(0, 8).forEach((emp, empIdx) => {
      if (Math.random() > 0.15) {
        const shift = shifts[(dateIdx + empIdx) % 3];
        const status = dateIdx < 3 ? statuses[(empIdx + dateIdx) % 3] : 'scheduled';
        schedules.push({
          id: `sched-${scheduleId.toString().padStart(3, '0')}`,
          employeeId: emp.id,
          employeeName: emp.name,
          date,
          shift,
          status,
          storeId: emp.storeId,
        });
        scheduleId++;
      }
    });
  });
  return schedules;
})();

export const mockSwapRequests: SwapRequest[] = [
  {
    id: 'swap-001',
    requesterId: 'emp-003',
    requesterName: '王强',
    targetEmployeeId: 'emp-006',
    targetEmployeeName: '赵丽',
    date: '2026-06-18',
    shift: 'afternoon',
    reason: '家中有事需要处理',
    status: 'pending',
    createdAt: '2026-06-15 14:30:00',
    storeId: 'store-001',
  },
  {
    id: 'swap-002',
    requesterId: 'emp-004',
    requesterName: '刘芳',
    targetEmployeeId: 'emp-008',
    targetEmployeeName: '周婷',
    date: '2026-06-19',
    shift: 'morning',
    reason: '需要去医院体检',
    status: 'approved',
    approverId: 'emp-001',
    approvalDate: '2026-06-15 16:00:00',
    approvalOpinion: '同意调班，请安排好工作交接',
    createdAt: '2026-06-14 09:15:00',
    storeId: 'store-001',
  },
  {
    id: 'swap-003',
    requesterId: 'emp-005',
    requesterName: '陈明',
    targetEmployeeId: 'emp-004',
    targetEmployeeName: '刘芳',
    date: '2026-06-20',
    shift: 'evening',
    reason: '孩子学校有家长会',
    status: 'rejected',
    approverId: 'emp-001',
    approvalDate: '2026-06-15 10:30:00',
    approvalOpinion: '当天晚间有促销活动，人手紧张，请改期',
    createdAt: '2026-06-14 16:45:00',
    storeId: 'store-001',
  },
];

export const mockPassengerForecast: PassengerForecast[] = (() => {
  const data: PassengerForecast[] = [];
  const today = '2026-06-16';
  for (let hour = 7; hour <= 22; hour++) {
    const baseForecast = hour >= 9 && hour <= 11 ? 200 : 
                         hour >= 17 && hour <= 19 ? 250 : 
                         hour >= 12 && hour <= 13 ? 180 : 100;
    data.push({
      hour,
      forecast: Math.floor(baseForecast + Math.random() * 40 - 20),
      actual: hour < 12 ? Math.floor(baseForecast + Math.random() * 60 - 30) : undefined,
      date: today,
    });
  }
  return data;
})();

export const mockEmployeeHeatmap: EmployeeHeatmapData[] = [
  { areaId: 'area-001', areaName: '收银区', employeeCount: 4, busyLevel: 0.85, x: 50, y: 350, width: 200, height: 80 },
  { areaId: 'area-002', areaName: '食品饮料区', employeeCount: 2, busyLevel: 0.6, x: 50, y: 50, width: 280, height: 120 },
  { areaId: 'area-003', areaName: '生鲜果蔬区', employeeCount: 3, busyLevel: 0.75, x: 350, y: 50, width: 200, height: 120 },
  { areaId: 'area-004', areaName: '日用百货区', employeeCount: 2, busyLevel: 0.4, x: 50, y: 190, width: 200, height: 140 },
  { areaId: 'area-005', areaName: '洗护清洁区', employeeCount: 1, busyLevel: 0.3, x: 270, y: 190, width: 140, height: 140 },
  { areaId: 'area-006', areaName: '母婴用品区', employeeCount: 1, busyLevel: 0.25, x: 430, y: 190, width: 120, height: 140 },
  { areaId: 'area-007', areaName: '库房', employeeCount: 2, busyLevel: 0.5, x: 350, y: 350, width: 200, height: 80 },
];
