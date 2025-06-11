import React from 'react';
import { AppBar, Toolbar, Typography, IconButton, Tooltip, Box } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import HistoryIcon from '@mui/icons-material/History';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';

interface LayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // 调用 API 的登出方法
    authApi.logout();
    // 调用父组件的登出回调
    onLogout();
    // 重定向到登录页
    navigate('/login', { replace: true });
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" component="div">
            Option Calculator
          </Typography>
          <Box>
            <Tooltip title="Simulation History">
              <IconButton color="inherit" onClick={() => navigate('/simulation-history')}>
                <HistoryIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Logout">
              <IconButton color="inherit" onClick={handleLogout}>
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>
      <Box sx={{ p: 3 }}>
        {children}
      </Box>
    </>
  );
};

export default Layout; 