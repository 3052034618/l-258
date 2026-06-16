import { create } from 'zustand';
import { mockSchedules, mockEmployees, mockSwapRequests, mockPassengerForecast } from '@/mock';
import type { Schedule, SwapRequest, PassengerForecast, Employee, ShiftType, SwapRequestStatus } from '@/types';

interface SchedulingState {
  schedules: Schedule[];
  employees: Employee[];
  swapRequests: SwapRequest[];
  passengerForecast: PassengerForecast[];
  currentWeekStart: string;

  setCurrentWeek: (date: string) => void;
  getWeekSchedules: (storeId?: string) => Schedule[];
  getEmployeeSchedules: (employeeId: string) => Schedule[];
  createSwapRequest: (data: Omit<SwapRequest, 'id' | 'status' | 'createdAt'>) => void;
  processSwapRequest: (requestId: string, status: SwapRequestStatus, approverId: string, approverName: string, opinion?: string) => void;
  generateSchedule: (storeId: string, weekStart: string) => Schedule[];
  updateSchedule: (scheduleId: string, shift: ShiftType) => void;
  getPassengerForecastByDate: (date: string) => PassengerForecast[];
}

const getWeekDates = (startDate: string): string[] => {
  const dates: string[] = [];
  const start = new Date(startDate);
  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
};

export const useSchedulingStore = create<SchedulingState>((set, get) => ({
  schedules: mockSchedules,
  employees: mockEmployees,
  swapRequests: mockSwapRequests,
  passengerForecast: mockPassengerForecast,
  currentWeekStart: '2026-06-16',

  setCurrentWeek: (date) => set({ currentWeekStart: date }),

  getWeekSchedules: (storeId) => {
    const weekDates = getWeekDates(get().currentWeekStart);
    return get().schedules.filter(s => 
      weekDates.includes(s.date) && (!storeId || s.storeId === storeId)
    );
  },

  getEmployeeSchedules: (employeeId) => {
    return get().schedules.filter(s => s.employeeId === employeeId);
  },

  createSwapRequest: (data) => {
    const newRequest: SwapRequest = {
      ...data,
      id: `swap-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    set(state => ({ swapRequests: [newRequest, ...state.swapRequests] }));
  },

  processSwapRequest: (requestId, status, approverId, approverName, opinion) => {
    const now = new Date().toISOString();
    set(state => {
      const request = state.swapRequests.find(r => r.id === requestId);
      if (!request) return state;

      if (status === 'approved') {
        const newSchedules = state.schedules.map(s => {
          if (s.date === request.date && s.shift === request.shift) {
            if (s.employeeId === request.requesterId) {
              return { ...s, employeeId: request.targetEmployeeId, employeeName: request.targetEmployeeName };
            }
            if (s.employeeId === request.targetEmployeeId) {
              return { ...s, employeeId: request.requesterId, employeeName: request.requesterName };
            }
          }
          return s;
        });
        return {
          schedules: newSchedules,
          swapRequests: state.swapRequests.map(r =>
            r.id === requestId
              ? { ...r, status, approverId, approvalDate: now, approvalOpinion: opinion }
              : r
          ),
        };
      }

      return {
        swapRequests: state.swapRequests.map(r =>
          r.id === requestId
            ? { ...r, status, approverId, approvalDate: now, approvalOpinion: opinion }
            : r
        ),
      };
    });
  },

  generateSchedule: (storeId, weekStart) => {
    const weekDates = getWeekDates(weekStart);
    const storeEmployees = get().employees.filter(e => e.storeId === storeId && e.role !== 'manager');
    const shifts: ShiftType[] = ['morning', 'afternoon', 'evening'];
    const newSchedules: Schedule[] = [];
    let scheduleId = Date.now();

    weekDates.forEach(date => {
      storeEmployees.forEach((emp, empIdx) => {
        if (Math.random() > 0.2) {
          const shift = shifts[(empIdx + weekDates.indexOf(date)) % 3];
          newSchedules.push({
            id: `sched-${scheduleId++}`,
            employeeId: emp.id,
            employeeName: emp.name,
            date,
            shift,
            status: 'scheduled',
            storeId,
          });
        }
      });
    });

    set(state => {
      const existingIds = new Set(state.schedules.map(s => `${s.date}-${s.employeeId}`));
      const filteredNew = newSchedules.filter(s => !existingIds.has(`${s.date}-${s.employeeId}`));
      return { schedules: [...state.schedules, ...filteredNew] };
    });

    return newSchedules;
  },

  updateSchedule: (scheduleId, shift) => {
    set(state => ({
      schedules: state.schedules.map(s =>
        s.id === scheduleId ? { ...s, shift } : s
      ),
    }));
  },

  getPassengerForecastByDate: (date) => {
    return get().passengerForecast;
  },
}));
