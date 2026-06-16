import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  CreditCard,
  Users,
  BarChart3,
  Settings,
  Store,
  Bell,
} from 'lucide-react';

const menuItems = [
  { key: 'dashboard', label: '实时数据看板', icon: LayoutDashboard, path: '/' },
  { key: 'replenishment', label: '补货计划', icon: Package, path: '/replenishment' },
  { key: 'promotion', label: '促销管理', icon: ShoppingBag, path: '/promotion' },
  { key: 'cashier', label: '收银台', icon: CreditCard, path: '/cashier' },
  { key: 'scheduling', label: '员工排班', icon: Users, path: '/scheduling' },
  { key: 'analytics', label: '统计分析', icon: BarChart3, path: '/analytics' },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'flex flex-col bg-gradient-to-b from-primary-800 to-primary-900 text-white transition-all duration-300',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex items-center gap-3 px-5 py-5 border-b border-primary-700/50">
        <div className="bg-white/10 rounded-xl p-2">
          <Store className="h-6 w-6" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="font-bold text-lg truncate">智慧超市运营</h1>
            <p className="text-xs text-primary-200 truncate">商品调度系统 v1.0</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <li key={item.key}>
                <NavLink
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group',
                    isActive
                      ? 'bg-white/15 text-white shadow-inner'
                      : 'text-primary-200 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon className={cn('h-5 w-5 shrink-0', isActive ? 'text-white' : 'text-primary-300 group-hover:text-white')} />
                  {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-primary-700/50 p-3">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-primary-200 hover:bg-white/10 hover:text-white transition-all duration-200">
          <Settings className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="text-sm font-medium">系统设置</span>}
        </button>
      </div>
    </aside>
  );
};
