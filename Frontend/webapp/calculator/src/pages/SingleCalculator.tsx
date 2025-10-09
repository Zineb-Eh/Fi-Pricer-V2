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
    risk_free_rate: '',
    volatility: '',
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
            { id: 1, isin: 'FR0000120271', ticker: 'TTE.PA', name: 'TotalEnergies', current_price: 53.38, currency: 'EUR' },
            { id: 2, isin: 'NL0000235190', ticker: 'AIR.PA', name: 'Airbus', current_price: 193.86, currency: 'EUR' },
            { id: 3, isin: 'FR0000131104', ticker: 'BNP.PA', name: 'BNP Paribas', current_price: 78.43, currency: 'EUR' },
            { id: 4, isin: 'FR0000120321', ticker: 'OR.PA', name: "L'Oréal", current_price: 366.10, currency: 'EUR' },
            { id: 5, isin: 'FR0000121014', ticker: 'MC.PA', name: 'LVMH', current_price: 506.80, currency: 'EUR' },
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
              bgcolor: '#1a1a1a',
              borderRadius: 2,
              p: 1,
              mb: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Typography variant="h6" sx={{ 
                color: 'white', 
                fontWeight: 'bold', 
                fontSize: '0.9rem',
                textAlign: 'left'
              }}>
                Choose the stock
              </Typography>
              <IconButton
                size="small"
                onClick={(e) => handleInfoClick(e, searchType === 'isin' 
                  ? "ISIN (International Securities Identification Number) est un code unique de 12 caractères qui identifie un titre financier. Exemple: FR0000120271 pour TotalEnergies."
                  : "Recherchez par le nom de l'entreprise. Exemple: 'TotalEnergies', 'Airbus', 'BNP Paribas'. Le système trouvera automatiquement l'ISIN correspondant."
                )}
                sx={{ 
                  ml: 1, 
                  color: '#999',
                  '&:hover': { 
                    bgcolor: 'rgba(153, 153, 153, 0.1)' 
                  }
                }}
              >
                <InfoIcon fontSize="small" />
              </IconButton>
            </Box>
            
            {/* Unified search bar */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              bgcolor: '#2a2a2a',
              borderRadius: '12px', // Rounded corners
              border: '1px solid #444', // Subtle border
              overflow: 'hidden',
              width: '100%',
              height: '56px',
              '&:hover': {
                borderColor: '#666',
              },
              '&:focus-within': {
                borderColor: '#ffb3b3',
              }
            }}>
              {/* ISIN dropdown button */}
              <Button
                onClick={() => setSearchType(searchType === 'isin' ? 'name' : 'isin')}
                sx={{
                  minWidth: '80px',
                  px: 2,
                  py: 0,
                  bgcolor: '#333', // Slightly lighter background for dropdown
                  color: 'white',
                  borderRadius: '12px 0 0 12px', // Rounded left corners only
                  textTransform: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 'bold',
                  height: '100%',
                  '&:hover': {
                    bgcolor: '#444',
                  }
                }}
                endIcon={<Box sx={{ ml: 0.5, fontSize: '0.6rem', color: 'white' }}>▼</Box>}
              >
                {searchType === 'isin' ? 'ISIN' : 'Name'}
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
                    InputProps={{
                      ...params.InputProps,
                      disableUnderline: true,
                      sx: {
                        color: 'white',
                        px: 2,
                        py: 0,
                        fontSize: '1rem',
                        height: '100%',
                        borderRadius: '0 12px 12px 0', // Rounded right corners only
                        '&::placeholder': {
                          color: '#ccc',
                          opacity: 1,
                        }
                      },
                      endAdornment: (
                        <>
                          {underlyingLoading ? <CircularProgress color="inherit" size={20} /> : null}
                          <SearchIcon sx={{ color: '#ccc', mr: 1 }} />
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            </Box>

            {selectedUnderlying && (
              <Box sx={{ mt: 2, p: 2, bgcolor: '#333', borderRadius: 1 }}>
                <Typography variant="body2" sx={{ color: '#ccc' }}>
                  Selected: {selectedUnderlying.name} ({selectedUnderlying.ticker}) - {selectedUnderlying.isin}
                </Typography>
                <Typography variant="h6" sx={{ color: '#ffb3b3', fontWeight: 'bold' }}>
                  Current Price: {selectedUnderlying.current_price.toFixed(2)} {selectedUnderlying.currency}
                </Typography>
              </Box>
            )}
            
            {/* Error message for underlying selection */}
            {underlyingError && (
              <Alert severity="error" sx={{ mt: 0.3, bgcolor: '#ffebee', color: '#c62828' }}>
                {underlyingError}
              </Alert>
            )}
          </Paper>

          {/* Choose calculation parameters section */}
          <Paper
            elevation={0}
            sx={{
              bgcolor: '#1a1a1a',
              borderRadius: 2,
              p: 1,
              mb: 1,
            }}
          >
            <Typography variant="h6" sx={{ color: 'white', mb: 1, fontWeight: 'bold', fontSize: '0.9rem' }}>
              Choose calculation parameters
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 1, bgcolor: '#ffebee', color: '#c62828' }}>
                {error}
              </Alert>
            )}

            {/* Input fields grid */}
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: 0.8,
              mb: 1
            }}>
              <Box sx={{ position: 'relative' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mb: 0.3 }}>
                  <Typography variant="body2" sx={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>
                    Time to Maturity (T) in years*
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => handleInfoClick(e, "Durée restante jusqu'à l'expiration de l'option en années. Utilisez les boutons rapides ou sélectionnez une date précise.")}
                    sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                  >
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Box>
                
                {/* Mode selection */}
                <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                  <Chip
                    label="Durée"
                    size="small"
                    onClick={() => setMaturityType('duration')}
                    sx={{
                      bgcolor: maturityType === 'duration' ? '#ffb3b3' : '#333',
                      color: maturityType === 'duration' ? '#1a1a1a' : 'white',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: maturityType === 'duration' ? '#ffb3b3' : '#555' }
                    }}
                  />
                  <Chip
                    label="Calendrier"
                    size="small"
                    onClick={() => setMaturityType('calendar')}
                    sx={{
                      bgcolor: maturityType === 'calendar' ? '#ffb3b3' : '#333',
                      color: maturityType === 'calendar' ? '#1a1a1a' : 'white',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: maturityType === 'calendar' ? '#ffb3b3' : '#555' }
                    }}
                  />
                </Box>

                {/* Duration mode */}
                {maturityType === 'duration' && (
                  <Box sx={{ mb: 1 }}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}>
                      <AuthTextField
                        type="number"
                        value={durationValue}
                        onChange={(e) => handleDurationChange(e.target.value)}
                        placeholder="30"
                        inputProps={{ min: 1, step: 1 }}
                        sx={{ width: '80px' }}
                      />
                      <FormControl size="small" sx={{ minWidth: 100 }}>
                        <Select
                          value={durationUnit}
                          onChange={(e) => handleDurationUnitChange(e.target.value as 'days' | 'months' | 'years')}
                          sx={{
                            bgcolor: '#2a2a2a',
                            color: 'white',
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#444',
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#666',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#ffb3b3',
                            },
                            '& .MuiSvgIcon-root': {
                              color: 'white',
                            },
                          }}
                        >
                          <MenuItem value="days">Jours</MenuItem>
                          <MenuItem value="months">Mois</MenuItem>
                          <MenuItem value="years">Années</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                    {durationValue && !isNaN(parseFloat(durationValue)) && parseFloat(durationValue) > 0 && (
                      <Typography variant="body2" sx={{ color: '#ffb3b3', fontSize: '0.75rem' }}>
                        Date de maturité: {(() => {
                          const result = getMaturityDateFromDuration(parseFloat(durationValue), durationUnit);
                          console.log('getMaturityDateFromDuration result:', result, typeof result);
                          return String(result);
                        })()}
                      </Typography>
                    )}
                  </Box>
                )}

                {/* Calendar mode */}
                {maturityType === 'calendar' && (
                  <Box sx={{ mb: 1 }}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DatePicker
                        label="Sélectionner une date d'expiration"
                        value={selectedDate}
                        onChange={handleDateSelect}
                        minDate={new Date()}
                        slotProps={{
                          textField: {
                            size: 'small',
                            sx: {
                              width: '100%',
                              '& .MuiOutlinedInput-root': {
                                bgcolor: '#2a2a2a',
                                color: 'white',
                                height: '40px',
                                borderRadius: '8px',
                                '& fieldset': {
                                  borderColor: '#444',
                                  borderRadius: '8px',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#666',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#ffb3b3',
                                },
                              },
                              '& .MuiInputLabel-root': {
                                color: '#999',
                                fontSize: '0.875rem',
                                '&.Mui-focused': {
                                  color: '#ffb3b3',
                                },
                                '&.MuiInputLabel-shrink': {
                                  color: '#ffb3b3',
                                },
                              },
                              '& .MuiInputBase-input': {
                                padding: '10px 14px',
                                fontSize: '0.875rem',
                              },
                            }
                          }
                        }}
                      />
                    </LocalizationProvider>
                    {selectedDate && (
                      <Typography variant="body2" sx={{ color: '#ffb3b3', fontSize: '0.75rem', mt: 0.5 }}>
                        Date de maturité: {(() => {
                          const day = selectedDate.getDate().toString().padStart(2, '0');
                          const month = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
                          const year = selectedDate.getFullYear();
                          return `${day}/${month}/${year}`;
                        })()}
                      </Typography>
                    )}
                  </Box>
                )}

                {/* Hidden maturity field for calculations */}
                <input
                  type="hidden"
                  name="maturity"
                  value={formData.maturity}
                />

              </Box>

              <Box sx={{ position: 'relative' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mb: 0.3 }}>
                  <Typography variant="body2" sx={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>
                    Risk-free Rate (r)* - Format: 0.01 pour 1%
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => handleInfoClick(e, "Taux d'intérêt sans risque (généralement le taux des obligations d'État). Format décimal: 0.01 = 1%, 0.05 = 5%")}
                    sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                  >
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Box>
              <AuthTextField
                name="risk_free_rate"
                type="number"
                value={formData.risk_free_rate}
                onChange={handleFormChange}
                required
                placeholder="Ex: 0.01 pour 1%"
                inputProps={{ step: 0.001 }}
              />
              </Box>

              <Box sx={{ position: 'relative' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mb: 0.3 }}>
                  <Typography variant="body2" sx={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>
                    Volatility (σ) - Format: 0.2 pour 20%
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => handleInfoClick(e, "Volatilité de l'actif sous-jacent (variabilité des prix). Format décimal: 0.2 = 20%, 0.3 = 30%. Plus la volatilité est élevée, plus l'option est chère")}
                    sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                  >
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Box>
              <AuthTextField
                name="volatility"
                type="number"
                value={formData.volatility}
                onChange={handleFormChange}
                placeholder="Ex: 0.2 pour 20%"
                inputProps={{ step: 0.001 }}
              />
              </Box>

              <Box sx={{ position: 'relative' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mb: 0.3 }}>
                  <Typography variant="body2" sx={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>
                    Pricing model*
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => handleInfoClick(e, "Modèle de calcul utilisé pour évaluer l'option. Black-Scholes: modèle continu classique. Binomial: modèle discret par étapes. Monte Carlo: simulation aléatoire")}
                    sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                  >
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Box>
                <FormControl>
                  <Select
                    name="pricing_model"
                    value={formData.pricing_model}
                    onChange={handleFormChange}
                    sx={{
                      color: 'white',
                      bgcolor: '#2a2f34',
                      borderRadius: '4px 4px 0 0',
                      minHeight: 56,
                      '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                      '& .MuiSvgIcon-root': { color: 'white' },
                      '& .MuiSelect-select': {
                        py: 2,
                        px: 2,
                        borderBottom: '1px solid rgba(247, 249, 251, 0.35)',
                        '&:hover': {
                          borderBottom: '1px solid rgba(247, 249, 251, 0.5)',
                        },
                        '&:focus': {
                          borderBottom: '1px solid rgba(247, 249, 251, 0.8)',
                        }
                      },
                      '&:before': { borderBottom: '1px solid rgba(247, 249, 251, 0.35)' },
                      '&:hover:before': { borderBottom: '1px solid rgba(247, 249, 251, 0.5)' },
                      '&:after': { borderBottom: '1px solid rgba(247, 249, 251, 0.8)' },
                    }}
                  >
                    <MenuItem value="BlackScholes">Black-Scholes</MenuItem>
                    <MenuItem value="Binomial">Binomial</MenuItem>
                    <MenuItem value="MonteCarlo">Monte Carlo</MenuItem>
                    <MenuItem value="All">All Models</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>

          {/* Strike Price - Full width */}
          <Box sx={{ mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'white', fontSize: '13px', fontWeight: 500 }}>
                  Strike Price (K)*
                </Typography>
                <IconButton
                  size="small"
                  onClick={(e) => handleInfoClick(e, "Prix d'exercice de l'option (prix auquel l'acheteur peut acheter/vendre l'actif). Doit être positif")}
                  sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                >
                  <InfoIcon fontSize="small" />
                </IconButton>
              </Box>
            <AuthTextField
              name="strike_price"
              type="number"
              value={formData.strike_price}
              onChange={handleFormChange}
              required
              placeholder="Placeholder"
              fullWidth
              inputProps={{ step: 0.01 }}
            />
            </Box>

            {/* Conditional fields for Binomial and Monte Carlo */}
            {(formData.pricing_model === 'Binomial' || formData.pricing_model === 'All') && (
              <Box sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mb: 0.3 }}>
                  <Typography variant="body2" sx={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>
                    Binomial Steps (N)*
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => handleInfoClick(e, "Nombre d'étapes dans l'arbre binomial. Plus le nombre est élevé, plus le calcul est précis mais plus lent. Recommandé: 100-1000")}
                    sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                  >
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Box>
              <AuthTextField
                name="binomial_steps"
                type="number"
                value={formData.binomial_steps}
                onChange={handleFormChange}
                required
                placeholder="Ex: 100"
                fullWidth
                inputProps={{ step: 1 }}
              />
              </Box>
            )}

            {(formData.pricing_model === 'MonteCarlo' || formData.pricing_model === 'All') && (
              <Box sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mb: 0.3 }}>
                  <Typography variant="body2" sx={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>
                    Monte Carlo Simulations (M)*
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => handleInfoClick(e, "Nombre de simulations Monte Carlo. Plus le nombre est élevé, plus le calcul est précis mais plus lent. Recommandé: 10000-100000")}
                    sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                  >
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Box>
              <AuthTextField
                name="monte_carlo_simulations"
                type="number"
                value={formData.monte_carlo_simulations}
                onChange={handleFormChange}
                required
                placeholder="Ex: 10000"
                fullWidth
                inputProps={{ step: 1000 }}
              />
              </Box>
            )}

            {/* Option Type Toggle */}
            <Box sx={{ mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mb: 0.8 }}>
                <Typography variant="body1" sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.8rem' }}>
                  Type
                </Typography>
                <IconButton
                  size="small"
                  onClick={(e) => handleInfoClick(e, "Type d'option: Call = droit d'acheter l'actif au prix d'exercice. Put = droit de vendre l'actif au prix d'exercice")}
                  sx={{ color: '#ccc', '&:hover': { color: 'white' } }}
                >
                  <InfoIcon fontSize="small" />
                </IconButton>
              </Box>
              <Box sx={{
                display: 'flex',
                bgcolor: '#333',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.23)',
                overflow: 'hidden',
                width: 'fit-content',
              }}>
                <Button
                  onClick={() => setFormData(prev => ({ ...prev, option_type: 'call' }))}
                  sx={{
                    bgcolor: formData.option_type === 'call' ? '#d32f2f' : 'transparent',
                    color: 'white',
                    textTransform: 'none',
                    fontWeight: formData.option_type === 'call' ? 'bold' : 'normal',
                    px: 3,
                    py: 1.5,
                    fontSize: '1rem',
                    borderRadius: 0,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    minWidth: 120,
                    justifyContent: 'flex-start',
                    '&:hover': {
                      bgcolor: formData.option_type === 'call' ? '#c62828' : 'rgba(255, 255, 255, 0.08)',
                    },
                  }}
                >
                  {formData.option_type === 'call' && (
                    <Box sx={{
                      width: 16,
                      height: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      ✓
                    </Box>
                  )}
                  Call option
                </Button>
                <Button
                  onClick={() => setFormData(prev => ({ ...prev, option_type: 'put' }))}
                  sx={{
                    bgcolor: formData.option_type === 'put' ? '#d32f2f' : 'transparent',
                    color: 'white',
                    textTransform: 'none',
                    fontWeight: formData.option_type === 'put' ? 'bold' : 'normal',
                    px: 3,
                    py: 1.5,
                    fontSize: '1rem',
                    borderRadius: 0,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    minWidth: 120,
                    justifyContent: 'flex-start',
                    '&:hover': {
                      bgcolor: formData.option_type === 'put' ? '#c62828' : 'rgba(255, 255, 255, 0.08)',
                    },
                  }}
                >
                  {formData.option_type === 'put' && (
                    <Box sx={{
                      width: 16,
                      height: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      ✓
                    </Box>
                  )}
                  Put option
                </Button>
              </Box>
            </Box>

          {/* Calculate Button */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 0.3 }}>
              <Button
                type="submit"
                variant="contained"
                sx={{
                  bgcolor: '#ffb3b3',
                  color: '#1a1a1a',
                  fontWeight: 'bold',
                  py: 0.8,
                  px: 2,
                  borderRadius: 2,
                  '&:hover': { bgcolor: '#ff9c9c' },
                }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Calculate Option Price'}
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