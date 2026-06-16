import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { MainLayout } from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import ReplenishmentPage from '@/pages/Replenishment';
import PromotionPage from '@/pages/Promotion';
import CashierPage from '@/pages/Cashier';
import SchedulingPage from '@/pages/Scheduling';
import AnalyticsPage from '@/pages/Analytics';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'replenishment',
        element: <ReplenishmentPage />,
      },
      {
        path: 'promotion',
        element: <PromotionPage />,
      },
      {
        path: 'cashier',
        element: <CashierPage />,
      },
      {
        path: 'scheduling',
        element: <SchedulingPage />,
      },
      {
        path: 'analytics',
        element: <AnalyticsPage />,
      },
    ],
  },
]);

export const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};
