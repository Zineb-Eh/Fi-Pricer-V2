import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
} from '@mui/material';
import {
  ArrowForward as ArrowForwardIcon,
  Link as LinkIcon,
  Palette as PaletteIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

const CalculatorDemo: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  return (
    <Box className="page-container" sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header avec toggle de thème */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" className="text-primary" sx={{ fontWeight: 'bold' }}>
          Fi-Pricer Calculator
        </Typography>
        <Button
          onClick={toggleTheme}
          startIcon={<PaletteIcon />}
          className="button-outlined"
          sx={{ minWidth: 'auto' }}
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </Button>
      </Box>

      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" className="welcome-text" sx={{ mb: 1 }}>
          Welcome!
        </Typography>
        <Typography variant="h6" className="text-secondary" sx={{ mb: 4 }}>
          The Devoteam tool for calculating the theoretical price of European options.
        </Typography>
  
        {/* Calculator Cards */}
        <Box sx={{ display: 'flex', gap: 3, mb: 4, flexDirection: { xs: 'column', md: 'row' } }}>
          <Box sx={{ flex: 1 }}>
            <Card className="card" sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h5" className="text-primary" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Single Calculator
                </Typography>
                <Typography variant="body1" className="text-secondary" sx={{ mb: 3, flexGrow: 1 }}>
                  To calculate a single stock option at a time
                </Typography>
                <Button
                  className="button-primary"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/single-calculator')}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Tester
                </Button>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Card className="card" sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h5" className="text-primary" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Batch Calculator
                </Typography>
                <Typography variant="body1" className="text-secondary" sx={{ mb: 3, flexGrow: 1 }}>
                  To calculate multiple stock options at the same time
                </Typography>
                <Button
                  className="button-primary"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/batch-calculator')}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Tester
                </Button>
              </CardContent>
            </Card>
          </Box>
        </Box>
  
        {/* Learn More Card */}
        <Card className="card" sx={{ maxWidth: 500 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" className="text-primary" sx={{ mb: 2, fontWeight: 'bold' }}>
              Want to learn more?
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                'Learn about stock projection',
                'Learn about option pricing models',
                'Learn about risk management'
              ].map((text, i) => (
                <Button
                  key={i}
                  className="button-outlined"
                  startIcon={<LinkIcon />}
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {text}
                </Button>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Style Demo Section */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" className="text-primary" sx={{ mb: 3, fontWeight: 'bold' }}>
          Style Demo - Light Mode
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
          <Box sx={{ flex: 1 }}>
            <Card className="card">
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" className="text-primary" sx={{ mb: 2 }}>
                  Colors Preview
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ p: 1, backgroundColor: 'var(--md-sys-color-primary)', color: 'var(--md-sys-color-on-primary)', borderRadius: 1, fontSize: '0.8rem' }}>
                    Primary: #ba1537
                  </Box>
                  <Box sx={{ p: 1, backgroundColor: 'var(--md-sys-color-secondary)', color: 'var(--md-sys-color-on-secondary-container)', borderRadius: 1, fontSize: '0.8rem' }}>
                    Secondary: #fca2ae
                  </Box>
                  <Box sx={{ p: 1, backgroundColor: 'var(--md-sys-color-tertiary)', color: 'var(--md-sys-color-on-tertiary)', borderRadius: 1, fontSize: '0.8rem' }}>
                    Tertiary: #4a8cca
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Card className="card">
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" className="text-primary" sx={{ mb: 2 }}>
                  Button Styles
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Button className="button-primary" fullWidth>
                    Primary Button
                  </Button>
                  <Button className="button-outlined" fullWidth>
                    Outlined Button
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Card className="card">
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" className="text-primary" sx={{ mb: 2 }}>
                  Text Styles
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography className="text-primary">
                    Primary Text
                  </Typography>
                  <Typography className="text-secondary">
                    Secondary Text
                  </Typography>
                  <Typography className="text-tertiary">
                    Tertiary Text
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CalculatorDemo;
