import React from 'react';
import {
  Box,
  Drawer,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Home as HomeIcon,
  Calculate as CalculateIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const drawerWidth = 100;

interface SidebarProps {
  selectedTab?: string;
  onTabChange?: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedTab = 'home', onTabChange }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleNavigation = (key: string) => {
    if (key === 'history') {
      navigate('/simulation-history');
    } else if (key === 'calculator') {
      navigate('/single-calculator');
    } else if (key === 'home') {
      navigate('/calculator');
    } else if (onTabChange) {
      onTabChange(key);
    }
  };

  const drawer = (
    <Box sx={{ height: '100%', bgcolor: '#1a1a1a', color: 'white' }}>
      {/* Logo */}
      <Box sx={{ p: 2, borderBottom: '1px solid #333' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
            <Box
              sx={{
                width: 20,
                height: 20,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box
                sx={{
                  width: 0,
                  height: 0,
                  borderLeft: '3px solid transparent',
                  borderRight: '3px solid transparent',
                  borderBottom: '6px solid #d32f2f',
                  mt: 0.2,
                }}
              />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#d32f2f', fontSize: '0.7rem' }}>
              Logo Fi-Pricer
            </Typography>
        </Box>
      </Box>

      {/* Navigation */}
      <List sx={{ pt: 2 }}>
        {[
          { text: 'Home', icon: <HomeIcon sx={{ fontSize: '1.2rem' }} />, key: 'home' },
          { text: 'Calculator', icon: <CalculateIcon sx={{ fontSize: '1.2rem' }} />, key: 'calculator' },
          { text: 'History', icon: <HistoryIcon sx={{ fontSize: '1.2rem' }} />, key: 'history' },
          { text: 'Settings', icon: <SettingsIcon sx={{ fontSize: '1.2rem' }} />, key: 'settings' },
        ].map((item) => (
          <ListItem key={item.key} disablePadding>
            <ListItemButton
              onClick={() => handleNavigation(item.key)}
              sx={{
                mx: 0.5,
                borderRadius: 2,
                bgcolor: selectedTab === item.key ? '#d32f2f' : 'transparent',
                color: selectedTab === item.key ? 'white' : 'white',
                flexDirection: 'column',
                py: 1.5,
                alignItems: 'center',
                justifyContent: 'center',
                '&:hover': {
                  bgcolor: selectedTab === item.key ? '#c62828' : '#333',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: 'white',
                  minWidth: 'auto',
                  mb: 0.3,
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                sx={{ 
                  textAlign: 'center',
                  '& .MuiListItemText-primary': {
                    fontSize: '0.75rem',
                    fontWeight: selectedTab === item.key ? 'bold' : 'normal',
                  }
                }} 
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Sign out */}
      <Box sx={{ position: 'absolute', bottom: 20, left: 0, right: 0, px: 2 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            color: 'white',
            flexDirection: 'column',
            py: 2,
            alignItems: 'center',
            justifyContent: 'center',
            '&:hover': { bgcolor: '#333' },
          }}
        >
          <ListItemIcon sx={{ color: 'white', minWidth: 'auto', mb: 0.3 }}>
            <LogoutIcon sx={{ fontSize: '1.2rem' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Sign out" 
            sx={{ 
              textAlign: 'center',
              '& .MuiListItemText-primary': {
                fontSize: '0.75rem',
              }
            }} 
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: '1px solid #333',
        },
      }}
    >
      {drawer}
    </Drawer>
  );
};

export default Sidebar;
