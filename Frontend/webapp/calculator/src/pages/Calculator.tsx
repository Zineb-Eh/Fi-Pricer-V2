import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  IconButton,
  Tooltip,
  Alert,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
  Badge,
  Chip,
  Snackbar
} from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import InfoIcon from '@mui/icons-material/Info';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import ErrorIcon from '@mui/icons-material/Error';
import { useNavigate } from 'react-router-dom';
import SessionManager from '../components/SessionManager';
import { calculateOption, calculateImpliedVolatility } from '../services/api';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import api from '../services/api';

interface CalculatorFormData {
  S: string;
  K: string;
  T: string;
  r: string;
  sigma: string;
  optionType: 'call' | 'put';
  pricingModel: 'black-scholes' | 'binomial' | 'monte-carlo' | 'all';
  currency: string;
  steps?: string;
  nbSimulations?: string;
}

const initialFormData: CalculatorFormData = {
  S: '',
  K: '',
  T: '',
  r: '',
  sigma: '',
  optionType: 'call',
  pricingModel: 'black-scholes',
  currency: 'EUR',
  steps: '',
  nbSimulations: ''
};

const Calculator: React.FC = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [formData, setFormData] = useState<CalculatorFormData>(initialFormData);
  const [result, setResult] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorCount, setErrorCount] = useState(0);
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
  const [daysToMaturity, setDaysToMaturity] = useState<number | null>(null);
  const [resetTimer, setResetTimer] = useState<number>(0);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [hasSavedParams, setHasSavedParams] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [saveToSimulation, setSaveToSimulation] = useState(false);

  useEffect(() => {
    // Check if there are saved parameters
    const savedParams = localStorage.getItem('savedParameters');
    setHasSavedParams(!!savedParams);
  }, []);

  // Reset error counter timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (errorCount >= 3) {
      const startTime = Date.now();
      const updateTimer = () => {
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, 300000 - elapsedTime); // 5 minutes = 300000ms
        setResetTimer(Math.ceil(remainingTime / 1000)); // Convert to seconds

        if (remainingTime > 0) {
          timer = setTimeout(updateTimer, 1000);
        } else {
          setErrorCount(0);
          setIsSubmitDisabled(false);
          setResetTimer(0);
        }
      };

      updateTimer();
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [errorCount]);

  const validateField = (name: string, value: string): string => {
    if (!value) return ''; // Empty value won't show error, but will be checked on submit
    
    switch (name) {
      case 'S':
      case 'K':
        return Number(value) <= 0 ? 'Value must be greater than 0' : '';
      case 'T':
        return Number(value) <= 0 ? 'Time must be greater than 0' : '';
      case 'r':
      case 'sigma':
        return Number(value) < 0 || Number(value) > 1 ? 'Value must be between 0 and 1' : '';
      default:
        return '';
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    
    // Update days to maturity display
    if (name === 'T') {
      const years = Number(value);
      if (!isNaN(years) && years > 0) {
        setDaysToMaturity(Math.round(years * 365));
      } else {
        setDaysToMaturity(null);
      }
    }

    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // If there is an error, show a pop-up notification
    if (error) {
      setSnackbarMessage(`${getFieldLabel(name)}: ${error}`);
      setSnackbarOpen(true);
    }
  };

  const handleSelectChange = (e: SelectChangeEvent) => {
    const { name, value } = e.target;
    setFormData(prev => {
      // When switching pricing model, clear unrelated parameters and ensure type safety
      if (name === 'pricingModel') {
        if (value === 'binomial') {
          return {
            ...prev,
            pricingModel: value as 'binomial',
            nbSimulations: '',
          };
        } else if (value === 'monte-carlo') {
          return {
            ...prev,
            pricingModel: value as 'monte-carlo',
            steps: '',
          };
        } else if (value === 'all') {
          return {
            ...prev,
            pricingModel: value as 'all',
            steps: '',
            nbSimulations: '',
          };
        } else {
          return {
            ...prev,
            pricingModel: value as 'black-scholes',
            steps: '',
            nbSimulations: '',
          };
        }
      }
      return { ...prev, [name]: value };
    });
  };

  const handleOptionTypeChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: 'call' | 'put' | null
  ) => {
    if (newValue !== null) {
      setFormData(prev => ({
        ...prev,
        optionType: newValue
      }));
    }
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setResult(null);
    setErrors({});
  };

  const handleSaveParameters = () => {
    // Check if all required fields are filled
    const hasEmptyFields = ['S', 'K', 'T', 'r', 'sigma'].some(
      field => !formData[field as keyof CalculatorFormData]
    );

    if (hasEmptyFields) {
      setSnackbarMessage('Please fill in all required fields before saving');
      setSnackbarOpen(true);
      return;
    }

    // Save parameters to localStorage
    localStorage.setItem('savedParameters', JSON.stringify(formData));
    setHasSavedParams(true);
    setSnackbarMessage('Parameters saved successfully');
    setSnackbarOpen(true);
  };

  const handleLoadParameters = () => {
    const savedParams = localStorage.getItem('savedParameters');
    if (savedParams) {
      const params = JSON.parse(savedParams);
      setFormData(params);
      // Update days to maturity display
      if (params.T) {
        const years = Number(params.T);
        if (!isNaN(years) && years > 0) {
          setDaysToMaturity(Math.round(years * 365));
        }
      }
      setSnackbarMessage('Parameters loaded successfully');
      setSnackbarOpen(true);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: Record<string, string> = {};
    Object.entries(formData).forEach(([key, value]) => {
      if (typeof value === 'string' && !value) {
        // Only check nbSimulations for monte-carlo
        if (key === 'nbSimulations' && formData.pricingModel !== 'monte-carlo') return;
        // Only check steps for binomial
        if (key === 'steps' && formData.pricingModel !== 'binomial') return;
        newErrors[key] = 'This field is required';
      } else if (typeof value === 'string') {
        const error = validateField(key, value);
        if (error) newErrors[key] = error;
      }
    });
    if (formData.pricingModel === 'binomial' && (!formData.steps || isNaN(Number(formData.steps)) || Number(formData.steps) < 1)) {
      newErrors.steps = 'Steps must be a positive integer';
    }
    if (formData.pricingModel === 'monte-carlo' && (!formData.nbSimulations || isNaN(Number(formData.nbSimulations)) || Number(formData.nbSimulations) < 1)) {
      newErrors.nbSimulations = 'Simulations must be a positive integer';
    }
    if (formData.pricingModel === 'all') {
      if (!formData.steps || isNaN(Number(formData.steps)) || Number(formData.steps) < 1) {
        newErrors.steps = 'Steps must be a positive integer';
      }
      if (!formData.nbSimulations || isNaN(Number(formData.nbSimulations)) || Number(formData.nbSimulations) < 1) {
        newErrors.nbSimulations = 'Simulations must be a positive integer';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setErrorCount(prev => {
        const newCount = prev + 1;
        if (newCount >= 3) {
          setIsSubmitDisabled(true);
        }
        return newCount;
      });
      // Show all error messages in a dialog
      const errorMsg = Object.entries(newErrors)
        .map(([field, msg]) => `${getFieldLabel(field)}: ${msg}`)
        .join(' | ');
      setDialogMessage(errorMsg);
      setDialogOpen(true);
      return;
    }

    try {
      let requestBody: any = {
        underlying_price: parseFloat(formData.S),
        strike_price: parseFloat(formData.K),
        maturity: parseFloat(formData.T),
        risk_free_rate: parseFloat(formData.r),
        volatility: parseFloat(formData.sigma),
        option_type: formData.optionType,
        currency: formData.currency,
        pricing_model: '',
      };
      if (formData.pricingModel === 'black-scholes') {
        requestBody.pricing_model = 'BlackScholes';
      } else if (formData.pricingModel === 'binomial') {
        requestBody.pricing_model = 'Binomial';
        requestBody.steps = Number(formData.steps);
      } else if (formData.pricingModel === 'monte-carlo') {
        requestBody.pricing_model = 'MonteCarlo';
        requestBody.nb_simulations = Number(formData.nbSimulations);
      } else if (formData.pricingModel === 'all') {
        requestBody.pricing_model = 'All';
        requestBody.steps = Number(formData.steps);
        requestBody.nb_simulations = Number(formData.nbSimulations);
      } else {
        requestBody.pricing_model = formData.pricingModel;
      }
      const response = await calculateOption(requestBody);
      // 新增：如果勾选了保存，则保存到simulation表
      if (saveToSimulation) {
        await api.post('/calculator/save-simulation', {
          model_type: requestBody.pricing_model,
          input_params: requestBody,
          result: response,
          label: ''
        });
      }
      navigate('/result', {
        state: {
          ...formData,
          result: response
        }
      });
    } catch (error: any) {
      // Show backend error message if available
      setSnackbarMessage(error.message || 'Failed to calculate option price. Please try again.');
      setSnackbarOpen(true);
    }
  };

  // Check if all required fields are filled
  const isFormValid = () => {
    return ['S', 'K', 'T', 'r', 'sigma'].every(field => 
      formData[field as keyof CalculatorFormData] !== '' && !errors[field]
    );
  };

  const getFieldHelp = (field: string): string => {
    const helps: Record<string, string> = {
      S: 'Current price of the underlying asset (must be greater than 0)',
      K: 'Strike price of the option (must be greater than 0)',
      T: 'Time to maturity in years (will be converted to days)',
      r: 'Risk-free interest rate (decimal between 0 and 1)',
      sigma: 'Volatility of the underlying asset (decimal between 0 and 1)'
    };
    return helps[field] || '';
  };

  const getFieldLabel = (field: string): string => {
    const labels: Record<string, string> = {
      S: 'Underlying Price (S)',
      K: 'Strike Price (K)',
      T: 'Time to Maturity (T) in years',
      r: 'Risk-free Rate (r)',
      sigma: 'Volatility (σ)'
    };
    return labels[field] || field;
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <SessionManager isAuthenticated={isAuthenticated} />
      <Box sx={{ maxWidth: 800, mx: 'auto', bgcolor: '#f8fafc', minHeight: '100vh', p: { xs: 1, sm: 3 } }}>
        <Paper elevation={4} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 4, boxShadow: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography component="h1" variant="h5" sx={{ mr: 2, fontWeight: 700, letterSpacing: 1 }}>
                Option Calculator
              </Typography>
            </Box>
            <Stack direction="row" spacing={2} alignItems="center">
              <Tooltip title="Error submission count">
                <Chip
                  icon={<ErrorIcon />}
                  label={`Errors: ${errorCount}/3`}
                  color={errorCount >= 3 ? "error" : errorCount > 0 ? "warning" : "default"}
                  sx={{ minWidth: '100px' }}
                />
              </Tooltip>
              <Tooltip title="Time until reset">
                <Chip
                  icon={<RestartAltIcon />}
                  label={resetTimer > 0 ? `Reset in: ${formatTime(resetTimer)}` : "No lockout"}
                  color={resetTimer > 0 ? "warning" : "success"}
                  sx={{ minWidth: '150px' }}
                />
              </Tooltip>
              <Tooltip title="Save current parameters">
                <IconButton onClick={handleSaveParameters}>
                  <BookmarkIcon color={hasSavedParams ? "primary" : "inherit"} />
                </IconButton>
              </Tooltip>
              {hasSavedParams && (
                <Tooltip title="Load saved parameters">
                  <IconButton onClick={handleLoadParameters}>
                    <BookmarkBorderIcon />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="Reset Form">
                <IconButton onClick={handleReset}>
                  <RestartAltIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Box>
          
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <Typography variant="h6" sx={{ borderLeft: '4px solid #1976d2', pl: 1, fontWeight: 700, mb: 2 }}>
              Input Parameters
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3, bgcolor: '#f4f7fa', borderRadius: 3, p: 2, mb: 3 }}>
              {/* Numerical input fields */}
              {['S', 'K', 'T', 'r', 'sigma'].map((field) => (
                <Box key={field} sx={{ position: 'relative' }}>
                  <TextField
                    required
                    fullWidth
                    label={getFieldLabel(field)}
                    name={field}
                    type="number"
                    value={formData[field as keyof CalculatorFormData]}
                    onChange={handleChange}
                    error={!!errors[field]}
                    helperText={errors[field] || (field === 'T' && daysToMaturity ? `${daysToMaturity} days` : '')}
                    InputProps={{
                      inputProps: { 
                        step: field === 'T' ? '0.25' : '0.01',
                        min: 0,
                        max: field === 'r' || field === 'sigma' ? 1 : undefined,
                        required: true
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <Tooltip title={getFieldHelp(field)}>
                            <IconButton size="small">
                              <InfoIcon />
                            </IconButton>
                          </Tooltip>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              ))}

              {/* Binomial steps input, shown only for binomial model */}
              {formData.pricingModel === 'binomial' && (
                <Box sx={{ position: 'relative' }}>
                  <TextField
                    required
                    fullWidth
                    label="Binomial Steps (N)"
                    name="steps"
                    type="number"
                    value={formData.steps}
                    onChange={e => {
                      const val = e.target.value;
                      if (/^\d*$/.test(val)) {
                        setFormData(prev => ({ ...prev, steps: val }));
                        const errMsg = val && Number(val) < 1 ? 'Steps must be at least 1' : '';
                        setErrors(prev => ({ ...prev, steps: errMsg }));
                        if (errMsg) {
                          setSnackbarMessage(`Binomial Steps (N): ${errMsg}`);
                          setSnackbarOpen(true);
                        }
                      }
                    }}
                    error={!!errors.steps}
                    helperText={errors.steps || 'Number of steps for the binomial tree (at least 1)'}
                    InputProps={{
                      inputProps: { min: 1, step: 1, pattern: '[0-9]*', required: true },
                      endAdornment: (
                        <InputAdornment position="end">
                          <Tooltip title="Number of steps for the binomial tree (N, at least 1)">
                            <IconButton size="small">
                              <InfoIcon />
                            </IconButton>
                          </Tooltip>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mt: 0 }}
                  />
                </Box>
              )}

              {/* Monte Carlo simulations input, shown only for monte-carlo model */}
              {formData.pricingModel === 'monte-carlo' && (
                <Box sx={{ position: 'relative' }}>
                  <TextField
                    required
                    fullWidth
                    label="Monte Carlo Simulations (M)"
                    name="nbSimulations"
                    type="number"
                    value={formData.nbSimulations}
                    onChange={e => {
                      const val = e.target.value;
                      if (/^\d*$/.test(val)) {
                        setFormData(prev => ({ ...prev, nbSimulations: val }));
                        const errMsg = val && Number(val) < 1 ? 'Simulations must be at least 1' : '';
                        setErrors(prev => ({ ...prev, nbSimulations: errMsg }));
                        if (errMsg) {
                          setSnackbarMessage(`Monte Carlo Simulations (M): ${errMsg}`);
                          setSnackbarOpen(true);
                        }
                      }
                    }}
                    error={!!errors.nbSimulations}
                    helperText={errors.nbSimulations || 'Number of Monte Carlo simulations (at least 1)'}
                    InputProps={{
                      inputProps: { min: 1, step: 1, pattern: '[0-9]*', required: true },
                      endAdornment: (
                        <InputAdornment position="end">
                          <Tooltip title="Number of Monte Carlo simulations (M, at least 1)">
                            <IconButton size="small">
                              <InfoIcon />
                            </IconButton>
                          </Tooltip>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mt: 0 }}
                  />
                </Box>
              )}

              {/* Show both steps and nbSimulations input if pricingModel is 'all' */}
              {formData.pricingModel === 'all' && (
                <>
                  <Box sx={{ position: 'relative' }}>
                    <TextField
                      required
                      fullWidth
                      label="Binomial Steps (N)"
                      name="steps"
                      type="number"
                      value={formData.steps}
                      onChange={e => {
                        const val = e.target.value;
                        if (/^\d*$/.test(val)) {
                          setFormData(prev => ({ ...prev, steps: val }));
                          const errMsg = val && Number(val) < 1 ? 'Steps must be at least 1' : '';
                          setErrors(prev => ({ ...prev, steps: errMsg }));
                          if (errMsg) {
                            setSnackbarMessage(`Binomial Steps (N): ${errMsg}`);
                            setSnackbarOpen(true);
                          }
                        }
                      }}
                      error={!!errors.steps}
                      helperText={errors.steps || 'Number of steps for the binomial tree (at least 1)'}
                      InputProps={{
                        inputProps: { min: 1, step: 1, pattern: '[0-9]*', required: true },
                        endAdornment: (
                          <InputAdornment position="end">
                            <Tooltip title="Number of steps for the binomial tree (N, at least 1)">
                              <IconButton size="small">
                                <InfoIcon />
                              </IconButton>
                            </Tooltip>
                          </InputAdornment>
                        ),
                      }}
                      sx={{ mt: 0 }}
                    />
                  </Box>
                  <Box sx={{ position: 'relative' }}>
                    <TextField
                      required
                      fullWidth
                      label="Monte Carlo Simulations (M)"
                      name="nbSimulations"
                      type="number"
                      value={formData.nbSimulations}
                      onChange={e => {
                        const val = e.target.value;
                        if (/^\d*$/.test(val)) {
                          setFormData(prev => ({ ...prev, nbSimulations: val }));
                          const errMsg = val && Number(val) < 1 ? 'Simulations must be at least 1' : '';
                          setErrors(prev => ({ ...prev, nbSimulations: errMsg }));
                          if (errMsg) {
                            setSnackbarMessage(`Monte Carlo Simulations (M): ${errMsg}`);
                            setSnackbarOpen(true);
                          }
                        }
                      }}
                      error={!!errors.nbSimulations}
                      helperText={errors.nbSimulations || 'Number of Monte Carlo simulations (at least 1)'}
                      InputProps={{
                        inputProps: { min: 1, step: 1, pattern: '[0-9]*', required: true },
                        endAdornment: (
                          <InputAdornment position="end">
                            <Tooltip title="Number of Monte Carlo simulations (M, at least 1)">
                              <IconButton size="small">
                                <InfoIcon />
                              </IconButton>
                            </Tooltip>
                          </InputAdornment>
                        ),
                      }}
                      sx={{ mt: 0 }}
                    />
                  </Box>
                </>
              )}

              {/* Option type selection */}
              <Box sx={{ gridColumn: { xs: '1', md: '1 / -1' } }}>
                <ToggleButtonGroup
                  value={formData.optionType}
                  exclusive
                  onChange={handleOptionTypeChange}
                  aria-label="option type"
                  fullWidth
                >
                  <ToggleButton value="call">
                    Call Option
                  </ToggleButton>
                  <ToggleButton value="put">
                    Put Option
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>

              {/* Pricing model selection */}
              <FormControl fullWidth required>
                <InputLabel>Pricing Model</InputLabel>
                <Select
                  value={formData.pricingModel}
                  label="Pricing Model"
                  name="pricingModel"
                  onChange={handleSelectChange}
                >
                  <MenuItem value="black-scholes">Black-Scholes</MenuItem>
                  <MenuItem value="binomial">Binomial</MenuItem>
                  <MenuItem value="monte-carlo">Monte Carlo</MenuItem>
                  <MenuItem value="all">All</MenuItem>
                </Select>
              </FormControl>

              {/* Currency selection */}
              <FormControl fullWidth required>
                <InputLabel>Currency</InputLabel>
                <Select
                  value={formData.currency}
                  label="Currency"
                  name="currency"
                  onChange={handleSelectChange}
                >
                  <MenuItem value="EUR">Euro (EUR)</MenuItem>
                  <MenuItem value="USD">US Dollar (USD)</MenuItem>
                  <MenuItem value="GBP">British Pound (GBP)</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Error submission limit hint */}
            {isSubmitDisabled && (
              <Alert severity="error" sx={{ mt: 2 }}>
                Too many errors. Please wait 5 minutes before trying again.
              </Alert>
            )}

            <FormControlLabel
              control={<Checkbox checked={saveToSimulation} onChange={e => setSaveToSimulation(e.target.checked)} />}
              label="Save this simulation to history"
              sx={{ mt: 2 }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, borderRadius: 3, fontWeight: 700, background: 'linear-gradient(90deg, #1976d2 0%, #43a047 100%)', letterSpacing: 1, px: 4, py: 1.2, '&:hover': { background: 'linear-gradient(90deg, #1565c0 0%, #388e3c 100%)' } }}
              disabled={isSubmitDisabled || !isFormValid()}
            >
              Calculate
            </Button>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button variant="contained" size="large" onClick={() => navigate('/batch-calculator')} sx={{ borderRadius: 3, fontWeight: 700, background: 'linear-gradient(90deg, #1976d2 0%, #43a047 100%)', letterSpacing: 1, px: 4, py: 1.2, '&:hover': { background: 'linear-gradient(90deg, #1565c0 0%, #388e3c 100%)' } }}>
                Batch Calculator
              </Button>
            </Box>
          </Box>

          <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
            <DialogTitle>Error</DialogTitle>
            <DialogContent>
              <Typography>{dialogMessage}</Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDialogOpen(false)} color="primary">Close</Button>
            </DialogActions>
          </Dialog>
        </Paper>
      </Box>
    </>
  );
};

export default Calculator; 