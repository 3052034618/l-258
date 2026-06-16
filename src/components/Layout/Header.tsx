import React, { useState, useEffect } from 'react';
import { Bell, Menu, Search, User, ChevronDown, Clock } from 'lucide-react';
import { Button } from '@/components/ui';
import { useDashboardStore } from '@/store';
import { formatDateTime, formatNumber } from '@/utils/format';

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const { inventoryAlerts, currentTime } = useDashboardStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const redAlerts = inventoryAlerts.filter((a) => a.level === 'red');
  const yellowAlerts = inventoryAlerts.filter((a) => a.level === 'yellow');

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl">
            <Search className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索商品、订单、员工..."
              className="bg-transparent border-none outline-none text-sm w-64 placeholder-gray-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl mr-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600 font-mono">{formatDateTime(currentTime)}</span>
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
            >
              <Bell className="h-5 w-5" />
              {(redAlerts.length > 0 || yellowAlerts.length > 0) && (
                <span className="absolute top-1 right-1 h-4 w-4 bg-danger-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {redAlerts.length + yellowAlerts.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl border border-gray-100 shadow-lg overflow-hidden animate-scale-in z-50">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                  <h3 className="font-semibold text-gray-900">通知中心</h3>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {redAlerts.length === 0 && yellowAlerts.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">
                      <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无新通知</p>
                    </div>
                  ) : (
                    <>
                      {redAlerts.map((alert) => (
                        <div key={alert.id} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <div className="bg-danger-100 rounded-lg p-1.5 shrink-0">
                              <Bell className="h-4 w-4 text-danger-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">库存紧急预警</p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {alert.productName} 库存已低于安全线
                              </p>
                              <p className="text-xs text-danger-600 mt-1">
                                当前: {alert.currentQuantity} | 安全: {alert.safetyStock}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {yellowAlerts.map((alert) => (
                        <div key={alert.id} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <div className="bg-warning-100 rounded-lg p-1.5 shrink-0">
                              <Bell className="h-4 w-4 text-warning-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">库存预警</p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {alert.productName} 库存即将不足
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
                <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
                  <button className="w-full text-sm text-primary-600 font-medium hover:text-primary-700">
                    查看全部通知
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className="bg-primary-100 rounded-full p-1.5">
                <User className="h-4 w-4 text-primary-600" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-900">管理员</p>
                <p className="text-xs text-gray-500">系统管理员</p>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-400 hidden sm:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl border border-gray-100 shadow-lg overflow-hidden animate-scale-in z-50">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                  <p className="font-medium text-gray-900">管理员</p>
                  <p className="text-xs text-gray-500">admin@example.com</p>
                </div>
                <div className="py-1">
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                    个人中心
                  </button>
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                    账户设置
                  </button>
                  <div className="border-t border-gray-100 my-1" />
                  <button className="w-full px-4 py-2 text-left text-sm text-danger-600 hover:bg-danger-50 transition-colors">
                    退出登录
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
