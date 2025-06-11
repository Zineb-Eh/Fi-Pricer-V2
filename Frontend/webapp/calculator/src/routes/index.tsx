import React, { useState, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Calculator from '../pages/Calculator';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Result from '../pages/Result';
import ForgotPassword from '../pages/ForgotPassword';
import SimulationHistory from '../pages/SimulationHistory';
import Layout from '../components/Layout';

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
  const ProtectedRoute: React.FC<{ element: React.ReactElement }> = ({ element }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    return <Layout onLogout={handleLogout}>{element}</Layout>;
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
        element={<ProtectedRoute element={<Calculator />} />}
      />
      <Route
        path="/result"
        element={<ProtectedRoute element={<Result />} />}
      />
      <Route
        path="/simulation-history"
        element={<SimulationHistory />}
      />
      <Route path="/" element={<Navigate to="/calculator" replace />} />
    </Routes>
  );
};

export default AppRoutes; 