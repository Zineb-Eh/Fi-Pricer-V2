import React from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';

interface ResultCardProps {
  input: any;
  headers: string[];
  result: any;
  model: string;
}

const formatNumber = (num: number | null | undefined): string => {
  return typeof num === 'number' && !isNaN(num) ? num.toFixed(6) : '-';
};

const colorMap: Record<string, string> = {
  'black-scholes': '#1976d2',
  'binomial': '#43a047',
  'monte-carlo': '#ff9800',
  'all': '#607d8b',
};

const ResultCard: React.FC<ResultCardProps> = ({ input, headers, result, model }) => {
  // Single model
  if (model === 'black-scholes' || model === 'binomial' || model === 'monte-carlo') {
    return (
      <Box sx={{ mb: 3 }}>
        <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, boxShadow: 2, borderLeft: `6px solid ${colorMap[model]}` }}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ color: colorMap[model], mb: 1, letterSpacing: 1, textTransform: 'uppercase' }} gutterBottom>
            {model.replace('-', ' ')}
          </Typography>
          <Typography variant="body2" fontWeight="bold" sx={{ borderLeft: '4px solid #1976d2', pl: 1, mb: 1 }}>
            Input Parameters
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {headers.map((header, idx) => (
                  <TableRow key={header}>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#607d8b', width: 120, bgcolor: '#f0f4f8', borderRadius: 1 }}>{header}</TableCell>
                    <TableCell align="left" sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd', borderRadius: 1 }}>{String(input[idx])}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="body2" fontWeight="bold" sx={{ borderLeft: '4px solid #43a047', pl: 1, mt: 2, mb: 1 }}>
            Result
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell align="right" sx={{ color: 'text.secondary', width: 100, fontWeight: 500 }}>{key}</TableCell>
                    <TableCell align="left" sx={{ fontFamily: 'monospace', color: '#263238' }}>{typeof value === 'number' ? Number(value).toFixed(4) : String(value).length > 18 ? String(value).slice(0, 16) + '…' : String(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    );
  }
  // ALL model
  if (model === 'all' && result.black_scholes && result.binomial && result.monte_carlo) {
    return (
      <Box sx={{ mb: 3 }}>
        <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, boxShadow: 2, borderLeft: '6px solid #607d8b' }}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#607d8b', mb: 1, letterSpacing: 1, textTransform: 'uppercase' }} gutterBottom>
            ALL MODELS
          </Typography>
          <Typography variant="body2" fontWeight="bold" sx={{ borderLeft: '4px solid #1976d2', pl: 1, mb: 1 }}>
            Input Parameters
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {headers.map((header, idx) => (
                  <TableRow key={header}>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#607d8b', width: 120, bgcolor: '#f0f4f8', borderRadius: 1 }}>{header}</TableCell>
                    <TableCell align="left" sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd', borderRadius: 1 }}>{String(input[idx])}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {/* Black-Scholes */}
          <Typography variant="body2" fontWeight="bold" sx={{ borderLeft: '4px solid #1976d2', pl: 1, mt: 2, mb: 1 }}>
            Black-Scholes Result
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result.black_scholes).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell align="right" sx={{ color: 'text.secondary', width: 100, fontWeight: 500 }}>{key}</TableCell>
                    <TableCell align="left" sx={{ fontFamily: 'monospace', color: '#263238' }}>{typeof value === 'number' ? Number(value).toFixed(4) : String(value).length > 18 ? String(value).slice(0, 16) + '…' : String(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {/* Binomial */}
          <Typography variant="body2" fontWeight="bold" sx={{ borderLeft: '4px solid #43a047', pl: 1, mt: 2, mb: 1 }}>
            Binomial Result
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result.binomial).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell align="right" sx={{ color: 'text.secondary', width: 100, fontWeight: 500 }}>{key}</TableCell>
                    <TableCell align="left" sx={{ fontFamily: 'monospace', color: '#263238' }}>{typeof value === 'number' ? Number(value).toFixed(4) : String(value).length > 18 ? String(value).slice(0, 16) + '…' : String(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {/* Monte Carlo */}
          <Typography variant="body2" fontWeight="bold" sx={{ borderLeft: '4px solid #ff9800', pl: 1, mt: 2, mb: 1 }}>
            Monte Carlo Result
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result.monte_carlo).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell align="right" sx={{ color: 'text.secondary', width: 100, fontWeight: 500 }}>{key}</TableCell>
                    <TableCell align="left" sx={{ fontFamily: 'monospace', color: '#263238' }}>{typeof value === 'number' ? Number(value).toFixed(4) : String(value).length > 18 ? String(value).slice(0, 16) + '…' : String(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    );
  }
  return null;
};

export default ResultCard; 