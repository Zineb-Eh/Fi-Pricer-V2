import React, { useState, useRef } from 'react';
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Paper,
  Link,
  Alert,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import { authApi } from '../services/api';

interface LoginProps {
  onLogin: () => void;
}

declare global {
  interface Window {
    grecaptcha: any;
  }
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(true); // Default: Demo mode enabled
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Check if admin login
      if (formData.username === 'admin' && formData.password === 'admin') {
        localStorage.setItem('token', 'admin-token');
        onLogin();
        navigate('/calculator');
        return;
      }

      // Regular user login
      await authApi.login({ 
        username: formData.username, 
        password: formData.password 
      });
      onLogin();
      navigate('/calculator');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed. Please check your username and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCaptchaChange = (value: string | null) => {
    setCaptchaValue(value);
    setError('');
  };

  const handleDemoModeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIsDemoMode(event.target.checked);
    if (event.target.checked) {
      setCaptchaValue('demo');
    } else {
      setCaptchaValue(null);
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh'
      }}
    >
      <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 400 }}>
        <Typography component="h1" variant="h5" align="center" gutterBottom>
          Login
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <TextField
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
          />
          <TextField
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
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={isDemoMode}
                onChange={handleDemoModeChange}
                name="demoMode"
                color="primary"
              />
            }
            label="Demo Mode (Skip Captcha)"
            sx={{ mt: 1 }}
          />

          {/* Only show captcha in non-demo mode */}
          {!isDemoMode && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey="YOUR_RECAPTCHA_SITE_KEY"
                onChange={handleCaptchaChange}
              />
            </Box>
          )}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={(!isDemoMode && !captchaValue) || loginAttempts >= 5 || loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>

          {loginAttempts >= 5 && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Too many failed attempts. Please try again later.
            </Alert>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
            <Link component={RouterLink} to="/register" variant="body2">
              Don't have an account? Register
            </Link>
            <Link component={RouterLink} to="/forgot-password" variant="body2">
              Forgot password?
            </Link>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login; 