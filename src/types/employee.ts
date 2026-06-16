export type EmployeeRole = 'cashier' | 'warehouse' | 'manager' | 'purchaser' | 'admin';
export type ShiftType = 'morning' | 'afternoon' | 'evening';
export type EmployeeStatus = 'on-duty' | 'off-duty' | 'busy' | 'idle';
export type SwapRequestStatus = 'pending' | 'approved' | 'rejected';

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  storeId: string;
  phone: string;
  status: EmployeeStatus;
  currentShift?: ShiftType;
}

export interface Schedule {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  shift: ShiftType;
  status: 'scheduled' | 'completed' | 'absent';
  storeId: string;
}

export interface SwapRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetEmployeeId: string;
  targetEmployeeName: string;
  date: string;
  shift: ShiftType;
  reason: string;
  status: SwapRequestStatus;
  approverId?: string;
  approvalDate?: string;
  approvalOpinion?: string;
  createdAt: string;
  storeId: string;
}

export interface PassengerForecast {
  hour: number;
  forecast: number;
  actual?: number;
  date: string;
}

export interface EmployeeHeatmapData {
  areaId: string;
  areaName: string;
  employeeCount: number;
  busyLevel: number;
  x: number;
  y: number;
  width: number;
  height: number;
}
