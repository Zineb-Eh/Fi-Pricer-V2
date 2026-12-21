import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Alert,
  Link,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import AuthLayout from '../components/AuthLayout';
import AuthTextField from '../components/AuthTextField';
import { useTheme } from '../contexts/ThemeContext';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const getThemeColors = () => {
    if (theme === 'light') {
      return {
        textColor: '#666666',
        linkColor: '#1976d2',
        checkboxColor: '#666666',
        checkboxCheckedColor: '#1976d2',
        buttonBg: '#d32f2f',
        buttonHoverBg: '#b71c1c',
        buttonTextColor: '#ffffff',
      };
    }
    return {
      textColor: 'rgba(255,255,255,0.8)',
      linkColor: '#ffb3b3',
      checkboxColor: '#ffffff',
      checkboxCheckedColor: '#ffb3b3',
      buttonBg: '#ffb3b3',
      buttonHoverBg: '#ff9c9c',
      buttonTextColor: '#3b1a1a',
    };
  };

  const colors = getThemeColors();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');
    try {
      await authApi.login({ 
        username: formData.username, 
        password: formData.password 
      });
      onLogin();
      navigate('/home');
    } catch (err: any) {
      console.error('Login failed', err);
      const detail = err?.response?.data?.detail;
      setLoginError(
        typeof detail === 'string'
          ? detail
          : 'Unable to connect. Please verify your username or email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const form = (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
      <AuthTextField
        margin="normal"
        required
        fullWidth
        id="username"
        label="Username"
        name="username"
        autoComplete="username"
        autoFocus
        value={formData.username}
        onChange={handleChange}
        placeholder="Placeholder"
      />

      <AuthTextField
        margin="normal"
        required
        fullWidth
        name="password"
        label="Password"
        type="password"
        id="password"
        autoComplete="current-password"
        value={formData.password}
        onChange={handleChange}
        placeholder="Placeholder"
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
        <FormControlLabel
          control={
            <Checkbox
              sx={{
                color: colors.checkboxColor,
                '&.Mui-checked': {
                  color: colors.checkboxCheckedColor,
                },
              }}
            />
          }
          label="Remember me"
          sx={{ color: colors.textColor }}
        />

        <Link component={RouterLink} to="/forgot-password" variant="body2" sx={{ color: colors.linkColor }}>
          Forgot password?
        </Link>
      </Box>

      <Button
        type="submit"
        fullWidth
        variant="contained"
        sx={{
          mt: 4,
          mb: 2,
          py: 1.6,
          borderRadius: 6,
          backgroundColor: colors.buttonBg,
          color: colors.buttonTextColor,
          fontWeight: 800,
          fontSize: 18,
          letterSpacing: 0.2,
          '&:hover': { backgroundColor: colors.buttonHoverBg }
        }}
        disabled={loading}
      >
        {loading ? 'Logging in...' : 'Log in'}
      </Button>

      {loginError && (
        <Alert severity="error" sx={{ mt: 1.5, borderRadius: 2 }}>
          {loginError}
        </Alert>
      )}
    </Box>
  );

  const footer = (
    <Box sx={{ textAlign: 'center', color: colors.textColor }}>
      Don't have an account ?{' '}
      <Link component={RouterLink} to="/register" variant="body2" sx={{ color: colors.linkColor, fontWeight: 600 }}>
        Register
      </Link>
    </Box>
  );

  return (
    <AuthLayout
      title="Welcome back !"
      subtitle="Log in to start your stock projection."
      form={form}
      footer={footer}
    />
  );
};

export default Login;
