// ======================================
// =========Code ส่วนของ Import & Root App ===============
// ======================================
import React from 'react';
import { DashboardProvider } from './context/DashboardContext';
import { DashboardPage } from './pages/DashboardPage';

export const App: React.FC = () => {
  return (
    <DashboardProvider>
      <DashboardPage />
    </DashboardProvider>
  );
};

export default App;
