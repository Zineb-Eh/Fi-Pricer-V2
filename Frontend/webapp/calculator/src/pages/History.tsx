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
} from '@mui/material';
import { getAllSimulationHistory, SimulationHistory } from '../services/api';

const History: React.FC = () => {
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
      <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
        Latest calculations
        </Typography>
        <Typography variant="body1" sx={{ color: '#ccc', mb: 4 }}>
          Find all of your old calculations in the history tab.
        </Typography>

        {/* History Table */}
        <TableContainer
          component={Paper}
          sx={{
            bgcolor: '#1a1a1a',
            border: '1px solid #333',
            '& .MuiTableCell-root': {
              borderColor: '#333',
              color: 'white',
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
                    <CircularProgress sx={{ color: '#ffb3b3' }} />
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ textAlign: 'center', py: 4 }}>
                    <Alert severity="error" sx={{ bgcolor: 'transparent', color: 'white' }}>
                      {error}
                    </Alert>
                  </TableCell>
                </TableRow>
              ) : historyData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ textAlign: 'center', py: 4, color: '#ccc' }}>
                    No calculation history found
                  </TableCell>
                </TableRow>
              ) : (
                historyData.map((row) => (
                  <TableRow key={row.id} sx={{ '&:hover': { bgcolor: '#333' } }}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.model_type}
                        size="small"
                        sx={{
                          bgcolor: '#333',
                          color: '#ffb3b3',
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
                          bgcolor: '#ffb3b3',
                          color: '#1a1a1a',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ color: '#ffb3b3', fontWeight: 'bold' }}>
                        {row.result?.price ? parseFloat(String(row.result.price)).toFixed(4) : 
                         row.result?.black_scholes?.price ? parseFloat(String(row.result.black_scholes.price)).toFixed(4) :
                         row.result?.binomial?.price ? parseFloat(String(row.result.binomial.price)).toFixed(4) :
                         row.result?.monte_carlo?.price ? parseFloat(String(row.result.monte_carlo.price)).toFixed(4) : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ color: '#ccc', fontSize: '0.875rem' }}>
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
