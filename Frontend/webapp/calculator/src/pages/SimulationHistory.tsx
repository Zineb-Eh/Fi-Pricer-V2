import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  AppBar,
  Toolbar,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableHead,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend
} from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartTooltip, Legend);

const SimulationHistory: React.FC = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [viewRow, setViewRow] = useState<any | null>(null);
  const [showErrorPlot, setShowErrorPlot] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await api.get('/calculator/simulation-history');
      setHistory(Array.isArray(resp.data) ? resp.data : []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch simulation history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/calculator/simulation-history/${id}`);
      setHistory(h => h.filter(item => item.id !== id));
      setDeleteId(null);
    } catch (err: any) {
      setError(err.message || 'Delete failed');
    }
  };

  // Add recursive rendering function
  const renderValue = (value: any) => {
    if (value && typeof value === 'object') {
      return (
        <Table size="small" sx={{ mb: 1, ml: 2, background: '#fafafa' }}>
          <TableBody>
            {Object.entries(value).map(([k, v]) => (
              <TableRow key={k}>
                <TableCell>{k}</TableCell>
                <TableCell>{renderValue(v)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    }
    return String(value);
  };

  return (
    <Box>
      <AppBar position="static" color="primary">
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6" component="div">
            Simulation History
          </Typography>
          <IconButton color="inherit" onClick={handleLogout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Box sx={{ maxWidth: 900, mx: 'auto', mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, justifyContent: 'space-between' }}>
            <Typography variant="h6">All Simulations</Typography>
            <Button variant="outlined" onClick={() => navigate('/calculator')}>Back</Button>
          </Box>
          {loading && <Typography>Loading...</Typography>}
          {error && <Typography color="error">{error}</Typography>}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Time</TableCell>
                <TableCell>Model</TableCell>
                <TableCell>Underlying Price</TableCell>
                <TableCell>Strike Price</TableCell>
                <TableCell>Maturity</TableCell>
                <TableCell>Risk-free Rate</TableCell>
                <TableCell>Volatility</TableCell>
                <TableCell>Action</TableCell>
                <TableCell>View</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((row) => {
                const params = row.input_params || {};
                return (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.created_at ? new Date(row.created_at).toLocaleString() : '-'}</TableCell>
                    <TableCell>{row.model_type}</TableCell>
                    <TableCell>{params.S ?? params.underlying_price ?? '-'}</TableCell>
                    <TableCell>{params.K ?? params.strike_price ?? '-'}</TableCell>
                    <TableCell>{params.T ?? params.maturity ?? '-'}</TableCell>
                    <TableCell>{params.r ?? params.risk_free_rate ?? '-'}</TableCell>
                    <TableCell>{params.sigma ?? params.volatility ?? '-'}</TableCell>
                    <TableCell>
                      <IconButton color="error" onClick={() => setDeleteId(row.id)}><DeleteIcon /></IconButton>
                    </TableCell>
                    <TableCell>
                      <IconButton color="primary" onClick={() => setViewRow(row)}><VisibilityIcon /></IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      </Box>
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Simulation</DialogTitle>
        <DialogContent>Are you sure you want to delete this simulation record?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button color="error" onClick={() => deleteId && handleDelete(deleteId)}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog open={!!viewRow} onClose={() => setViewRow(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontSize: 22, letterSpacing: 1, bgcolor: '#f4f7fa', borderBottom: '1px solid #e0e3e7' }}>
          Simulation Details
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 1, sm: 4 }, bgcolor: '#f8fafc' }}>
          {viewRow && (
            <>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ borderLeft: '4px solid #1976d2', pl: 1, mb: 2 }}>
                Input Parameters
              </Typography>
              <Paper variant="outlined" sx={{ mb: 4, p: 2, bgcolor: '#f4f7fa', borderRadius: 3, boxShadow: 0 }}>
                <Table size="small">
                  <TableBody>
                    {Object.entries(viewRow.input_params || {}).map(([key, value]) => (
                      <TableRow key={key}>
                        <TableCell align="right" sx={{ fontWeight: 600, color: '#607d8b', width: 160, bgcolor: '#f0f4f8', borderRadius: 1 }}>{key}</TableCell>
                        <TableCell align="left" sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd', borderRadius: 1 }}>{String(value)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ borderLeft: '4px solid #43a047', pl: 1, mb: 2 }}>
                Result
              </Typography>
              <Box>
                {/* Handle single model case */}
                {viewRow.model_type !== 'All' && viewRow.result && (
                  <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 3, boxShadow: 2, borderLeft: `6px solid ${viewRow.model_type === 'BlackScholes' ? '#1976d2' : viewRow.model_type === 'Binomial' ? '#43a047' : '#ff9800'}` }}>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: viewRow.model_type === 'BlackScholes' ? '#1976d2' : viewRow.model_type === 'Binomial' ? '#43a047' : '#ff9800', mb: 1, letterSpacing: 1 }}>
                      {viewRow.model_type.replace(/([A-Z])/g, ' $1').trim().toUpperCase()}
                    </Typography>
                    <Table size="small">
                      <TableBody>
                        {Object.entries(viewRow.result).map(([k, v]) => (
                          <TableRow key={k}>
                            <TableCell align="right" sx={{ color: 'text.secondary', width: 120, fontWeight: 500 }}>{k}</TableCell>
                            <TableCell align="left" sx={{ fontFamily: 'monospace', color: '#263238' }}>
                              {typeof v === 'number' ? v.toFixed(4) : String(v).length > 18 ? String(v).slice(0, 16) + '…' : String(v)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Paper>
                )}
                {/* Handle All model case */}
                {viewRow.model_type === 'All' && ['black_scholes', 'binomial', 'monte_carlo'].map((model, idx) => (
                  viewRow.result && viewRow.result[model] && (
                    <Paper key={model} variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 3, boxShadow: 2, borderLeft: `6px solid ${idx === 0 ? '#1976d2' : idx === 1 ? '#43a047' : '#ff9800'}` }}>
                      <Typography variant="subtitle1" fontWeight="bold" sx={{ color: idx === 0 ? '#1976d2' : idx === 1 ? '#43a047' : '#ff9800', mb: 1, letterSpacing: 1 }}>
                        {model.replace('_', ' ').toUpperCase()}
                      </Typography>
                      <Table size="small">
                        <TableBody>
                          {Object.entries(viewRow.result[model]).map(([k, v]) => (
                            <TableRow key={k}>
                              <TableCell align="right" sx={{ color: 'text.secondary', width: 120, fontWeight: 500 }}>{k}</TableCell>
                              <TableCell align="left" sx={{ fontFamily: 'monospace', color: '#263238' }}>
                                {typeof v === 'number' ? v.toFixed(4) : String(v).length > 18 ? String(v).slice(0, 16) + '…' : String(v)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Paper>
                  )
                ))}
              </Box>
              {/* Error Plot button - Only show for All model */}
              {viewRow.model_type === 'All' && viewRow.result && viewRow.result.black_scholes && viewRow.result.binomial && viewRow.result.monte_carlo && (
                <Button
                  variant="contained"
                  color="primary"
                  sx={{ mt: 2, borderRadius: 3, boxShadow: 3, fontWeight: 700, background: 'linear-gradient(90deg, #1976d2 0%, #43a047 100%)', letterSpacing: 1, px: 4, py: 1.2, '&:hover': { background: 'linear-gradient(90deg, #1565c0 0%, #388e3c 100%)' } }}
                  onClick={() => setShowErrorPlot(true)}
                >
                  Show Error Plot
                </Button>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ pr: 4, pb: 2, justifyContent: 'flex-end' }}>
          <Button onClick={() => setViewRow(null)} sx={{ borderRadius: 2, fontWeight: 600, px: 3 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
      {/* Error Plot Dialog - Render independently to avoid nesting issues */}
      {viewRow && viewRow.result && viewRow.result.black_scholes && viewRow.result.binomial && viewRow.result.monte_carlo && (
        <Dialog open={showErrorPlot} onClose={() => setShowErrorPlot(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Error Plot (Relative Error vs Black-Scholes)</DialogTitle>
          <DialogContent>
            {/* Calculate relative errors */}
            {(() => {
              const bs = viewRow.result.black_scholes.price;
              const bin = viewRow.result.binomial.price;
              const mc = viewRow.result.monte_carlo.price;
              const relErr = (a: number, b: number) => Math.abs(a - b) / (Math.abs(b) + 1e-8);
              const data = {
                labels: ['Binomial', 'Monte Carlo'],
                datasets: [
                  {
                    label: 'Relative Error',
                    data: [relErr(bin, bs), relErr(mc, bs)],
                    backgroundColor: ['#1976d2', '#43a047']
                  }
                ]
              };
              return <Bar data={data} options={{
                responsive: true,
                plugins: { legend: { display: false }, title: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { callback: function(tickValue: number | string) { const value = Number(tickValue); return (value * 100).toFixed(2) + '%'; } } } }
              }} />;
            })()}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowErrorPlot(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default SimulationHistory; 