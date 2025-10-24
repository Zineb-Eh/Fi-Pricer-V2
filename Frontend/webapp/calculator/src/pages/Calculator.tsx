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
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

const Calculator: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  return (
    <Box className="page-container calculator-page" sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" className="welcome-text" sx={{ mb: 1 }}>
          Welcome!
        </Typography>
        <Typography variant="h6" className="text-secondary" sx={{ mb: 4 }}>
          The Devoteam tool for calculating the theoretical price of European options.
        </Typography>
  
        {/* Calculator Cards */}
        <Box sx={{ display: 'flex', gap: 3, mb: 4 }}>
          <Card className="card" sx={{ flex: 1 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" className="text-primary" sx={{ mb: 2, fontWeight: 'bold' }}>
                Single Calculator
              </Typography>
              <Typography variant="body1" className="text-secondary" sx={{ mb: 3 }}>
                To calculate a single stock option at a time
              </Typography>
              <Button
                className="button-primary"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/single-calculator')}
              >
                Tester
              </Button>
            </CardContent>
          </Card>

          <Card className="card" sx={{ flex: 1 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" className="text-primary" sx={{ mb: 2, fontWeight: 'bold' }}>
                Batch Calculator
              </Typography>
              <Typography variant="body1" className="text-secondary" sx={{ mb: 3 }}>
                To calculate multiple stock options at the same time
              </Typography>
              <Button
                className="button-primary"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/batch-calculator')}
              >
                Tester
              </Button>
            </CardContent>
          </Card>
        </Box>
  
        {/* Learn More Card */}
        <Card className="card" sx={{ maxWidth: 400 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" className="text-primary" sx={{ mb: 2, fontWeight: 'bold' }}>
              Want to learn more?
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[1, 2, 3].map((i) => (
                <Button
                  key={i}
                  className="button-outlined"
                  startIcon={<LinkIcon />}
                  sx={{ justifyContent: 'flex-start' }}
                >
                  Learn about stock projection
                </Button>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};  

export default Calculator; 