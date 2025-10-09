import React, { useState, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Calculator from '../pages/Calculator';
import SingleCalculator from '../pages/SingleCalculator';
import History from '../pages/History';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Result from '../pages/Result';
import ForgotPassword from '../pages/ForgotPassword';
import AppLayout from '../components/AppLayout';

const AppRoutes: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  // Handle login success
  const handleLogin = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  // Handle logout
  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  // Protected route component
  const ProtectedRoute: React.FC<{ element: React.ReactElement; selectedTab?: string }> = ({ element, selectedTab }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    return <AppLayout selectedTab={selectedTab}>{element}</AppLayout>;
  };

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated 
          ? <Navigate to="/calculator" replace />
          : <Login onLogin={handleLogin} />
      } />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/calculator"
        element={<ProtectedRoute element={<Calculator />} selectedTab="home" />}
      />
      <Route
        path="/single-calculator"
        element={<ProtectedRoute element={<SingleCalculator />} selectedTab="calculator" />}
      />
      <Route
        path="/result"
        element={<ProtectedRoute element={<Result />} selectedTab="calculator" />}
      />
      <Route
        path="/simulation-history"
        element={<ProtectedRoute element={<History />} selectedTab="history" />}
      />
      <Route path="/" element={<Navigate to="/calculator" replace />} />
    </Routes>
  );
};

export default AppRoutes; 