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

const SimulationHistory: React.FC = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [viewRow, setViewRow] = useState<any | null>(null);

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
    navigate('/login');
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
        <DialogTitle>Simulation Details</DialogTitle>
        <DialogContent>
          {viewRow && (
            <>
              <Typography variant="subtitle1" sx={{ mt: 1 }}>Input Parameters</Typography>
              <Table size="small">
                <TableBody>
                  {Object.entries(viewRow.input_params || {}).map(([key, value]) => (
                    <TableRow key={key}>
                      <TableCell>{key}</TableCell>
                      <TableCell>{String(value)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Typography variant="subtitle1" sx={{ mt: 2 }}>Result</Typography>
              <Table size="small">
                <TableBody>
                  {Object.entries(viewRow.result || {}).map(([key, value]) => (
                    <TableRow key={key}>
                      <TableCell>{key}</TableCell>
                      <TableCell>{String(value)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewRow(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SimulationHistory; 