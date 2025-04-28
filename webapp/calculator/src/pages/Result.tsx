import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';

interface ResultState {
  result: number;
  optionType: 'call' | 'put';
  pricingModel: string;
  currency: string;
  S: string;
  K: string;
  T: string;
  r: string;
  sigma: string;
}

const Result: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ResultState | null;

  const handleBack = () => {
    navigate('/calculator');
  };

  if (!state?.result) {
    return (
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h6" color="error">
            No calculation result available
          </Typography>
          <Button variant="contained" onClick={handleBack} sx={{ mt: 2 }}>
            Back to Calculator
          </Button>
        </Paper>
      </Box>
    );
  }

  const getParameterLabel = (key: string): string => {
    const labels: Record<string, string> = {
      S: 'Underlying Price (S)',
      K: 'Strike Price (K)',
      T: 'Time to Maturity (T)',
      r: 'Risk-free Rate (r)',
      sigma: 'Volatility (σ)',
      optionType: 'Option Type',
      pricingModel: 'Pricing Model',
      currency: 'Currency',
      result: 'Option Price'
    };
    return labels[key] || key;
  };

  const formatValue = (key: string, value: string | number): string => {
    switch (key) {
      case 'r':
      case 'sigma':
        return `${(Number(value) * 100).toFixed(2)}%`;
      case 'T':
        return `${value} years (${Math.round(Number(value) * 365)} days)`;
      case 'result':
        return `${Number(value).toFixed(4)} ${state.currency}`;
      default:
        return String(value);
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography component="h1" variant="h5" align="center" gutterBottom>
          Calculation Result
        </Typography>

        <TableContainer component={Paper} sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Parameter</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Value</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>Option Price</TableCell>
                <TableCell sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                  {formatValue('result', state.result)}
                </TableCell>
              </TableRow>
              {Object.entries(state).map(([key, value]) => (
                key !== 'result' && (
                  <TableRow key={key}>
                    <TableCell>{getParameterLabel(key)}</TableCell>
                    <TableCell>{formatValue(key, value)}</TableCell>
                  </TableRow>
                )
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
          <Button variant="contained" onClick={handleBack}>
            Back to Calculator
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default Result; 