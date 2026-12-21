import React, { useState, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Calculator from '../pages/Calculator';
import CalculatorDemo from '../pages/CalculatorDemo';
import SingleCalculator from '../pages/SingleCalculator';
import History from '../pages/History';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Result from '../pages/Result';
import ForgotPassword from '../pages/ForgotPassword';
import Settings from '../pages/Settings';
import Learning from '../pages/Learning';
import Academy from '../pages/Academy';
import AppLayout from '../components/AppLayout';

const AppRoutes: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [currentTheme, setCurrentTheme] = useState<'dark' | 'light'>(
    (localStorage.getItem('fi-pricer-theme') as 'dark' | 'light') || 'dark'
  );

  // Handle login success
  const handleLogin = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  // Handle logout
  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  // Handle theme change
  const handleThemeChange = useCallback((theme: 'dark' | 'light') => {
    setCurrentTheme(theme);
    localStorage.setItem('fi-pricer-theme', theme);
    // Force reload to apply theme changes
    window.location.reload();
  }, []);

  // Protected route component
  const ProtectedRoute: React.FC<{ element: React.ReactElement; selectedTab?: string }> = ({ element, selectedTab }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    return <AppLayout selectedTab={selectedTab} onLogout={handleLogout}>{element}</AppLayout>;
  };

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated 
          ? <Navigate to="/home" replace />
          : <Login onLogin={handleLogin} />
      } />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/home"
        element={<ProtectedRoute element={<Calculator />} selectedTab="home" />}
      />
      <Route
        path="/learning"
        element={<ProtectedRoute element={<Learning />} selectedTab="learning" />}
      />
      <Route
        path="/calculator-demo"
        element={<ProtectedRoute element={<CalculatorDemo />} selectedTab="home" />}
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
      <Route
        path="/academy"
        element={<ProtectedRoute element={<Academy />} selectedTab="academy" />}
      />
      <Route
        path="/settings"
        element={<ProtectedRoute element={<Settings />} selectedTab="settings" />}
      />
      <Route path="/" element={<Navigate to="/home" replace />} />
    </Routes>
  );
};

export default AppRoutes;
