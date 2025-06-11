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

const ResultCard: React.FC<ResultCardProps> = ({ input, headers, result, model }) => {
  // Single model
  if (model === 'black-scholes' || model === 'binomial' || model === 'monte-carlo') {
    return (
      <Box sx={{ mb: 3 }}>
        <Paper elevation={2} sx={{ p: 2 }}>
          <Typography variant="subtitle1" gutterBottom>Input Parameters</Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {headers.map((header, idx) => (
                  <TableRow key={header}>
                    <TableCell>{header}</TableCell>
                    <TableCell>{input[idx]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="subtitle1" sx={{ mt: 2 }}>Result</Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell>{key}</TableCell>
                    <TableCell>{typeof value === 'number' ? formatNumber(value) : String(value)}</TableCell>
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
        <Paper elevation={2} sx={{ p: 2 }}>
          <Typography variant="subtitle1" gutterBottom>Input Parameters</Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {headers.map((header, idx) => (
                  <TableRow key={header}>
                    <TableCell>{header}</TableCell>
                    <TableCell>{input[idx]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="subtitle1" sx={{ mt: 2 }}>Black-Scholes Result</Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result.black_scholes).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell>{key}</TableCell>
                    <TableCell>{typeof value === 'number' ? formatNumber(value) : String(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="subtitle1" sx={{ mt: 2 }}>Binomial Result</Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result.binomial).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell>{key}</TableCell>
                    <TableCell>{typeof value === 'number' ? formatNumber(value) : String(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="subtitle1" sx={{ mt: 2 }}>Monte Carlo Result</Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(result.monte_carlo).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell>{key}</TableCell>
                    <TableCell>{typeof value === 'number' ? formatNumber(value) : String(value)}</TableCell>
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