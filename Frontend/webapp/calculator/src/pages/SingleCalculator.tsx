import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Autocomplete,
  ButtonGroup,
  Tooltip,
  IconButton,
  Popover,
  Chip,
  FormHelperText,
} from '@mui/material';
import { Search as SearchIcon, Info as InfoIcon, CalendarToday as CalendarIcon } from '@mui/icons-material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useNavigate } from 'react-router-dom';
import { calculateOption, OptionCalculationInput, getUnderlyings, Underlying, saveSimulation, SimulationHistoryCreate } from '../services/api';
import AuthTextField from '../components/AuthTextField';

const SingleCalculator: React.FC = () => {
  const navigate = useNavigate();
  const [underlyings, setUnderlyings] = useState<Underlying[]>([]);
  const [selectedUnderlying, setSelectedUnderlying] = useState<Underlying | null>(null);
  const [searchType, setSearchType] = useState<'isin' | 'name'>('isin');
  const [formData, setFormData] = useState({
    strike_price: '',
    maturity: '',
    risk_free_rate: '0.05',
    volatility: '0.02',
    pricing_model: 'BlackScholes',
    option_type: 'call',
    binomial_steps: '',
    monte_carlo_simulations: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [underlyingError, setUnderlyingError] = useState<string | null>(null);
  const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
  const [popoverContent, setPopoverContent] = useState<string>('');
  const [underlyingLoading, setUnderlyingLoading] = useState(false);
  const [maturityType, setMaturityType] = useState<'duration' | 'calendar'>('duration');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [durationValue, setDurationValue] = useState('');
  const [durationUnit, setDurationUnit] = useState<'days' | 'months' | 'years'>('days');
  
  // Real-time calculation states
  const [realtimePrice, setRealtimePrice] = useState<number | null>(null);
  const [realtimeLoading, setRealtimeLoading] = useState(false);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  // Fetch underlyings on component mount
  useEffect(() => {
    const fetchUnderlyings = async () => {
      try {
        setUnderlyingLoading(true);
        // Try to fetch from API first
        try {
          const data = await getUnderlyings();
          setUnderlyings(data);
        } catch (apiError) {
          // Fallback to mock data if API fails
          const mockData: Underlying[] = [
            { id: 1, isin: 'FR0000120271', ticker: 'PT.B', name: 'Pétrole Brent', current_price: 53.38, currency: 'EUR' },
            { id: 2, isin: 'NL0000235190', ticker: 'AIR.PA', name: 'Airbus', current_price: 193.86, currency: 'EUR' },
            { id: 3, isin: 'FR0000131104', ticker: 'BNP.PA', name: 'BNP Paribas', current_price: 78.43, currency: 'EUR' },
            { id: 4, isin: 'FR0000120321', ticker: 'OR.PA', name: "L'Oréal", current_price: 366.10, currency: 'EUR' },
            { id: 5, isin: 'FR0000121014', ticker: 'MC.PA', name: 'LVMH', current_price: 506.80, currency: 'EUR' },
            { id: 6, isin: 'NL00150001Q9', ticker: 'CSTM', name: 'Constellium', current_price: 2100.00, currency: 'EUR' },
          ];
          setUnderlyings(mockData);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch underlyings');
      } finally {
        setUnderlyingLoading(false);
      }
    };

    fetchUnderlyings();
  }, []);

  // Real-time calculation when all required fields are filled
  useEffect(() => {
    const calculateRealtimePrice = async () => {
      // Check if all required fields are filled
      if (!selectedUnderlying) {
        setRealtimePrice(null);
        setRealtimeError(null);
        return;
      }

      const strikePrice = parseFloat(formData.strike_price);
      const maturity = parseFloat(formData.maturity);
      const riskFreeRate = parseFloat(formData.risk_free_rate);
      const volatility = parseFloat(formData.volatility);

      // Validate required fields
      if (
        isNaN(strikePrice) || strikePrice <= 0 ||
        isNaN(maturity) || maturity <= 0 ||
        isNaN(riskFreeRate) || riskFreeRate < 0 ||
        isNaN(volatility) || volatility < 0
      ) {
        setRealtimePrice(null);
        setRealtimeError(null);
        return;
      }

      // Check conditional fields based on pricing model
      if (formData.pricing_model === 'MonteCarlo' || formData.pricing_model === 'All') {
        const monteCarloSims = parseInt(formData.monte_carlo_simulations) || 0;
        if (monteCarloSims < 1000) {
          setRealtimePrice(null);
          setRealtimeError(null);
          return;
        }
      }

      if (formData.pricing_model === 'Binomial' || formData.pricing_model === 'All') {
        const binomialSteps = parseInt(formData.binomial_steps) || 0;
        if (binomialSteps < 1) {
          setRealtimePrice(null);
          setRealtimeError(null);
          return;
        }
      }

      // All fields are valid, calculate price
      setRealtimeLoading(true);
      setRealtimeError(null);

      try {
        const input: OptionCalculationInput = {
          underlying_price: selectedUnderlying.current_price,
          strike_price: strikePrice,
          maturity: maturity,
          risk_free_rate: riskFreeRate,
          volatility: volatility,
          option_type: formData.option_type as 'call' | 'put',
          currency: selectedUnderlying.currency,
          pricing_model: formData.pricing_model,
          steps: parseInt(formData.binomial_steps) || 100,
          nb_simulations: parseInt(formData.monte_carlo_simulations) || 10000,
        };

        const result = await calculateOption(input);
        setRealtimePrice(result.price);
      } catch (err: any) {
        setRealtimeError(err.message || 'Failed to calculate price');
        setRealtimePrice(null);
      } finally {
        setRealtimeLoading(false);
      }
    };

    // Debounce the calculation to avoid too many API calls
    const timeoutId = setTimeout(() => {
      calculateRealtimePrice();
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [
    selectedUnderlying,
    formData.strike_price,
    formData.maturity,
    formData.risk_free_rate,
    formData.volatility,
    formData.option_type,
    formData.pricing_model,
    formData.binomial_steps,
    formData.monte_carlo_simulations,
  ]);

  const handleUnderlyingChange = (underlying: Underlying | null) => {
    setSelectedUnderlying(underlying);
    if (underlying) {
      setFormData(prev => ({
        ...prev,
        underlying_price: underlying.current_price
      }));
      // Clear any previous error when selecting a valid underlying
      setError('');
      setUnderlyingError('');
    }
  };

  const handleSearchTypeChange = (event: React.MouseEvent<HTMLElement>, newType: 'isin' | 'name') => {
    if (newType !== null) {
      setSearchType(newType);
      setSelectedUnderlying(null);
    }
  };

  const handleInfoClick = (event: React.MouseEvent<HTMLElement>, content: string) => {
    setPopoverAnchor(event.currentTarget);
    setPopoverContent(content);
  };

  const calculateMaturityFromDate = (date: Date): number => {
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    return diffDays / 365; // Convert to years
  };

  const calculateMaturityFromDuration = (value: number, unit: 'days' | 'months' | 'years'): number => {
    switch (unit) {
      case 'days':
        return value / 365;
      case 'months':
        return value / 12;
      case 'years':
        return value;
      default:
        return 0;
    }
  };

  const getMaturityDateFromDuration = (value: number, unit: 'days' | 'months' | 'years'): string => {
    try {
      const today = new Date();
      let newDate: Date;
      
      switch (unit) {
        case 'days':
          newDate = new Date(today.getTime() + (value * 24 * 60 * 60 * 1000));
          break;
        case 'months':
          newDate = new Date(today.getFullYear(), today.getMonth() + value, today.getDate());
          break;
        case 'years':
          newDate = new Date(today.getFullYear() + value, today.getMonth(), today.getDate());
          break;
        default:
          newDate = new Date(today);
      }
      
      // Validate date
      if (isNaN(newDate.getTime())) {
        return 'Date invalide';
      }
      
      // Format as string
      const day = newDate.getDate().toString().padStart(2, '0');
      const month = (newDate.getMonth() + 1).toString().padStart(2, '0');
      const year = newDate.getFullYear().toString();
      
      const result = `${day}/${month}/${year}`;
      console.log('getMaturityDateFromDuration:', { value, unit, result });
      return result;
    } catch (error) {
      console.error('Error in getMaturityDateFromDuration:', error);
      return 'Erreur de calcul';
    }
  };

  const handleDurationChange = (value: string) => {
    setDurationValue(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      const years = calculateMaturityFromDuration(numValue, durationUnit);
      setFormData(prev => ({
        ...prev,
        maturity: years.toFixed(4)
      }));
    }
  };

  const handleDurationUnitChange = (unit: 'days' | 'months' | 'years') => {
    setDurationUnit(unit);
    const numValue = parseFloat(durationValue);
    if (!isNaN(numValue) && numValue > 0) {
      const years = calculateMaturityFromDuration(numValue, unit);
      setFormData(prev => ({
        ...prev,
        maturity: years.toFixed(4)
      }));
    }
  };

  const handleDateSelect = (date: Date | null) => {
    setSelectedDate(date);
    if (date) {
      const years = calculateMaturityFromDate(date);
      setFormData(prev => ({
        ...prev,
        maturity: years.toFixed(4)
      }));
    }
  };

  const handleInfoClose = () => {
    setPopoverAnchor(null);
    setPopoverContent('');
  };

  const handleFormChange = (e: any) => {
    const { name, value } = e.target;
    
    // Clear error if validation passes
    if (error) {
      setError('');
    }
    
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation finale avant soumission
    const maturity = parseFloat(formData.maturity);
    const riskFreeRate = parseFloat(formData.risk_free_rate);
    const volatility = parseFloat(formData.volatility);
    const strikePrice = parseFloat(formData.strike_price);
    
    if (!selectedUnderlying) {
      setUnderlyingError('Veuillez sélectionner un actif sous-jacent');
      return;
    }
    
    if (maturity < 0) {
      setError('La maturité ne peut pas être négative');
      return;
    }
    
    if (riskFreeRate < 0 || riskFreeRate > 1) {
      setError('Le taux sans risque doit être entre 0 et 1 (ex: 0.01 pour 1%)');
      return;
    }
    
    if (volatility < 0 || volatility > 1) {
      setError('La volatilité doit être entre 0 et 1 (ex: 0.2 pour 20%)');
      return;
    }
    
    if (strikePrice < 0) {
      setError('Le prix d\'exercice ne peut pas être négatif');
      return;
    }
    
    // Validation for Monte Carlo simulations
    const monteCarloSims = parseInt(formData.monte_carlo_simulations) || 0;
    if (formData.pricing_model === 'MonteCarlo' || formData.pricing_model === 'All') {
      if (monteCarloSims < 1000) {
        setError('Le nombre de simulations Monte Carlo doit être supérieur ou égal à 1000');
        return;
      }
    }
    
    // Validation for Binomial steps
    const binomialSteps = parseInt(formData.binomial_steps) || 0;
    if (formData.pricing_model === 'Binomial' || formData.pricing_model === 'All') {
      if (binomialSteps < 1) {
        setError('Le nombre d\'étapes binomiales doit être supérieur ou égal à 1');
        return;
      }
    }
    
    if (!selectedUnderlying) {
      setUnderlyingError('Veuillez sélectionner un actif sous-jacent');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const input: OptionCalculationInput = {
        underlying_price: selectedUnderlying.current_price,
        strike_price: parseFloat(formData.strike_price),
        maturity: parseFloat(formData.maturity),
        risk_free_rate: parseFloat(formData.risk_free_rate),
        volatility: parseFloat(formData.volatility),
        option_type: formData.option_type as 'call' | 'put',
        currency: selectedUnderlying.currency,
        pricing_model: formData.pricing_model,
        steps: parseInt(formData.binomial_steps) || 100,
        nb_simulations: parseInt(formData.monte_carlo_simulations) || 10000,
      };

      console.log('Sending input to API:', input);
      console.log('Form data:', formData);

        // Call the real API
        const result = await calculateOption(input);
        console.log('API result:', result);
        
        // Save simulation to history
        try {
          const simulationData: SimulationHistoryCreate = {
            model_type: formData.pricing_model,
            input_params: {
              underlying_price: selectedUnderlying.current_price,
              strike_price: parseFloat(formData.strike_price),
              maturity: parseFloat(formData.maturity),
              risk_free_rate: parseFloat(formData.risk_free_rate),
              volatility: parseFloat(formData.volatility),
              option_type: formData.option_type,
              currency: selectedUnderlying.currency,
              steps: parseInt(formData.binomial_steps) || undefined,
              nb_simulations: parseInt(formData.monte_carlo_simulations) || undefined,
              underlying_name: selectedUnderlying.name,
              underlying_ticker: selectedUnderlying.ticker,
              underlying_isin: selectedUnderlying.isin,
            },
            result: result,
            label: `${selectedUnderlying.name} - ${formData.option_type.toUpperCase()} - ${formData.pricing_model}`,
          };
          
          await saveSimulation(simulationData);
          console.log('Simulation saved to history');
        } catch (saveError) {
          console.error('Failed to save simulation:', saveError);
          // Don't block the user flow if saving fails
        }
        
        // Map the data to match what Result.tsx expects
      const resultState = {
        S: selectedUnderlying.current_price.toString(),
        K: formData.strike_price,
        T: formData.maturity,
        r: formData.risk_free_rate,
        sigma: formData.volatility,
        optionType: formData.option_type,
        pricingModel: formData.pricing_model,
        currency: selectedUnderlying.currency,
        result: result,
        underlying: selectedUnderlying,
        underlying_price: selectedUnderlying.current_price,
        steps: parseInt(formData.binomial_steps) || 100,
        nbSimulations: parseInt(formData.monte_carlo_simulations) || 10000,
      };
      
      navigate('/result', { state: resultState });
    } catch (err: any) {
      setError(err.message || 'Failed to calculate option price.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ width: '100%', ml: 0, p: 0.5 }}>
      <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', mb: 0.3, fontSize: '1.3rem' }}>
        Calculator
      </Typography>
      <Typography variant="body1" sx={{ color: '#ccc', mb: 0.8, fontSize: '0.8rem' }}>
        Enter your parameters to calculate...
      </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          {/* Choose the stock section */}
          <Paper
            elevation={0}
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 2,
              p: 3,
              mb: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
              <Typography variant="h6" sx={{ 
              color: 'text.primary', 
                fontWeight: 'bold', 
              mb: 0.5,
              fontSize: '1.125rem'
              }}>
              Stock
            </Typography>
            
            {/* Unified Search Bar */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              bgcolor: (theme) => theme.palette.mode === 'light' ? '#F3F4F6' : 'background.default',
              borderRadius: '24px',
              border: '1px solid',
              borderColor: (theme) => theme.palette.mode === 'light' ? '#E5E7EB' : 'divider',
              overflow: 'hidden',
              width: '100%',
              height: '56px',
            }}>
              {/* ISIN dropdown button */}
              <Button
                onClick={() => setSearchType(searchType === 'isin' ? 'name' : 'isin')}
                sx={{
                  minWidth: '80px',
                  px: 2,
                  py: 0,
                  bgcolor: (theme) => theme.palette.mode === 'light' ? '#F3F4F6 !important' : 'transparent',
                  color: 'text.primary',
                  borderRadius: '24px 0 0 24px',
                  textTransform: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 'normal',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  borderRight: (theme) => `1px solid ${theme.palette.mode === 'light' ? '#D1D5DB' : theme.palette.divider}`,
                  '&:hover': {
                    bgcolor: (theme) => theme.palette.mode === 'light' ? '#E5E7EB' : 'rgba(255, 255, 255, 0.05)',
                  }
                }}
                endIcon={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInfoClick(e, searchType === 'isin' 
                          ? "ISIN (International Securities Identification Number) est un code unique de 12 caractères qui identifie un titre financier. Exemple: FR0000120271 pour Pétrole Brent."
                          : "Recherchez par le nom de l'entreprise. Exemple: 'Pétrole Brent', 'Airbus', 'BNP Paribas'. Le système trouvera automatiquement l'ISIN correspondant."
                        );
                      }}
                      sx={{ 
                        color: 'text.secondary',
                        p: 0.5,
                        '&:hover': { 
                          bgcolor: (theme) => theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)'
                        }
                      }}
                    >
                      <InfoIcon fontSize="small" />
                    </IconButton>
                    <Box sx={{ fontSize: '0.6rem', color: 'text.secondary', ml: 0.5 }}>▼</Box>
                  </Box>
                }
              >
                {searchType === 'isin' ? 'ISIN' : 'Nom'}
              </Button>

              {/* Search input */}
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
                  
                  // Si l'utilisateur tape un ISIN exact qui n'existe pas
                  if (searchType === 'isin' && inputValue.length > 0 && filtered.length === 0) {
                    // Vérifier si c'est un ISIN valide mais pas trouvé
                    const isinPattern = /^[A-Z]{2}[A-Z0-9]{10}$/;
                    if (isinPattern.test(inputValue.toUpperCase())) {
                      setError('ISIN non trouvé dans la base de données');
                    }
                  }
                  
                  return filtered;
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={searchType === 'isin' ? "Rechercher un ISIN" : "Rechercher un nom"}
                    variant="standard"
                    sx={{
                      backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F3F4F6 !important' : 'transparent',
                      borderRadius: '0 24px 24px 0',
                      height: '100%',
                      '& .MuiInput-root': {
                        backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F3F4F6 !important' : 'transparent',
                      },
                      '& .MuiInput-input': {
                        backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F3F4F6 !important' : 'transparent',
                      }
                    }}
                    InputProps={{
                      ...params.InputProps,
                      disableUnderline: true,
                      sx: {
                        color: 'text.primary',
                        px: 2,
                        py: 0,
                        fontSize: '1rem',
                        height: '100%',
                        '&::placeholder': {
                          color: 'text.disabled',
                          opacity: 1,
                        }
                      },
                      endAdornment: (
                        <>
                          {underlyingLoading ? <CircularProgress color="inherit" size={20} /> : null}
                          <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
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
              <Box sx={{ mt: 0.5 }}>
                <Typography variant="body2" sx={{ 
                  color: (theme) => theme.palette.mode === 'light' ? '#374151' : '#F9FAFB',
                  fontWeight: '500',
                  fontSize: '0.875rem'
                }}>
                  <strong>{selectedUnderlying.name}</strong> ({selectedUnderlying.ticker}), {selectedUnderlying.isin}, <span style={{ color: '#983744', fontWeight: '600' }}>{selectedUnderlying.currency} {selectedUnderlying.current_price.toFixed(2)}</span>
                </Typography>
              </Box>
            )}
            
            {/* Error message for underlying selection */}
            {underlyingError && (
              <Alert severity="error" sx={{ mt: 1, bgcolor: '#ffebee', color: '#c62828' }}>
                {underlyingError}
              </Alert>
            )}
          </Paper>



          {/* Calculation Parameters Section */}
          <Paper
            elevation={0}
            sx={{
              bgcolor: '#1a1a1a',
              borderRadius: 2,
              p: 3,
              mb: 1,
            }}
          >

            {/* Calculation parameters Section */}
            <Typography variant="h6" sx={{ 
              color: 'white', 
              fontWeight: 'bold', 
              mb: 0.5
            }}>
              Calculation parameters              
                  </Typography>
            
            {/* Duration Type Selection */}
            <Box sx={{ mb: 1, display: 'flex', gap: 0, alignItems: 'center' }}>
                <Button
                    onClick={() => setMaturityType('duration')}
                    sx={{
                    backgroundColor: maturityType === 'duration' ? '#983744' : '#FFE4E6',
                    color: maturityType === 'duration' ? 'white' : '#983744',
                    borderRadius: maturityType === 'duration' ? '20px' : '4px',
                    px: 2,
                    py: 1,
                    textTransform: 'none',
                    fontWeight: '400',
                    fontSize: '0.85rem',
                    minWidth: '90px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.6,
                    border: 'none',
                    boxShadow: 'none',
                    mr: 0.5,
                    '&:hover': {
                      backgroundColor: maturityType === 'duration' ? '#7A2F3A' : '#FFD1D5',
                      boxShadow: 'none',
                    }
                  }}
                >
                  {maturityType === 'duration' && <Box sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>✓</Box>}
                  Duration
                </Button>
                <Button
                    onClick={() => setMaturityType('calendar')}
                    sx={{
                    backgroundColor: maturityType === 'calendar' ? '#983744' : '#FFE4E6',
                    color: maturityType === 'calendar' ? 'white' : '#983744',
                    borderRadius: maturityType === 'calendar' ? '20px' : '4px',
                    px: 2,
                    py: 1,
                    textTransform: 'none',
                    fontWeight: '400',
                    fontSize: '0.85rem',
                    minWidth: '110px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.6,
                    border: 'none',
                    boxShadow: 'none',
                    '&:hover': {
                      backgroundColor: maturityType === 'calendar' ? '#7A2F3A' : '#FFD1D5',
                      boxShadow: 'none',
                    }
                  }}
                >
                  {maturityType === 'calendar' && <Box sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>✓</Box>}
                  Specific date
                </Button>

                {/* Option Type Selection */}
                <Box sx={{ ml: 50, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
                  <Typography variant="body2" sx={{ color: (theme) => theme.palette.mode === 'light' ? '#ccc' : '#9CA3AF', fontSize: '0.85rem' }}>
                    Option Type*
                  </Typography>
                  <Box sx={{
                    display: 'flex',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    width: 'fit-content',
                  }}>
                    <Button
                      onClick={() => setFormData(prev => ({ ...prev, option_type: 'call' }))}
                      sx={{
                        bgcolor: formData.option_type === 'call' ? '#983744' : '#FFE4E6',
                        color: formData.option_type === 'call' ? 'white' : '#983744',
                        textTransform: 'none',
                        fontWeight: formData.option_type === 'call' ? 'bold' : 'normal',
                        px: 2,
                        py: 1,
                        fontSize: '0.9rem',
                        borderRadius: '12px',
                        border: 'none',
                        minWidth: 80,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        '&:hover': {
                          bgcolor: formData.option_type === 'call' ? '#7A2F3A' : '#FFD1D5',
                        },
                      }}
                    >
                      {formData.option_type === 'call' && <Box sx={{ fontSize: '1rem', fontWeight: 'bold' }}>✓</Box>}
                      Call
                    </Button>
                    <Button
                      onClick={() => setFormData(prev => ({ ...prev, option_type: 'put' }))}
                      sx={{
                        bgcolor: formData.option_type === 'put' ? '#983744' : '#FFE4E6',
                        color: formData.option_type === 'put' ? 'white' : '#983744',
                        textTransform: 'none',
                        fontWeight: formData.option_type === 'put' ? 'bold' : 'normal',
                        px: 2,
                        py: 1,
                        fontSize: '0.9rem',
                        borderRadius: '12px',
                        border: 'none',
                        minWidth: 80,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        '&:hover': {
                          bgcolor: formData.option_type === 'put' ? '#7A2F3A' : '#FFD1D5',
                        },
                      }}
                    >
                      {formData.option_type === 'put' && <Box sx={{ fontSize: '1rem', fontWeight: 'bold' }}>✓</Box>}
                      Put
                    </Button>
                  </Box>
                </Box>
                </Box>

            {/* Duration Input Fields */}
            {maturityType === 'duration' && (
              <Box sx={{
                display: 'flex',
                gap: 1.5,
                mb: 0,
                alignItems: 'center',
                ml: 0,
                mt: 1
              }}>
                <TextField
                        value={durationValue}
                        onChange={(e) => handleDurationChange(e.target.value)}
                  variant="outlined"
                  type="number"
                  placeholder="Value"
                  inputProps={{ min: 1 }}
                  sx={{ 
                    width: 80,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F5F5F5' : '#2a2f34',
                      borderRadius: '0',
                      height: '36px',
                      '& fieldset': {
                        border: 'none',
                        borderBottom: (theme) => `1px solid ${theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.23)' : 'rgba(247, 249, 251, 0.35)'}`,
                      },
                      '&:hover fieldset': {
                        borderBottom: (theme) => `1px solid ${theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(247, 249, 251, 0.5)'}`,
                      },
                      '&.Mui-focused fieldset': {
                        borderBottom: (theme) => `2px solid ${theme.palette.mode === 'light' ? '#1976d2' : 'rgba(247, 249, 251, 0.8)'}`,
                      },
                    },
                    '& .MuiInputBase-input': {
                      padding: '8px 12px',
                      fontSize: '0.85rem',
                      color: (theme) => theme.palette.mode === 'light' ? '#1A1A1A' : '#FFFFFF',
                    },
                  }}
                />
                <FormControl sx={{ minWidth: 90 }}>
                        <Select
                          value={durationUnit}
                          onChange={(e) => handleDurationUnitChange(e.target.value as 'days' | 'months' | 'years')}
                          sx={{
                      backgroundColor: (theme) => theme.palette.mode === 'light' ? '#F5F5F5' : '#2a2f34',
                      borderRadius: '0',
                      height: '36px',
                            '& .MuiOutlinedInput-notchedOutline': {
                        border: 'none',
                        borderBottom: (theme) => `1px solid ${theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.23)' : 'rgba(247, 249, 251, 0.35)'}`,
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderBottom: (theme) => `1px solid ${theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(247, 249, 251, 0.5)'}`,
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderBottom: (theme) => `2px solid ${theme.palette.mode === 'light' ? '#1976d2' : 'rgba(247, 249, 251, 0.8)'}`,
                      },
                      '& .MuiSelect-select': {
                        padding: '8px 12px',
                        fontSize: '0.85rem',
                        color: (theme) => theme.palette.mode === 'light' ? '#1A1A1A' : '#FFFFFF',
                            },
                    }}
                  >
                    <MenuItem value="days" sx={{ fontSize: '0.85rem' }}>Days</MenuItem>
                    <MenuItem value="months" sx={{ fontSize: '0.85rem' }}>Months</MenuItem>
                    <MenuItem value="years" sx={{ fontSize: '0.85rem' }}>Years</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
            )}

            {/* Calendar Date Picker */}
            {maturityType === 'calendar' && (
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                  label="Maturity Date"
                        value={selectedDate}
                  onChange={(newValue) => handleDateSelect(newValue)}
                        minDate={new Date()}
                      />
                    </LocalizationProvider>
            )}

            {/* Maturity calculated text */}
            <Typography variant="body2" sx={{ color: (theme) => theme.palette.mode === 'light' ? '#9CA3AF !important' : '#9CA3AF !important', fontSize: '0.875rem', mt: 0.2, fontStyle: 'italic' }}>
              *Maturity calculated until {(() => {
                  if (maturityType === 'duration' && durationValue && !isNaN(parseFloat(durationValue)) && parseFloat(durationValue) > 0) {
                    const result = getMaturityDateFromDuration(parseFloat(durationValue), durationUnit);
                    return String(result);
                  } else if (maturityType === 'calendar' && selectedDate) {
                          const day = selectedDate.getDate().toString().padStart(2, '0');
                          const month = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
                          const year = selectedDate.getFullYear();
                          return `${day}/${month}/${year}`;
                  }
                  return '';
                        })()}
                      </Typography>

            
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
              {/* Left Column */}
              <Box sx={{ flex: 1 }}>
                <Box sx={{ mb: -1 }}>
                  <AuthTextField
                    margin="normal"
                    required
                    fullWidth
                    name="volatility"
                    label="Volatility (σ) *"
                    type="number"
                    autoComplete="volatility"
                    value={formData.volatility}
                    onChange={handleFormChange}
                    placeholder="Ex: 0.2 (20%)"
                    inputProps={{ step: 0.01, min: 0, max: 1 }}
                    sx={{
                      '& .MuiInputBase-input': {
                        paddingTop: 12,
                        paddingBottom: 12,
                      },
                    }}
                  />
                </Box>
                
                <Box sx={{ mb: -1 }}>
                  <AuthTextField
                    margin="normal"
                    required
                    fullWidth
                name="risk_free_rate"
                    label="Risk-free Rate (r) *"
                    type="number"
                    autoComplete="risk-free-rate"
                value={formData.risk_free_rate}
                onChange={handleFormChange}
                    placeholder="Ex: 0.05 (5%)"
                    inputProps={{ step: 0.001, min: 0 }}
                    sx={{
                      '& .MuiInputBase-input': {
                        paddingTop: 12,
                        paddingBottom: 12,
                      },
                    }}
              />
              </Box>

                <Box sx={{ mb: -1 }}>
                  <AuthTextField
                    margin="normal"
                    required
                    fullWidth
                    name="strike_price"
                    label="Strike Price (K) *"
                    type="number"
                    autoComplete="strike-price"
                    value={formData.strike_price}
                    onChange={handleFormChange}
                    placeholder="Ex: 100"
                    inputProps={{ step: 0.01, min: 0 }}
                    sx={{
                      '& .MuiInputBase-input': {
                        paddingTop: 12,
                        paddingBottom: 12,
                      },
                    }}
                  />
                </Box>
                
              </Box>

              {/* Right Column */}
              <Box sx={{ flex: 1 }}>
                {/* Pricing Model */}
                <Box sx={{ mb: -1 }}>
                  <AuthTextField
                    margin="normal"
                    required
                    fullWidth
                    name="pricing_model"
                    label="Pricing model *"
                    select
                    value={formData.pricing_model}
                    onChange={handleFormChange}
                    placeholder="Ex: Black-Scholes"
                    sx={{
                      '& .MuiInputBase-input': {
                        paddingTop: 12,
                        paddingBottom: 12,
                        },
                    }}
                  >
                    <MenuItem value="BlackScholes">Black-Scholes</MenuItem>
                    <MenuItem value="Binomial">Binomial</MenuItem>
                    <MenuItem value="MonteCarlo">Monte Carlo</MenuItem>
                    <MenuItem value="All">All Models</MenuItem>
                  </AuthTextField>
            </Box>

                
                {/* Monte Carlo Parameters - Only show when Monte Carlo is selected */}
                {(formData.pricing_model === 'MonteCarlo' || formData.pricing_model === 'All') && (
                  <Box sx={{ mb: -1 }}>
                    <AuthTextField
                      margin="normal"
                      required
                      fullWidth
                      name="monte_carlo_simulations"
                      label="Number of Simulations *"
                      type="number"
                      autoComplete="simulations"
                      value={formData.monte_carlo_simulations}
              onChange={handleFormChange}
                      placeholder="Ex: 10000"
                      inputProps={{ min: 1000, max: 1000000 }}
                      sx={{
                        '& .MuiInputBase-input': {
                          paddingTop: 12,
                          paddingBottom: 12,
                        },
                      }}
            />
            </Box>
                )}

                {/* Binomial Parameters - Only show when Binomial is selected */}
            {(formData.pricing_model === 'Binomial' || formData.pricing_model === 'All') && (
                  <Box sx={{ mb: -1 }}>
                    <AuthTextField
                      margin="normal"
                      required
                      fullWidth
                name="binomial_steps"
                      label="Binomial Steps (N) *"
                      type="number"
                      autoComplete="steps"
                value={formData.binomial_steps}
                onChange={handleFormChange}
                placeholder="Ex: 100"
                      inputProps={{ min: 1 }}
                      sx={{
                        '& .MuiInputBase-input': {
                          paddingTop: 12,
                          paddingBottom: 12,
                        },
                      }}
              />
              </Box>
            )}

              </Box>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mt: 2, bgcolor: '#ffebee', color: '#c62828' }}>
                {error}
              </Alert>
            )}

          {/* Real-time Price Display and Calculate Button on same line */}
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 3, gap: 2, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
              {/* Real-time Price Display */}
              {(realtimePrice !== null || realtimeLoading || realtimeError) && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {realtimeLoading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={20} />
                      <Typography variant="body2" sx={{ 
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#9CA3AF',
                        fontSize: '0.875rem',
                      }}>
                        Calcul en cours...
                      </Typography>
                    </Box>
                  ) : realtimeError ? (
                    <Typography variant="body2" sx={{ 
                      color: '#ef5350',
                      fontSize: '0.875rem',
                    }}>
                      {realtimeError}
                    </Typography>
                  ) : realtimePrice !== null ? (
                    <Typography 
                      variant="h6" 
                      component="span"
                      sx={{ 
                        color: '#983744 !important',
                        fontWeight: '600',
                        fontSize: '1.1rem',
                        '&.MuiTypography-root': {
                          color: '#983744 !important',
                        },
                        '&.MuiTypography-h6': {
                          color: '#983744 !important',
                        },
                        '&': {
                          color: '#983744 !important',
                        },
                      }}
                      style={{ color: '#983744' }}
                    >
                      ~ {selectedUnderlying?.currency || ''} {realtimePrice.toFixed(2)}
                    </Typography>
                  ) : null}
                </Box>
              )}

              {/* Calculate Button */}
              <Button
                type="submit"
                variant="contained"
                sx={{
                  '&.MuiButton-root': {
                    bgcolor: '#983744 !important',
                    color: 'white !important',
                  },
                  '&.MuiButton-contained': {
                    bgcolor: '#983744 !important',
                    color: 'white !important',
                  },
                  textTransform: 'none',
                  fontWeight: 'bold',
                  px: 2,
                  py: 1,
                  fontSize: '0.9rem',
                  borderRadius: '12px',
                  border: 'none',
                  minWidth: 80,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  '&:hover': {
                    bgcolor: '#7A2F3A !important',
                    '&.MuiButton-root': {
                      bgcolor: '#7A2F3A !important',
                    },
                    '&.MuiButton-contained': {
                      bgcolor: '#7A2F3A !important',
                    },
                  },
                  '&:disabled': {
                    bgcolor: '#D1D5DB !important',
                    color: '#9CA3AF !important',
                    '&.MuiButton-root': {
                      bgcolor: '#D1D5DB !important',
                      color: '#9CA3AF !important',
                    },
                    '&.MuiButton-contained': {
                      bgcolor: '#D1D5DB !important',
                      color: '#9CA3AF !important',
                    },
                  },
                }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Calculate'}
              </Button>
            </Box>
          </Paper>
        </Box>

        {/* Info Popover */}
        <Popover
          open={Boolean(popoverAnchor)}
          anchorEl={popoverAnchor}
          onClose={handleInfoClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          sx={{
            '& .MuiPopover-paper': {
              bgcolor: '#2a2a2a',
              color: 'white',
              border: '1px solid #444',
              borderRadius: 2,
              maxWidth: 300,
              p: 2,
            },
          }}
        >
          <Typography variant="body2" sx={{ color: 'white', lineHeight: 1.5 }}>
            {popoverContent}
          </Typography>
        </Popover>
      </Box>
    );
  };

  export default SingleCalculator;