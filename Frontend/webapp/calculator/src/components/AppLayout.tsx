import React from 'react';
import { Box } from '@mui/material';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  selectedTab?: string;
  onTabChange?: (tab: string) => void;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children, selectedTab, onTabChange }) => {
  return (
    <Box sx={{ display: 'flex', bgcolor: '#0f0f0f', minHeight: '100vh' }}>
      <Sidebar selectedTab={selectedTab} onTabChange={onTabChange} />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        {children}
      </Box>
    </Box>
  );
};

export default AppLayout;
