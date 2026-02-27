import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import OrderList from './pages/OrderList';
import OrderForm from './pages/OrderForm';
import OrderPrint from './pages/OrderPrint';
import SettingsPage from './pages/Settings';
import { ServiceOrder } from './types';

// Wrapper component to handle routing logic inside HashRouter context
const AppContent: React.FC = () => {
  const [printingOrder, setPrintingOrder] = useState<ServiceOrder | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active page ID for sidebar based on path
  const getActivePage = () => {
    const path = location.pathname;
    if (path === '/' || path === '/dashboard') return 'dashboard';
    if (path.startsWith('/orders') || path.startsWith('/edit-order')) return 'orders';
    if (path === '/new-order') return 'new-order';
    if (path === '/settings') return 'settings';
    return 'dashboard';
  };

  const handleNavigate = (pageId: string) => {
    setPrintingOrder(null);
    switch (pageId) {
      case 'dashboard': navigate('/dashboard'); break;
      case 'orders': navigate('/orders'); break;
      case 'new-order': navigate('/new-order'); break;
      case 'settings': navigate('/settings'); break;
    }
  };

  const handlePrintOrder = (order: ServiceOrder) => {
    setPrintingOrder(order);
    navigate('/print-order');
  };

  // Special Print View (No Layout)
  if (location.pathname === '/print-order' && printingOrder) {
    return <OrderPrint order={printingOrder} onBack={() => navigate('/orders')} />;
  }

  return (
    <Layout activePage={getActivePage()} onNavigate={handleNavigate}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route 
          path="/orders" 
          element={<OrderList onPrint={handlePrintOrder} />} 
        />
        <Route 
          path="/new-order" 
          element={<OrderForm />} 
        />
        <Route 
          path="/edit-order/:id" 
          element={<OrderForm />} 
        />
        <Route 
          path="/settings" 
          element={<SettingsPage />} 
        />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;