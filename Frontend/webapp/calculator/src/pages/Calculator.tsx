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

const Calculator: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
          Welcome!
          </Typography>
        <Typography variant="h6" sx={{ color: '#ccc', mb: 4 }}>
          The Devoteam tool for calculating the theoretical price of European options.
          </Typography>
  
        {/* Calculator Cards */}
        <Box sx={{ display: 'flex', gap: 3, mb: 4 }}>
          <Card
            sx={{
              flex: 1,
              bgcolor: '#1a1a1a',
              border: '1px solid #333',
              '&:hover': { borderColor: '#ffb3b3' },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ color: 'white', mb: 2, fontWeight: 'bold' }}>
                Single Calculator
              </Typography>
              <Typography variant="body1" sx={{ color: '#ccc', mb: 3 }}>
                To calculate a single stock option at a time
              </Typography>
            <Button
              variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  bgcolor: '#ffb3b3',
                  color: '#1a1a1a',
                  fontWeight: 'bold',
                  '&:hover': { bgcolor: '#ff9c9c' },
                }}
                onClick={() => navigate('/single-calculator')}
              >
                Tester
            </Button>
            </CardContent>
          </Card>

          <Card
            sx={{
              flex: 1,
              bgcolor: '#1a1a1a',
              border: '1px solid #333',
              '&:hover': { borderColor: '#ffb3b3' },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ color: 'white', mb: 2, fontWeight: 'bold' }}>
                Batch Calculator
              </Typography>
              <Typography variant="body1" sx={{ color: '#ccc', mb: 3 }}>
                To calculate multiple stock options at the same time
              </Typography>
            <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  bgcolor: '#ffb3b3',
                  color: '#1a1a1a',
                  fontWeight: 'bold',
                  '&:hover': { bgcolor: '#ff9c9c' },
                }}
              onClick={() => navigate('/batch-calculator')}
            >
                Tester
            </Button>
            </CardContent>
          </Card>
          </Box>
  
        {/* Learn More Card */}
        <Card
          sx={{
            maxWidth: 400,
            bgcolor: '#1a1a1a',
            border: '1px solid #333',
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ color: 'white', mb: 2, fontWeight: 'bold' }}>
              Want to learn more?
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[1, 2, 3].map((i) => (
                <Button
                  key={i}
                  startIcon={<LinkIcon />}
                  sx={{
                    justifyContent: 'flex-start',
                    color: '#ffb3b3',
                    textTransform: 'none',
                    '&:hover': { bgcolor: 'rgba(255, 179, 179, 0.1)' },
                  }}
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