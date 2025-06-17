import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  AppBar,
  Toolbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableHead
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import HistoryIcon from '@mui/icons-material/History';
import { useNavigate } from 'react-router-dom';
import { batchCalculateOption, BatchOptionInput } from '../services/api';
import ResultCard from './ResultCard';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import api from '../services/api';

const BatchCalculator: React.FC = () => {
  const navigate = useNavigate();
  const [pricingModel, setPricingModel] = useState('black-scholes');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileData, setFileData] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [batchResult, setBatchResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [saveToSimulation, setSaveToSimulation] = useState(false);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
      // Parse CSV file
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) {
          // Parse CSV to array
          const rows = text.split(/\r?\n/).filter(line => line.trim().length > 0);
          const data = rows.map(row => row.split(','));
          setFileData(data as any[]);
        }
      };
      reader.readAsText(e.target.files[0]);
      e.target.value = '';
    } else {
      setFileName(null);
      setFileData([]);
    }
  };

  const handleDeleteFile = () => {
    setFileName(null);
    setFileData([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Handle logout (placeholder)
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Validate data for each row
  const validateData = (data: any[]): string[] => {
    const errors: string[] = [];
    if (data.length < 2) {
      errors.push('Insufficient data in file, at least one row of data is required.');
      return errors;
    }
    const headers = data[0];
    let requiredFields: string[] = [];
    switch (pricingModel) {
      case 'black-scholes':
        requiredFields = ['S', 'K', 'T', 'r', 'sigma', 'optionType', 'currency'];
        break;
      case 'binomial':
        requiredFields = ['S', 'K', 'T', 'r', 'sigma', 'optionType', 'currency', 'steps'];
        break;
      case 'monte-carlo':
        requiredFields = ['S', 'K', 'T', 'r', 'sigma', 'optionType', 'currency', 'nbSimulations'];
        break;
      case 'all':
        requiredFields = ['S', 'K', 'T', 'r', 'sigma', 'optionType', 'currency', 'steps', 'nbSimulations'];
        break;
      default:
        errors.push('Invalid pricing model selected.');
        return errors;
    }
    const missingFields = requiredFields.filter(field => !headers.includes(field));
    if (missingFields.length > 0) {
      errors.push(`Missing required fields: ${missingFields.join(', ')}`);
    }
    // Strict field check: extra fields not allowed
    const extraFields = headers.filter((h: string) => !requiredFields.includes(h));
    if (extraFields.length > 0) {
      errors.push(`File contains extra fields not required for the selected model: ${extraFields.join(', ')}`);
    }
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row.length !== headers.length) {
        errors.push(`Row ${i + 1}: Column count mismatch`);
        continue;
      }
      const rowData: Record<string, any> = {};
      headers.forEach((header: string, idx: number) => {
        rowData[header] = row[idx];
      });
      if (isNaN(Number(rowData.S)) || Number(rowData.S) <= 0) {
        errors.push(`Row ${i + 1}: S must be a positive number`);
      }
      if (isNaN(Number(rowData.K)) || Number(rowData.K) <= 0) {
        errors.push(`Row ${i + 1}: K must be a positive number`);
      }
      if (isNaN(Number(rowData.T)) || Number(rowData.T) <= 0) {
        errors.push(`Row ${i + 1}: T must be a positive number`);
      }
      if (isNaN(Number(rowData.r)) || Number(rowData.r) < 0) {
        errors.push(`Row ${i + 1}: r must be a non-negative number`);
      }
      if (isNaN(Number(rowData.sigma)) || Number(rowData.sigma) <= 0) {
        errors.push(`Row ${i + 1}: sigma must be a positive number`);
      }
      if (!['call', 'put'].includes(String(rowData.optionType).toLowerCase())) {
        errors.push(`Row ${i + 1}: optionType must be 'call' or 'put'`);
      }
      if (!['EUR', 'USD', 'GBP'].includes(String(rowData.currency).toUpperCase())) {
        errors.push(`Row ${i + 1}: currency must be 'EUR', 'USD', or 'GBP'`);
      }
      if (pricingModel === 'binomial' || pricingModel === 'all') {
        if (isNaN(Number(rowData.steps)) || Number(rowData.steps) <= 0) {
          errors.push(`Row ${i + 1}: steps must be a positive number`);
        }
      }
      if (pricingModel === 'monte-carlo' || pricingModel === 'all') {
        if (isNaN(Number(rowData.nbSimulations)) || Number(rowData.nbSimulations) <= 0) {
          errors.push(`Row ${i + 1}: nbSimulations must be a positive number`);
        }
      }
    }
    return errors;
  };

  // Handle Calculate click
  const handleCalculate = () => {
    if (fileName && fileData.length > 0) {
      const errors = validateData(fileData);
      setValidationErrors(errors);
      setDialogOpen(true);
    }
  };

  // Handle Confirm in dialog
  const handleConfirm = async () => {
    setLoading(true);
    setApiError(null);
    try {
      // Prepare batch data
      const headers = fileData[0];
      const batch = fileData.slice(1).map((row: any[]) => {
        const obj: any = {};
        headers.forEach((header: string, idx: number) => {
          obj[header] = row[idx];
        });
        return obj;
      });
      // Map pricingModel to backend value
      let backendModel = '';
      switch (pricingModel) {
        case 'black-scholes': backendModel = 'BlackScholes'; break;
        case 'binomial': backendModel = 'Binomial'; break;
        case 'monte-carlo': backendModel = 'MonteCarlo'; break;
        case 'all': backendModel = 'All'; break;
        default: backendModel = 'BlackScholes';
      }
      const input: BatchOptionInput = { batch, pricing_model: backendModel as any };
      const result = await batchCalculateOption(input);
      setBatchResult(result);
      setDialogOpen(false);
      // 新增：如果勾选了保存，则保存所有结果到simulation表
      if (saveToSimulation) {
        if (result.results && Array.isArray(result.results)) {
          for (let i = 0; i < result.results.length; i++) {
            await api.post('/calculator/save-simulation', {
              model_type: backendModel,
              input_params: batch[i],
              result: result.results[i],
              label: ''
            });
          }
        } else if (result.black_scholes && result.binomial && result.monte_carlo) {
          for (let i = 0; i < result.black_scholes.length; i++) {
            await api.post('/calculator/save-simulation', {
              model_type: 'All',
              input_params: batch[i],
              result: {
                black_scholes: result.black_scholes[i],
                binomial: result.binomial[i],
                monte_carlo: result.monte_carlo[i]
              },
              label: ''
            });
          }
        }
      }
    } catch (err: any) {
      setApiError(err.message || 'Batch calculation failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle Cancel in dialog (also remove file)
  const handleCancel = () => {
    setDialogOpen(false);
    handleDeleteFile();
  };

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh' }}>
      {/* Top AppBar for consistent style */}
      <AppBar position="static" color="primary" sx={{ mb: { xs: 1, sm: 3 } }}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6" component="div" sx={{ fontWeight: 700, letterSpacing: 1 }}>
            Batch Calculator
          </Typography>
          <Box>
            <IconButton color="inherit" onClick={() => navigate('/simulation-history')}>
              <HistoryIcon />
            </IconButton>
            <IconButton color="inherit" onClick={handleLogout}>
              <LogoutIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      <Box sx={{ maxWidth: 800, mx: 'auto', px: { xs: 1, sm: 3 } }}>
        <Paper elevation={4} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 4, boxShadow: 3 }}>
          <Stack direction="row" spacing={2} sx={{ mb: 3, alignItems: 'center', justifyContent: 'space-between' }}>
            {/* Upload button on the left */}
            <Button variant="outlined" component="label" sx={{ fontWeight: 600, borderRadius: 2 }}>
              Upload
              <input
                type="file"
                accept=".csv"
                hidden
                onChange={handleFileChange}
                ref={fileInputRef}
              />
            </Button>
            {/* Show selected file name in green, right of Upload */}
            {fileName && (
              <>
                <Typography variant="body2" sx={{ color: 'green', ml: 2 }}>{fileName}</Typography>
                <Button variant="outlined" color="error" size="small" sx={{ ml: 1, borderRadius: 2 }} onClick={handleDeleteFile}>
                  Delete
                </Button>
              </>
            )}
            {/* Back button on the right */}
            <Button variant="outlined" color="secondary" onClick={() => navigate('/calculator')} sx={{ borderRadius: 2, fontWeight: 600 }}>
              Back
            </Button>
          </Stack>
          <Typography variant="h6" sx={{ borderLeft: '4px solid #1976d2', pl: 1, fontWeight: 700, mb: 2 }}>
            Batch Input
          </Typography>
          <Box sx={{ bgcolor: '#f4f7fa', borderRadius: 3, p: 2, mb: 3 }}>
            {/* Pricing model selection */}
            <FormControl fullWidth required>
              <InputLabel>Pricing Model</InputLabel>
              <Select
                value={pricingModel}
                label="Pricing Model"
                onChange={e => setPricingModel(e.target.value)}
              >
                <MenuItem value="black-scholes">Black-Scholes</MenuItem>
                <MenuItem value="binomial">Binomial</MenuItem>
                <MenuItem value="monte-carlo">Monte Carlo</MenuItem>
                <MenuItem value="all">All</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={<Checkbox checked={saveToSimulation} onChange={e => setSaveToSimulation(e.target.checked)} />}
              label="Save all results to history"
              sx={{ mt: 2 }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button variant="contained" color="primary" disabled={!fileName} onClick={handleCalculate}
                sx={{ borderRadius: 3, fontWeight: 700, background: 'linear-gradient(90deg, #1976d2 0%, #43a047 100%)', letterSpacing: 1, px: 4, py: 1.2, '&:hover': { background: 'linear-gradient(90deg, #1565c0 0%, #388e3c 100%)' } }}>
                Calculate
              </Button>
            </Box>
          </Box>
          {/* Dialog to show file data and confirm/cancel */}
          <Dialog open={dialogOpen} onClose={handleCancel} maxWidth="md" fullWidth>
            <DialogTitle>Confirm Batch Data</DialogTitle>
            <DialogContent>
              {validationErrors.length > 0 && (
                <Box sx={{ color: 'error.main', mb: 2 }}>
                  <Typography variant="subtitle1" color="error">Data Validation Errors:</Typography>
                  <ul>
                    {validationErrors.map((error, idx) => (
                      <li key={idx}>{error}</li>
                    ))}
                  </ul>
                </Box>
              )}
              {fileData.length > 0 && (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {fileData[0].map((header: any, idx: number) => (
                        <TableCell key={idx}>{header}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fileData.slice(1).map((row: any[], idx: number) => (
                      <TableRow key={idx}>
                        {row.map((cell, cidx) => (
                          <TableCell key={cidx}>{cell}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {apiError && (
                <Typography color="error" sx={{ mt: 2 }}>{apiError}</Typography>
              )}
              {loading && (
                <Typography sx={{ mt: 2 }}>Calculating, please wait...</Typography>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCancel} color="error">Cancel</Button>
              <Button onClick={handleConfirm} color="primary" variant="contained" disabled={validationErrors.length > 0 || loading}>Confirm</Button>
            </DialogActions>
          </Dialog>
          {/* Batch result table */}
          {batchResult && (
            <Box sx={{ maxWidth: 900, mx: 'auto', mt: 4 }}>
              <Paper elevation={3} sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>Batch Calculation Result</Typography>
                {/* Black-Scholes, Binomial, Monte Carlo, All 兼容展示 */}
                {/* Black-Scholes/Monte Carlo/Binomial: results为数组 */}
                {batchResult.results && Array.isArray(batchResult.results) && (
                  batchResult.results.map((res: any, idx: number) => (
                    <ResultCard key={idx} result={res} input={fileData[idx+1]} headers={fileData[0]} model={pricingModel} />
                  ))
                )}
                {/* All模型特殊结构 */}
                {batchResult.black_scholes && batchResult.binomial && batchResult.monte_carlo && (
                  batchResult.black_scholes.map((res: any, idx: number) => (
                    <ResultCard
                      key={idx}
                      result={{
                        black_scholes: batchResult.black_scholes[idx],
                        binomial: batchResult.binomial[idx],
                        monte_carlo: batchResult.monte_carlo[idx]
                      }}
                      input={fileData[idx+1]}
                      headers={fileData[0]}
                      model="all"
                    />
                  ))
                )}
              </Paper>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default BatchCalculator; 