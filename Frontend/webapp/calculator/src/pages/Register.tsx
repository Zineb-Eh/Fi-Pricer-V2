import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Link,
  Alert
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import AuthLayout from '../components/AuthLayout';
import AuthTextField from '../components/AuthTextField';
import { useTheme } from '../contexts/ThemeContext';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const getThemeColors = () => {
    if (theme === 'light') {
      return {
        textColor: '#666666',
        linkColor: '#1976d2',
      };
    }
    return {
      textColor: 'rgba(255,255,255,0.8)',
      linkColor: '#ffb3b3',
    };
  };

  const colors = getThemeColors();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await authApi.register({
        email: formData.email,
        username: formData.username,
        password: formData.password,
      });
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === 'string'
          ? detail
          : 'Registration failed. Please verify the information entered.'
      );
    } finally {
      setLoading(false);
    }
  };

  const form = (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <AuthTextField
        margin="normal"
        required
        fullWidth
        id="email"
        label="E-mail *"
        name="email"
        autoComplete="email"
        autoFocus
        value={formData.email}
        onChange={handleChange}
        placeholder="Placeholder"
      />

      <AuthTextField
        margin="normal"
        required
        fullWidth
        id="username"
        label="Username *"
        name="username"
        autoComplete="username"
        value={formData.username}
        onChange={handleChange}
        placeholder="Placeholder"
      />

      <AuthTextField
        margin="normal"
        required
        fullWidth
        name="password"
        label="Password *"
        type="password"
        id="password"
        autoComplete="new-password"
        value={formData.password}
        onChange={handleChange}
        placeholder="Placeholder"
      />

      <AuthTextField
        margin="normal"
        required
        fullWidth
        name="confirmPassword"
        label="Confirm Password *"
        type="password"
        id="confirmPassword"
        autoComplete="new-password"
        value={formData.confirmPassword}
        onChange={handleChange}
        placeholder="Placeholder"
      />

      <Button
        type="submit"
        fullWidth
        variant="contained"
        sx={{
          mt: 4,
          mb: 2,
          py: 1.6,
          borderRadius: 6,
          backgroundColor: '#ffb3b3',
          color: '#3b1a1a',
          fontWeight: 800,
          fontSize: 18,
          letterSpacing: 0.2,
          '&:hover': { backgroundColor: '#ff9c9c' }
        }}
        disabled={loading}
      >
        {loading ? 'Registering...' : 'Register'}
      </Button>
    </Box>
  );

  const footer = (
    <Box sx={{ textAlign: 'center', color: colors.textColor }}>
      <Link component={RouterLink} to="/login" variant="body2" sx={{ color: colors.linkColor }}>
        Already have an account? <strong>Log in</strong>
      </Link>
    </Box>
  );

  return (
    <AuthLayout
      title="Welcome !"
      subtitle="Sign in to start your stock projection."
      form={form}
      footer={footer}
    />
  );
};

export default Register;
