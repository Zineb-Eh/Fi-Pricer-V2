import React from 'react';
import { Box, useTheme } from '@mui/material';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  selectedTab?: string;
  onTabChange?: (tab: string) => void;
  onLogout?: () => void;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children, selectedTab, onTabChange, onLogout }) => {
  const theme = useTheme();
  
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar selectedTab={selectedTab} onTabChange={onTabChange} onLogout={onLogout} />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        {children}
      </Box>
    </Box>
  );
};

export default AppLayout;
