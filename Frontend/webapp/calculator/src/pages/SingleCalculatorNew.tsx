import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  ButtonGroup,
  IconButton,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  Info as InfoIcon,
  Check as CheckIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getUnderlyings, Underlying } from '../services/api';

const SingleCalculatorNew: React.FC = () => {
  const navigate = useNavigate();
  const [calculatorMode, setCalculatorMode] = useState<'single' | 'batch'>('single');
  const [durationType, setDurationType] = useState<'duration' | 'date'>('duration');
  const [durationValue, setDurationValue] = useState('1');
  const [durationUnit, setDurationUnit] = useState('Weeks');
  const [specificDate, setSpecificDate] = useState('');
  const [maturityDate, setMaturityDate] = useState('');
  const [searchType, setSearchType] = useState<'isin' | 'name'>('isin');
  const [selectedUnderlying, setSelectedUnderlying] = useState<Underlying | null>(null);
  const [underlyings, setUnderlyings] = useState<Underlying[]>([]);
  const [underlyingLoading, setUnderlyingLoading] = useState(false);
  const [volatility, setVolatility] = useState('0.2');
  const [riskFreeRate, setRiskFreeRate] = useState('');
  const [optionType, setOptionType] = useState<'call' | 'put'>('call');
  const [pricingModel, setPricingModel] = useState('Black-Scholes');
  const [compareAllModels, setCompareAllModels] = useState(false);
  const [monteCarloSimulations, setMonteCarloSimulations] = useState('10000');
  const [strikePrice, setStrikePrice] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');

  // Function to calculate maturity date from duration
  const calculateMaturityFromDuration = (value: string, unit: string): string => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue <= 0) return '';

    const today = new Date();
    const maturity = new Date(today);

    switch (unit) {
      case 'Days':
        maturity.setDate(today.getDate() + numValue);
        break;
      case 'Weeks':
        maturity.setDate(today.getDate() + (numValue * 7));
        break;
      case 'Months':
        maturity.setMonth(today.getMonth() + numValue);
        break;
      case 'Years':
        maturity.setFullYear(today.getFullYear() + numValue);
        break;
      default:
        return '';
    }

    return maturity.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Update maturity date when duration changes
  useEffect(() => {
    if (durationType === 'duration') {
      const calculatedDate = calculateMaturityFromDuration(durationValue, durationUnit);
      setMaturityDate(calculatedDate);
    }
  }, [durationValue, durationUnit, durationType]);

  // Update maturity date when specific date changes
  useEffect(() => {
    if (durationType === 'date' && specificDate) {
      const date = new Date(specificDate);
      const formattedDate = date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
      setMaturityDate(formattedDate);
    }
  }, [specificDate, durationType]);

  // Load underlyings on component mount
  useEffect(() => {
    const loadUnderlyings = async () => {
      setUnderlyingLoading(true);
      try {
        const data = await getUnderlyings();
        setUnderlyings(data);
      } catch (error) {
        console.error('Error loading underlyings:', error);
      } finally {
        setUnderlyingLoading(false);
      }
    };
    
    loadUnderlyings();
  }, []);

  // Handle underlying selection
  const handleUnderlyingChange = (newValue: Underlying | null) => {
    setSelectedUnderlying(newValue);
  };

  // Handle calculation
  const handleCalculate = () => {
    // Here you would typically call your backend API
    console.log('Calculating with parameters:', {
      selectedUnderlying,
      volatility,
      riskFreeRate,
      pricingModel,
      compareAllModels,
      monteCarloSimulations,
      strikePrice,
      currentPrice,
      optionType,
      maturityDate
    });
    
    // Navigate to results page
    navigate('/result');
  };

  return (
    <Box className="page-container calculator-page" sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" className="text-primary" sx={{ fontWeight: 'bold', mb: 1 }}>
          Calculator
        </Typography>
        <Typography variant="h6" className="text-secondary" sx={{ mb: 3 }}>
          Calculate profit/loss for your stock options
        </Typography>

        {/* Calculator Mode Selection */}
        <ButtonGroup sx={{ mb: 4 }}>
          <Button
            variant={calculatorMode === 'single' ? 'contained' : 'outlined'}
            onClick={() => setCalculatorMode('single')}
            sx={{
              backgroundColor: calculatorMode === 'single' ? '#666666' : 'transparent',
              color: calculatorMode === 'single' ? 'white' : '#1d1b20',
              borderColor: '#666666',
              px: 3,
              py: 1,
            }}
          >
            Single
          </Button>
          <Button
            variant={calculatorMode === 'batch' ? 'contained' : 'outlined'}
            onClick={() => setCalculatorMode('batch')}
            sx={{
              backgroundColor: calculatorMode === 'batch' ? '#666666' : 'transparent',
              color: calculatorMode === 'batch' ? 'white' : '#1d1b20',
              borderColor: '#666666',
              px: 3,
              py: 1,
            }}
          >
            Batch calculator
          </Button>
        </ButtonGroup>
      </Box>

      {/* Stock Section */}
      <Card className="card" sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" className="text-primary" sx={{ fontWeight: 'bold', mb: 1 }}>
            Stock
          </Typography>
          <Typography variant="body2" className="text-secondary" sx={{ mb: 3 }}>
            Choose a stock option for you calculations
          </Typography>
          
          {/* Search Bar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Search Type Dropdown */}
            <FormControl sx={{ minWidth: 100 }}>
              <Select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                sx={{
                  backgroundColor: '#f0f0f0',
                  color: '#1d1b20',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'transparent',
                  },
                }}
              >
                <MenuItem value="isin">ISIN</MenuItem>
                <MenuItem value="name">Nom</MenuItem>
              </Select>
            </FormControl>
            
            {/* Info Icon */}
            <IconButton size="small" sx={{ color: '#666666' }}>
              <InfoIcon fontSize="small" />
            </IconButton>
            
            {/* Search Input with Autocomplete */}
            <Autocomplete
              options={underlyings}
              getOptionLabel={(option) => 
                searchType === 'isin' ? option.isin : option.name
              }
              value={selectedUnderlying}
              onChange={(event, newValue) => handleUnderlyingChange(newValue)}
              loading={underlyingLoading}
              sx={{ flex: 1 }}
              filterOptions={(options, { inputValue }) => {
                const filtered = options.filter(option => {
                  const searchField = searchType === 'isin' ? option.isin : option.name;
                  return searchField.toLowerCase().includes(inputValue.toLowerCase());
                });
                return filtered;
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={`Rechercher un ${searchType === 'isin' ? 'ISIN' : 'nom du sous-jacent'}`}
                  variant="outlined"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f0f0f0',
                      '& fieldset': {
                        borderColor: 'transparent',
                      },
                    },
                    '& .MuiInputBase-input': {
                      color: '#1d1b20',
                    },
                    '& .MuiInputBase-input::placeholder': {
                      color: '#666666',
                    },
                  }}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {underlyingLoading ? <CircularProgress color="inherit" size={20} /> : null}
                        <IconButton size="small" sx={{ color: '#666666' }}>
                          <SearchIcon fontSize="small" />
                        </IconButton>
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Box>
          
          {/* Selected Underlying Information */}
          {selectedUnderlying && (
            <Box sx={{ mt: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <Typography variant="h6" className="text-primary" sx={{ fontWeight: 'bold', mb: 2 }}>
                Sous-jacent sélectionné
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
                <Box>
                  <Typography variant="body2" className="text-secondary" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    Nom
                  </Typography>
                  <Typography variant="body1" className="text-primary">
                    {selectedUnderlying.name}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" className="text-secondary" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    Ticker
                  </Typography>
                  <Typography variant="body1" className="text-primary">
                    {selectedUnderlying.ticker}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" className="text-secondary" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    ISIN
                  </Typography>
                  <Typography variant="body1" className="text-primary">
                    {selectedUnderlying.isin}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" className="text-secondary" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    Prix actuel
                  </Typography>
                  <Typography variant="body1" className="text-primary" sx={{ fontWeight: 'bold', color: '#ba1537' }}>
                    {selectedUnderlying.currency} {selectedUnderlying.current_price.toFixed(2)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Time to Maturity Section */}
      <Card className="card" sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" className="text-primary" sx={{ fontWeight: 'bold', mb: 1 }}>
            Time to Maturity (T)*
          </Typography>
          
          {/* Duration Type Selection */}
          <Box sx={{ mb: 3 }}>
            <ButtonGroup>
              <Button
                variant={durationType === 'duration' ? 'contained' : 'outlined'}
                onClick={() => setDurationType('duration')}
                startIcon={durationType === 'duration' ? <CheckIcon /> : null}
                sx={{
                  backgroundColor: durationType === 'duration' ? '#ba1537' : '#fca2ae',
                  color: durationType === 'duration' ? 'white' : '#1d1b20',
                  borderColor: durationType === 'duration' ? '#ba1537' : '#fca2ae',
                  px: 3,
                  py: 1,
                }}
              >
                Duration
              </Button>
              <Button
                variant={durationType === 'date' ? 'contained' : 'outlined'}
                onClick={() => setDurationType('date')}
                sx={{
                  backgroundColor: durationType === 'date' ? '#ba1537' : '#fca2ae',
                  color: durationType === 'date' ? 'white' : '#1d1b20',
                  borderColor: durationType === 'date' ? '#ba1537' : '#fca2ae',
                  px: 3,
                  py: 1,
                }}
              >
                Specific date
              </Button>
            </ButtonGroup>
          </Box>

          {/* Duration Inputs or Date Picker */}
          {durationType === 'duration' ? (
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <TextField
                value={durationValue}
                onChange={(e) => setDurationValue(e.target.value)}
                variant="outlined"
                type="number"
                inputProps={{ min: 1 }}
                sx={{ 
                  width: 100,
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f0f0f0',
                  },
                }}
              />
              <FormControl sx={{ minWidth: 120 }}>
                <Select
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value)}
                  sx={{
                    backgroundColor: '#f0f0f0',
                    color: '#1d1b20',
                  }}
                >
                  <MenuItem value="Days">Days</MenuItem>
                  <MenuItem value="Weeks">Weeks</MenuItem>
                  <MenuItem value="Months">Months</MenuItem>
                  <MenuItem value="Years">Years</MenuItem>
                </Select>
              </FormControl>
            </Box>
          ) : (
            <Box sx={{ mb: 2 }}>
              <TextField
                type="date"
                value={specificDate}
                onChange={(e) => setSpecificDate(e.target.value)}
                variant="outlined"
                sx={{
                  width: 200,
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f0f0f0',
                  },
                }}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Box>
          )}

          {/* Maturity Info */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" className="text-secondary">
              • Maturity calculated until {maturityDate || 'Please select duration or date'}
            </Typography>
            <IconButton size="small" sx={{ color: '#666666' }}>
              <InfoIcon fontSize="small" />
            </IconButton>
          </Box>
        </CardContent>
      </Card>

      {/* Calculation Parameters Section */}
      <Card className="card">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" className="text-primary" sx={{ fontWeight: 'bold', mb: 3 }}>
            Calculation parameters
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
            {/* Left Column */}
            <Box sx={{ flex: 1 }}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" className="text-secondary" sx={{ mb: 1 }}>
                  Volatility (σ)
                </Typography>
                <TextField
                  value={volatility}
                  onChange={(e) => setVolatility(e.target.value)}
                  variant="outlined"
                  fullWidth
                  type="number"
                  inputProps={{ step: 0.01, min: 0, max: 1 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f0f0f0',
                    },
                  }}
                />
              </Box>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" className="text-secondary" sx={{ mb: 1 }}>
                  Risk-free Rate (r)*
                </Typography>
                <TextField
                  value={riskFreeRate}
                  onChange={(e) => setRiskFreeRate(e.target.value)}
                  placeholder="Ex: 0.05 (5%)"
                  variant="outlined"
                  fullWidth
                  type="number"
                  inputProps={{ step: 0.001, min: 0 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f0f0f0',
                    },
                  }}
                />
              </Box>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" className="text-secondary" sx={{ mb: 1 }}>
                  Strike Price (K)*
                </Typography>
                <TextField
                  value={strikePrice}
                  onChange={(e) => setStrikePrice(e.target.value)}
                  placeholder="Ex: 100"
                  variant="outlined"
                  fullWidth
                  type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f0f0f0',
                    },
                  }}
                />
              </Box>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" className="text-secondary" sx={{ mb: 1 }}>
                  Current Price (S)*
                </Typography>
                <TextField
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(e.target.value)}
                  placeholder="Ex: 95"
                  variant="outlined"
                  fullWidth
                  type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f0f0f0',
                    },
                  }}
                />
              </Box>
            </Box>

            {/* Right Column */}
            <Box sx={{ flex: 1 }}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" className="text-secondary" sx={{ mb: 1 }}>
                  Pricing model*
                </Typography>
                <FormControl fullWidth>
                  <Select
                    value={pricingModel}
                    onChange={(e) => setPricingModel(e.target.value)}
                    sx={{
                      backgroundColor: '#f0f0f0',
                      color: '#1d1b20',
                    }}
                  >
                    <MenuItem value="Black-Scholes">Black-Scholes</MenuItem>
                    <MenuItem value="Binomial">Binomial</MenuItem>
                    <MenuItem value="Monte Carlo">Monte Carlo</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              
              {/* Compare All Models Option */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <input
                    type="checkbox"
                    checked={compareAllModels}
                    onChange={(e) => setCompareAllModels(e.target.checked)}
                    style={{ margin: 0 }}
                  />
                  <Typography variant="body2" className="text-secondary">
                    Compare all models
                  </Typography>
                </Box>
              </Box>
              
              {/* Monte Carlo Parameters - Only show when Monte Carlo is selected */}
              {pricingModel === 'Monte Carlo' && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" className="text-secondary" sx={{ mb: 1 }}>
                    Number of Simulations*
                  </Typography>
                  <TextField
                    value={monteCarloSimulations}
                    onChange={(e) => setMonteCarloSimulations(e.target.value)}
                    placeholder="Ex: 10000"
                    variant="outlined"
                    fullWidth
                    type="number"
                    inputProps={{ min: 1000, max: 1000000 }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f0f0f0',
                      },
                    }}
                  />
                </Box>
              )}
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" className="text-secondary" sx={{ mb: 1 }}>
                  Option type
                </Typography>
                <ButtonGroup>
                  <Button
                    variant={optionType === 'call' ? 'contained' : 'outlined'}
                    onClick={() => setOptionType('call')}
                    startIcon={optionType === 'call' ? <CheckIcon /> : null}
                    sx={{
                      backgroundColor: optionType === 'call' ? '#fca2ae' : 'transparent',
                      color: optionType === 'call' ? '#1d1b20' : '#1d1b20',
                      borderColor: '#fca2ae',
                      px: 3,
                      py: 1,
                    }}
                  >
                    Call
                  </Button>
                  <Button
                    variant={optionType === 'put' ? 'contained' : 'outlined'}
                    onClick={() => setOptionType('put')}
                    sx={{
                      backgroundColor: optionType === 'put' ? '#fca2ae' : 'transparent',
                      color: optionType === 'put' ? '#1d1b20' : '#1d1b20',
                      borderColor: '#fca2ae',
                      px: 3,
                      py: 1,
                    }}
                  >
                    Put
                  </Button>
                </ButtonGroup>
              </Box>
            </Box>
          </Box>
          
          {/* Calculate Button */}
          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
            <Button
              onClick={handleCalculate}
              variant="contained"
              size="large"
              sx={{
                backgroundColor: '#ba1537',
                color: 'white',
                px: 6,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                borderRadius: 2,
                '&:hover': {
                  backgroundColor: '#a0102e',
                },
              }}
            >
              Calculate
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SingleCalculatorNew;