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
  useTheme,
} from '@mui/material';
import {
  Home as HomeIcon,
  Calculate as CalculateIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  School as SchoolIcon,
  AutoStoriesOutlined as AcademyIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const drawerWidth = 100;

interface SidebarProps {
  selectedTab?: string;
  onTabChange?: (tab: string) => void;
  onLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedTab = 'home', onTabChange, onLogout }) => {
  const navigate = useNavigate();
  const theme = useTheme();

  const handleLogout = () => {
    localStorage.removeItem('token');
    if (onLogout) {
      onLogout();
    }
    navigate('/login');
  };

  const handleNavigation = (key: string) => {
    if (key === 'history') {
      navigate('/simulation-history');
    } else if (key === 'calculator') {
      navigate('/single-calculator');
    } else if (key === 'home') {
      navigate('/home');
    } else if (key === 'learning') {
      navigate('/learning');
    } else if (key === 'academy') {
      navigate('/academy');
    } else if (key === 'settings') {
      navigate('/settings');
    } else if (onTabChange) {
      onTabChange(key);
    }
  };


  const drawer = (
    <Box sx={{ height: '100%', bgcolor: 'background.paper', color: 'text.primary' }}>
      {/* Logo */}
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Box
          component="img"
          src="/logo_fi_pricer.png"
          alt="Fi-Pricer Logo"
          sx={{
            maxWidth: '100%',
            height: 'auto',
            maxHeight: '60px',
            objectFit: 'contain',
          }}
        />
      </Box>

      {/* Navigation */}
      <List sx={{ pt: 2 }}>
        {[
          { text: 'Home', icon: <HomeIcon sx={{ fontSize: '1.2rem' }} />, key: 'home' },
          { text: 'Learning', icon: <SchoolIcon sx={{ fontSize: '1.2rem' }} />, key: 'learning' },
          { text: 'Calculator', icon: <CalculateIcon sx={{ fontSize: '1.2rem' }} />, key: 'calculator' },
          { text: 'History', icon: <HistoryIcon sx={{ fontSize: '1.2rem' }} />, key: 'history' },
          { text: 'Fi-Pricer Academy', icon: <AcademyIcon sx={{ fontSize: '1.2rem' }} />, key: 'academy' },
        ].map((item) => (
          <ListItem key={item.key} disablePadding>
            <ListItemButton
              onClick={() => handleNavigation(item.key)}
              sx={{
                mx: 0.5,
                borderRadius: 2,
                bgcolor: selectedTab === item.key ? (theme) => theme.palette.mode === 'light' ? '#FFE4E6' : '#983744' : 'transparent',
                color: selectedTab === item.key ? (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'white !important' : (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
                flexDirection: 'column',
                py: 1.5,
                alignItems: 'center',
                justifyContent: 'center',
                '&:hover': {
                  bgcolor: selectedTab === item.key ? (theme) => theme.palette.mode === 'light' ? '#FFD1D5' : 'primary.dark' : (theme) => theme.palette.mode === 'light' ? '#FFE4E6' : 'action.hover',
                  color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                  '& .MuiListItemIcon-root': {
                    color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                  },
                  '& .MuiListItemText-primary': {
                    color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: selectedTab === item.key ? (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'white !important' : (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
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
                    color: selectedTab === item.key ? (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'white !important' : (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
                  }
                }} 
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Sign out */}
      <Box sx={{ position: 'absolute', bottom: 20, left: 0, right: 0, px: 2 }}>
        {/* Settings */}
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => handleNavigation('settings')}
            sx={{
              mx: 0.5,
              borderRadius: 2,
              bgcolor: selectedTab === 'settings' ? (theme) => theme.palette.mode === 'light' ? '#FFE4E6' : '#983744' : 'transparent',
              color: selectedTab === 'settings' ? (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'white !important' : (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
              flexDirection: 'column',
              py: 1.5,
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1,
              '&:hover': {
                bgcolor: selectedTab === 'settings' ? (theme) => theme.palette.mode === 'light' ? '#FFD1D5' : 'primary.dark' : (theme) => theme.palette.mode === 'light' ? '#FFE4E6' : 'action.hover',
                color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                '& .MuiListItemIcon-root': {
                  color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                },
                '& .MuiListItemText-primary': {
                  color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                },
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: selectedTab === 'settings' ? (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'white !important' : (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
                minWidth: 'auto',
                mb: 0.3,
              }}
            >
              <SettingsIcon sx={{ fontSize: '1.2rem' }} />
            </ListItemIcon>
            <ListItemText 
              primary="Settings" 
              sx={{ 
                textAlign: 'center',
                '& .MuiListItemText-primary': {
                  fontSize: '0.75rem',
                  fontWeight: selectedTab === 'settings' ? 'bold' : 'normal',
                  color: selectedTab === 'settings' ? (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'white !important' : (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
                }
              }} 
            />
          </ListItemButton>
        </ListItem>

        {/* Sign out */}
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              mx: 0.5,
              borderRadius: 2,
              color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
              flexDirection: 'column',
              py: 1.5,
              alignItems: 'center',
              justifyContent: 'center',
              '&:hover': { 
                bgcolor: (theme) => theme.palette.mode === 'light' ? '#FFE4E6' : 'action.hover',
                color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                '& .MuiListItemIcon-root': {
                  color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                },
                '& .MuiListItemText-primary': {
                  color: (theme) => theme.palette.mode === 'light' ? '#983744 !important' : 'text.primary',
                },
              },
            }}
          >
          <ListItemIcon sx={{ color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary', minWidth: 'auto', mb: 0.3 }}>
            <LogoutIcon sx={{ fontSize: '1.2rem' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Sign out" 
            sx={{ 
              textAlign: 'center',
              '& .MuiListItemText-primary': {
                fontSize: '0.75rem',
                whiteSpace: 'nowrap',
                color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : 'text.primary',
              }
            }} 
          />
          </ListItemButton>
        </ListItem>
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
          borderRight: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      {drawer}
    </Drawer>
  );
};

export default Sidebar;
