import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Switch,
  FormControlLabel,
  Divider,
  TextField,
  Button,
  Avatar,
  IconButton,
  Alert,
  Snackbar,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Notifications as NotificationsIcon,
  Language as LanguageIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Check as CheckIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';

const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(theme === 'dark');
  
  // User profile states
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    avatar: null as string | null,
  });
  
  // Password change states
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  
  // Settings states
  const [settings, setSettings] = useState({
    notifications: true,
    emailNotifications: true,
    language: 'en',
  });
  
  // UI states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    setIsDarkMode(theme === 'dark');
    fetchUserProfile();
  }, [theme]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await api.get('/auth/profile');
      const userData = response.data as { username?: string; name?: string; email?: string; avatar?: string };
      setUserProfile({
        name: userData.username || userData.name || 'User',
        email: userData.email || '',
        avatar: userData.avatar || null,
      });
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // Fallback en cas d'erreur
      setUserProfile({
        name: 'User',
        email: 'user@example.com',
        avatar: null,
      });
    }
  };

  const handleThemeToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newTheme = event.target.checked ? 'dark' : 'light';
    setIsDarkMode(event.target.checked);
    setTheme(newTheme);
  };

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await api.put('/auth/profile', {
        username: userProfile.name,
        email: userProfile.email,
      });

      setIsEditingProfile(false);
      setSnackbar({ open: true, message: 'Profile updated successfully!', severity: 'success' });
    } catch (error) {
      console.error('Error updating profile:', error);
      setSnackbar({ open: true, message: 'Failed to update profile', severity: 'error' });
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setSnackbar({ open: true, message: 'Passwords do not match!', severity: 'error' });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await api.put('/auth/change-password', {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });

      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setIsChangingPassword(false);
      setSnackbar({ open: true, message: 'Password changed successfully!', severity: 'success' });
    } catch (error: any) {
      console.error('Error changing password:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to change password';
      setSnackbar({ open: true, message: errorMessage, severity: 'error' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      p: 3,
      backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F8F9FA' : '#111827',
      '& *': {
        color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
      }
    }}>
      <Typography variant="h4" sx={{ 
        color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
        mb: 4, 
        fontWeight: 600 
      }}>
        Settings
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        {/* Profile Section */}
        <Box sx={{ flex: 1 }}>
          <Card sx={{ 
            height: '100%',
            backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1F2937',
            border: (theme) => `1px solid ${theme.palette.mode === 'light' ? '#E5E7EB' : '#374151'}`,
            '& .MuiCard-root': {
              backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1F2937',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <PersonIcon sx={{ 
                  color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#F9FAFB',
                  mr: 1 
                }} />
                <Typography variant="h6" sx={{ 
                  color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                  fontWeight: 600 
                }}>
                  Profile Information
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Avatar sx={{ 
                  width: 80, 
                  height: 80, 
                  bgcolor: '#983744',
                  mr: 2,
                  fontSize: '2rem'
                }}>
                  {userProfile.name.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ 
                    color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                    fontWeight: 600 
                  }}>
                    {userProfile.name}
                  </Typography>
                  <Typography variant="body2" sx={{ 
                    color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF' 
                  }}>
                    {userProfile.email}
            </Typography>
                </Box>
              </Box>

              {isEditingProfile ? (
                <Box>
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={userProfile.name}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value }))}
                    sx={{ 
                      mb: 2,
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#374151',
                        color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                      },
                      '& .MuiInputLabel-root': {
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF',
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                      },
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, email: e.target.value }))}
                    sx={{ 
                      mb: 2,
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#374151',
                        color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                      },
                      '& .MuiInputLabel-root': {
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF',
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                      },
                    }}
                  />
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<CheckIcon />}
                      onClick={handleSaveProfile}
                      sx={{
                        bgcolor: '#983744',
                        color: 'white',
                        '&:hover': { bgcolor: '#7A2F3A' }
                      }}
                    >
                      Save
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CloseIcon />}
                      onClick={() => setIsEditingProfile(false)}
                      sx={{
                        borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                        color: (theme) => theme.palette.mode === 'light' ? '#374151' : '#F9FAFB',
                        '&:hover': {
                          borderColor: (theme) => theme.palette.mode === 'light' ? '#9CA3AF' : '#6B7280',
                          backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#374151',
                        }
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => setIsEditingProfile(true)}
                  sx={{ 
                    width: '100%',
                    borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                    color: (theme) => theme.palette.mode === 'light' ? '#374151' : '#F9FAFB',
                    '&:hover': {
                      borderColor: (theme) => theme.palette.mode === 'light' ? '#9CA3AF' : '#6B7280',
                      backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#374151',
                    }
                  }}
                >
                  Edit Profile
                </Button>
              )}
            </CardContent>
          </Card>
        </Box>

        {/* Security Section */}
        <Box sx={{ flex: 1 }}>
          <Card sx={{ 
            height: '100%',
            backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1F2937',
            border: (theme) => `1px solid ${theme.palette.mode === 'light' ? '#E5E7EB' : '#374151'}`,
            '& .MuiCard-root': {
              backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1F2937',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <LockIcon sx={{ 
                  color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#F9FAFB',
                  mr: 1 
                }} />
                <Typography variant="h6" sx={{ 
                  color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                  fontWeight: 600 
                }}>
                  Security
                </Typography>
              </Box>

              {isChangingPassword ? (
                <Box>
                  <TextField
                    fullWidth
                    label="Current Password"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    sx={{ 
                      mb: 2,
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#374151',
                        color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                      },
                      '& .MuiInputLabel-root': {
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF',
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                      },
                    }}
                  />
                  <TextField
                    fullWidth
                    label="New Password"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    sx={{ 
                      mb: 2,
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#374151',
                        color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                      },
                      '& .MuiInputLabel-root': {
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF',
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                      },
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Confirm New Password"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    sx={{ 
                      mb: 2,
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#374151',
                        color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                      },
                      '& .MuiInputLabel-root': {
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF',
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                      },
                    }}
                  />
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<CheckIcon />}
                      onClick={handleChangePassword}
                      sx={{
                        bgcolor: '#983744',
                        color: 'white',
                        '&:hover': { bgcolor: '#7A2F3A' }
                      }}
                    >
                      Change Password
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CloseIcon />}
                      onClick={() => setIsChangingPassword(false)}
                      sx={{
                        borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                        color: (theme) => theme.palette.mode === 'light' ? '#374151' : '#F9FAFB',
                        '&:hover': {
                          borderColor: (theme) => theme.palette.mode === 'light' ? '#9CA3AF' : '#6B7280',
                          backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#374151',
                        }
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Button
                  variant="outlined"
                  startIcon={<LockIcon />}
                  onClick={() => setIsChangingPassword(true)}
                  sx={{ 
                    width: '100%', 
                    mb: 2,
                    borderColor: (theme) => theme.palette.mode === 'light' ? '#D1D5DB' : '#4B5563',
                    color: (theme) => theme.palette.mode === 'light' ? '#374151' : '#F9FAFB',
                    '&:hover': {
                      borderColor: (theme) => theme.palette.mode === 'light' ? '#9CA3AF' : '#6B7280',
                      backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#374151',
                    }
                  }}
                >
                  Change Password
                </Button>
              )}

              <Button
                variant="contained"
                onClick={handleLogout}
                sx={{ 
                  width: '100%',
                  bgcolor: '#983744',
                  color: 'white',
                  '&:hover': { 
                    bgcolor: '#7A2F3A' 
                  }
                }}
              >
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box sx={{ mt: 3 }}>
        {/* Preferences Section */}
          <Card sx={{ 
            backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1F2937',
            border: (theme) => `1px solid ${theme.palette.mode === 'light' ? '#E5E7EB' : '#374151'}`,
            '& .MuiCard-root': {
              backgroundColor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1F2937',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <NotificationsIcon sx={{ 
                  color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#F9FAFB',
                  mr: 1 
                }} />
                <Typography variant="h6" sx={{ 
                  color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB',
                  fontWeight: 600 
                }}>
                  Preferences
                </Typography>
            </Box>

              <List>
                <ListItem>
                  <ListItemIcon>
                    {isDarkMode ? (
                      <DarkModeIcon sx={{ color: '#983744' }} />
                    ) : (
                      <LightModeIcon sx={{ color: '#983744' }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary="Theme"
                    secondary={isDarkMode ? 'Dark Mode' : 'Light Mode'}
                    primaryTypographyProps={{ 
                      sx: { color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB' }
                    }}
                    secondaryTypographyProps={{ 
                      sx: { color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF' }
                    }}
                  />
                  <ListItemSecondaryAction>
                <Switch
                  checked={isDarkMode}
                  onChange={handleThemeToggle}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: '#983744',
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: '#983744',
                        },
                      }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <NotificationsIcon sx={{ color: '#983744' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Push Notifications"
                    secondary="Receive notifications for calculations"
                    primaryTypographyProps={{ 
                      sx: { color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB' }
                    }}
                    secondaryTypographyProps={{ 
                      sx: { color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF' }
                    }}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.notifications}
                      onChange={(e) => setSettings(prev => ({ ...prev, notifications: e.target.checked }))}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: '#983744',
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: '#983744',
                        },
                      }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <EmailIcon sx={{ color: '#983744' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Email Notifications"
                    secondary="Receive email updates"
                    primaryTypographyProps={{ 
                      sx: { color: (theme) => theme.palette.mode === 'light' ? '#111827' : '#F9FAFB' }
                    }}
                    secondaryTypographyProps={{ 
                      sx: { color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF' }
                    }}
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.emailNotifications}
                      onChange={(e) => setSettings(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: '#983744',
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: '#983744',
                        },
                      }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </CardContent>
          </Card>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert 
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;
