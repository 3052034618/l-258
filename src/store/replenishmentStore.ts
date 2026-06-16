import { create } from 'zustand';
import { mockReplenishmentPlans, mockApprovalHistory } from '@/mock';
import type { ReplenishmentPlan, ReplenishmentStatus, ApprovalHistory } from '@/types';

interface ReplenishmentState {
  plans: ReplenishmentPlan[];
  currentPlan: ReplenishmentPlan | null;
  approvalHistory: ApprovalHistory[];
  filterParams: {
    storeId?: string;
    status?: ReplenishmentStatus;
    startDate?: string;
    endDate?: string;
  };
  loading: boolean;

  setFilterParams: (params: Partial<ReplenishmentState['filterParams']>) => void;
  setCurrentPlan: (plan: ReplenishmentPlan | null) => void;
  approvePlan: (planId: string, opinion: string, approverId: string, approverName: string) => void;
  rejectPlan: (planId: string, opinion: string, approverId: string, approverName: string) => void;
  confirmWarehouse: (planId: string, confirmerId: string, confirmerName: string, opinion?: string) => void;
  requestAdjust: (planId: string, confirmerId: string, confirmerName: string, opinion: string) => void;
  updateItemQuantity: (planId: string, itemId: string, quantity: number) => void;
  markAsDelivered: (planId: string) => void;
  refreshPlans: () => void;
  getPlansByStatus: (status: ReplenishmentStatus) => ReplenishmentPlan[];
}

export const useReplenishmentStore = create<ReplenishmentState>((set, get) => ({
  plans: mockReplenishmentPlans,
  currentPlan: null,
  approvalHistory: mockApprovalHistory,
  filterParams: {},
  loading: false,

  setFilterParams: (params) => {
    set(state => ({ filterParams: { ...state.filterParams, ...params } }));
  },

  setCurrentPlan: (plan) => set({ currentPlan: plan }),

  approvePlan: (planId, opinion, approverId, approverName) => {
    const now = new Date().toISOString();
    set(state => ({
      plans: state.plans.map(p => 
        p.id === planId 
          ? { 
              ...p, 
              status: 'approved', 
              approverId, 
              approverName, 
              approvalDate: now, 
              approvalOpinion: opinion,
              items: p.items.map(item => ({ ...item, approvedQuantity: item.suggestQuantity })),
            } 
          : p
      ),
      approvalHistory: [
        ...state.approvalHistory,
        {
          id: `history-${Date.now()}`,
          planId,
          operatorId: approverId,
          operatorName: approverName,
          action: 'approve',
          opinion,
          timestamp: now,
        },
      ],
    }));
  },

  rejectPlan: (planId, opinion, approverId, approverName) => {
    const now = new Date().toISOString();
    set(state => ({
      plans: state.plans.map(p => 
        p.id === planId 
          ? { ...p, status: 'rejected', approverId, approverName, approvalDate: now, approvalOpinion: opinion } 
          : p
      ),
      approvalHistory: [
        ...state.approvalHistory,
        {
          id: `history-${Date.now()}`,
          planId,
          operatorId: approverId,
          operatorName: approverName,
          action: 'reject',
          opinion,
          timestamp: now,
        },
      ],
    }));
  },

  confirmWarehouse: (planId, confirmerId, confirmerName, opinion) => {
    const now = new Date().toISOString();
    set(state => ({
      plans: state.plans.map(p => 
        p.id === planId 
          ? { 
              ...p, 
              status: 'warehouse-confirmed', 
              warehouseConfirmerId: confirmerId, 
              warehouseConfirmerName: confirmerName, 
              warehouseConfirmDate: now,
              warehouseOpinion: opinion,
            } 
          : p
      ),
      approvalHistory: [
        ...state.approvalHistory,
        {
          id: `history-${Date.now()}`,
          planId,
          operatorId: confirmerId,
          operatorName: confirmerName,
          action: 'confirm',
          opinion,
          timestamp: now,
        },
      ],
    }));
  },

  requestAdjust: (planId, confirmerId, confirmerName, opinion) => {
    const now = new Date().toISOString();
    set(state => ({
      plans: state.plans.map(p => 
        p.id === planId 
          ? { 
              ...p, 
              status: 'adjust-requested', 
              warehouseConfirmerId: confirmerId, 
              warehouseConfirmerName: confirmerName, 
              warehouseConfirmDate: now,
              warehouseOpinion: opinion,
            } 
          : p
      ),
      approvalHistory: [
        ...state.approvalHistory,
        {
          id: `history-${Date.now()}`,
          planId,
          operatorId: confirmerId,
          operatorName: confirmerName,
          action: 'adjust',
          opinion,
          timestamp: now,
        },
      ],
    }));
  },

  updateItemQuantity: (planId, itemId, quantity) => {
    set(state => ({
      plans: state.plans.map(p => 
        p.id === planId
          ? {
              ...p,
              items: p.items.map(item =>
                item.id === itemId
                  ? { ...item, approvedQuantity: quantity }
                  : item
              ),
            }
          : p
      ),
    }));
  },

  markAsDelivered: (planId) => {
    const now = new Date().toISOString();
    set(state => ({
      plans: state.plans.map(p => 
        p.id === planId 
          ? { 
              ...p, 
              status: 'delivered', 
              actualDeliveryDate: now,
              items: p.items.map(item => ({ ...item, actualQuantity: item.approvedQuantity })),
            } 
          : p
      ),
      approvalHistory: [
        ...state.approvalHistory,
        {
          id: `history-${Date.now()}`,
          planId,
          operatorId: 'system',
          operatorName: '系统',
          action: 'deliver',
          timestamp: now,
        },
      ],
    }));
  },

  refreshPlans: () => {
    set({ loading: true });
    setTimeout(() => {
      set({ loading: false });
    }, 500);
  },

  getPlansByStatus: (status: ReplenishmentStatus) => {
    return get().plans.filter(p => p.status === status);
  },
}));
