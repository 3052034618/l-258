import React from 'react';
import { AppRouter } from '@/router';
import { ToastProvider, ToastContainer } from '@/components/ui/Toast';

const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppRouter />
      <ToastContainer />
    </ToastProvider>
  );
};

export default App;
