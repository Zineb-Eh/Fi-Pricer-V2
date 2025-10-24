import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  useTheme
} from '@mui/material';
import { getAllSimulationHistory, SimulationHistory } from '../services/api';

const History: React.FC = () => {
  const theme = useTheme();
  const [historyData, setHistoryData] = useState<SimulationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistoryData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllSimulationHistory();
      console.log('Fetched data:', data); // Debug log
      if (data.length > 0) {
        console.log('First record structure:', data[0]); // Debug first record
      }
      setHistoryData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch history data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ 
        color: (theme) => theme.palette.mode === 'light' ? '#111827' : 'white', 
        fontWeight: 'bold', 
        mb: 1 
      }}>
        Latest calculations
        </Typography>
        <Typography variant="body1" sx={{ 
          color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#ccc', 
          mb: 4 
        }}>
          Find all of your old calculations in the history tab.
        </Typography>

        {/* History Table */}
        <TableContainer
          component={Paper}
          sx={{
            bgcolor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1a1a1a',
            border: (theme) => `1px solid ${theme.palette.mode === 'light' ? '#E5E7EB' : '#333'}`,
            '& .MuiTableCell-root': {
              borderColor: (theme) => theme.palette.mode === 'light' ? '#E5E7EB' : '#333',
              color: (theme) => theme.palette.mode === 'light' ? '#111827' : 'white',
            },
          }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Model Type</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Date & heure</TableCell>
                <TableCell>Underlying Price (S)</TableCell>
                <TableCell>Strike Price (K)</TableCell>
                <TableCell>Time to Maturity (T) in years*</TableCell>
                <TableCell>Risk-free Rate (r)</TableCell>
                <TableCell>Volatility (σ)</TableCell>
                <TableCell>Currency</TableCell>
                <TableCell>Option Price</TableCell>
                <TableCell>Label</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress sx={{ color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3' }} />
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ textAlign: 'center', py: 4 }}>
                    <Alert severity="error" sx={{ 
                      bgcolor: 'transparent', 
                      color: (theme) => theme.palette.mode === 'light' ? '#DC2626' : 'white' 
                    }}>
                      {error}
                    </Alert>
                  </TableCell>
                </TableRow>
              ) : historyData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ 
                    textAlign: 'center', 
                    py: 4, 
                    color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#ccc' 
                  }}>
                    No calculation history found
                  </TableCell>
                </TableRow>
              ) : (
                historyData.map((row) => (
                  <TableRow key={row.id} sx={{ 
                    '&:hover': { 
                      bgcolor: (theme) => theme.palette.mode === 'light' ? '#F3F4F6' : '#333' 
                    } 
                  }}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.model_type}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3',
                          color: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#1a1a1a',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.input_params?.option_type?.toUpperCase() || 'N/A'}
                        size="small"
                        sx={{
                          bgcolor: row.input_params?.option_type === 'call' ? '#4caf50' : '#f44336',
                          color: 'white',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>{formatDate(row.created_at)}</TableCell>
                    <TableCell>{row.input_params?.S || row.input_params?.underlying_price || 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.K || row.input_params?.strike_price || 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.T || row.input_params?.maturity || 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.r ? (parseFloat(String(row.input_params.r)) * 100).toFixed(2) + '%' : 
                               row.input_params?.risk_free_rate ? (row.input_params.risk_free_rate * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.sigma ? (parseFloat(String(row.input_params.sigma)) * 100).toFixed(2) + '%' : 
                               row.input_params?.volatility ? (row.input_params.volatility * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.input_params?.currency || 'N/A'}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3',
                          color: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#1a1a1a',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ 
                        color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3', 
                        fontWeight: 'bold' 
                      }}>
                        {(() => {
                          // Debug: log the result structure
                          console.log('Row result:', row.result);
                          console.log('Row model_type:', row.model_type);
                          
                          if (row.result?.price) {
                            return parseFloat(String(row.result.price)).toFixed(4);
                          } else if (row.result?.black_scholes?.price) {
                            return parseFloat(String(row.result.black_scholes.price)).toFixed(4);
                          } else if (row.result?.binomial?.price) {
                            return parseFloat(String(row.result.binomial.price)).toFixed(4);
                          } else if (row.result?.monte_carlo?.price) {
                            return parseFloat(String(row.result.monte_carlo.price)).toFixed(4);
                          } else {
                            return 'N/A';
                          }
                        })()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ 
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#ccc', 
                        fontSize: '0.875rem' 
                      }}>
                        {row.input_params?.underlying_name && row.input_params?.underlying_isin 
                          ? `${row.input_params.underlying_name} (${row.input_params.underlying_isin})`
                          : row.label || '-'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
  );
};

export default History;
