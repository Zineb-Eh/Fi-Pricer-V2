import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Chip,
  IconButton,
  Collapse,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  BookmarkBorder as BookmarkIcon,
  Download as DownloadIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { OptionCalculationResult } from '../services/api';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';

interface LocationState {
  S: string;
  K: string;
  T: string;
  r: string;
  sigma: string;
  optionType: 'call' | 'put';
  pricingModel: string;
  currency: string;
  result: OptionCalculationResult;
  steps?: string;
  nbSimulations?: string;
  underlyingName?: string;
  underlyingIsin?: string;
}

interface AllResult {
  BlackScholes: OptionCalculationResult & { time: number };
  Binomial: OptionCalculationResult & { time: number };
  MonteCarlo: OptionCalculationResult & { time: number };
}

const Result: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const customTheme = useCustomTheme();
  const state = location.state as LocationState;
  const [expandedSections, setExpandedSections] = useState({
    blackScholes: true,
    binomial: true,
    monteCarlo: true
  });
  
  // Check if state exists
  if (!state) {
    return (
      <Box sx={{ 
        p: 3, 
        textAlign: 'center', 
        bgcolor: customTheme.theme === 'dark' ? '#0f0f0f' : '#ffffff', 
        minHeight: '100vh', 
        color: customTheme.theme === 'dark' ? 'white' : '#1d1b20' 
      }}>
        <Typography variant="h6" sx={{ color: '#ef5350', mb: 2 }}>
          No calculation data found. Please go back and perform a calculation.
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => navigate('/single-calculator')} 
          sx={{ 
            mt: 2,
            bgcolor: '#983744',
            '&:hover': { bgcolor: '#7A2F3A' }
          }}
        >
          Back to Calculator
        </Button>
      </Box>
    );
  }

  // Check if result exists
  if (!state.result) {
    return (
      <Box sx={{ 
        p: 3, 
        textAlign: 'center', 
        bgcolor: customTheme.theme === 'dark' ? '#0f0f0f' : '#ffffff', 
        minHeight: '100vh', 
        color: customTheme.theme === 'dark' ? 'white' : '#1d1b20' 
      }}>
        <Typography variant="h6" sx={{ color: '#ef5350', mb: 2 }}>
          No calculation result found. Please go back and perform a calculation.
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => navigate('/single-calculator')} 
          sx={{ 
            mt: 2,
            bgcolor: '#983744',
            '&:hover': { bgcolor: '#7A2F3A' }
          }}
        >
          Back to Calculator
        </Button>
      </Box>
    );
  }

  const handleBack = () => {
    navigate('/single-calculator');
  };

  const formatNumber = (num: number | null | undefined): string => {
    return typeof num === 'number' && !isNaN(num) ? num.toFixed(8) : '-';
  };

  const isBinomial = state.pricingModel.toLowerCase().includes('binomial');
  const isMonteCarlo = state.pricingModel.toLowerCase().includes('monte-carlo');
  const isAll = state.pricingModel.toLowerCase() === 'all';

  // AllResult类型断言
  const allResult = isAll ? (state.result as unknown as AllResult) : undefined;

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getCurrentDate = () => {
    const now = new Date();
    return now.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const ResultCard = ({ title, color, children, isExpanded, onToggle }: {
        title: string;
        color: string;
        children: React.ReactNode;
        isExpanded: boolean;
        onToggle: () => void;
      }) => (
    <Paper 
      sx={{ 
        mb: 2, 
        overflow: 'hidden',
        bgcolor: customTheme.theme === 'dark' ? 'rgba(30, 30, 30, 0.8)' : '#ffffff',
        border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
        borderRadius: '12px',
      }}
    >
      <Box 
        sx={{ 
          p: 2,
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          bgcolor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.6)' : 'rgba(255, 255, 255, 0.5)',
        }}
      >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
              width: 8,
              height: 8,
                    bgcolor: color,
              borderRadius: '50%'
            }}
          />
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 600, 
              fontSize: '1rem',
              color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
            }}
          >
                  {title}
                </Typography>
              </Box>
        <IconButton 
          onClick={onToggle} 
          sx={{ 
            p: 0.5,
            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
          }}
        >
          {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
          </Box>
          <Collapse in={isExpanded}>
        <Box sx={{ p: 2 }}>
              {children}
            </Box>
          </Collapse>
        </Paper>
      );

  return (
    <Box sx={{ 
      width: '100%', 
      bgcolor: customTheme.theme === 'dark' ? '#0f0f0f' : '#ffffff', 
      minHeight: '100vh' 
    }}>
          {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        p: 3, 
        borderBottom: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
        bgcolor: customTheme.theme === 'dark' ? 'rgba(30, 30, 30, 0.8)' : '#ffffff',
      }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton 
            onClick={handleBack} 
            sx={{ 
              color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
              '&:hover': {
                bgcolor: customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.1)' : 'rgba(186, 21, 55, 0.05)',
              }
            }}
          >
                <ArrowBackIcon />
              </IconButton>
              <Box>
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 600,
                color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
              }}
            >
              {state.underlyingIsin || 'Calculation Result'}
                </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(29, 27, 32, 0.6)',
                mt: 0.5,
              }}
            >
              {state.underlyingName || 'Option Pricing Result'}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
            variant="outlined"
                startIcon={<BookmarkIcon />}
            sx={{
              borderColor: customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.5)' : '#983744',
              color: customTheme.theme === 'dark' ? '#ffffff' : '#983744',
              '&:hover': {
                borderColor: '#983744',
                bgcolor: customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.1)' : 'rgba(186, 21, 55, 0.05)',
              }
            }}
          >
            Save
              </Button>
              <Button
            variant="contained"
                startIcon={<DownloadIcon />}
            sx={{
              bgcolor: '#983744',
              color: 'white',
              '&:hover': {
                bgcolor: '#7A2F3A',
              }
            }}
              >
                Download
              </Button>
            </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
          {/* Left Column - Calculation Details */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Paper 
              sx={{ 
                p: 3,
                bgcolor: customTheme.theme === 'dark' ? 'rgba(30, 30, 30, 0.8)' : '#ffffff',
                border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
                borderRadius: '12px',
                height: 'fit-content',
              }}
            >
              <Typography 
                variant="h6" 
                sx={{ 
                  mb: 2,
                  fontWeight: 600,
                  color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                }}
              >
                Calculation Details
                  </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {[
                  { label: 'Date & Time', value: getCurrentDate() },
                  { label: 'Underlying Price (S)', value: `${state.currency} ${state.S}` },
                  { label: 'Strike Price (K)', value: `${state.currency} ${state.K}` },
                  { label: 'Time to Maturity (T)', value: `${state.T} years` },
                  { label: 'Risk-Free Rate (r)', value: `${(parseFloat(state.r) * 100).toFixed(2)}%` },
                  { label: 'Volatility (σ)', value: `${(parseFloat(state.sigma) * 100).toFixed(2)}%` },
                  { 
                    label: 'Type', 
                    value: (
                  <Chip 
                        label={state.optionType === 'call' ? 'Call' : 'Put'}
                    size="small"
                    sx={{
                          bgcolor: state.optionType === 'call' 
                            ? (customTheme.theme === 'dark' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.1)')
                            : (customTheme.theme === 'dark' ? 'rgba(244, 67, 54, 0.2)' : 'rgba(244, 67, 54, 0.1)'),
                          color: state.optionType === 'call' ? '#4caf50' : '#f44336',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                      height: '24px',
                        }}
                      />
                    )
                  },
                  { label: 'Pricing Model', value: state.pricingModel },
                  { label: 'Currency', value: state.currency },
                ].map((item, index) => (
                  <Box key={index}>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        mb: 0.5,
                        fontSize: '0.813rem',
                        color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(29, 27, 32, 0.6)',
                        fontWeight: 500,
                      }}
                    >
                      {item.label}
                  </Typography>
                    {typeof item.value === 'string' ? (
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          fontSize: '0.938rem',
                          color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          fontWeight: 500,
                        }}
                      >
                        {item.value}
        </Typography>
                    ) : (
                      item.value
                    )}
                    {index < 8 && (
                      <Divider sx={{ mt: 2, borderColor: customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)' }} />
                    )}
                </Box>
                ))}
              </Box>
            </Paper>
          </Box>

          {/* Right Column - Results */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {isAll ? (
              <>
                {/* Black-Scholes Result */}
                <ResultCard
                  title="Black-Scholes Result"
                  color="#9c27b0"
                  isExpanded={expandedSections.blackScholes}
                  onToggle={() => toggleSection('blackScholes')}
                >
          <TableContainer>
                    <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
              <TableBody>
                        <TableRow sx={{ 
                          bgcolor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.6)' : 'rgba(245, 245, 245, 0.5)',
                        }}>
                          <TableCell sx={{ 
                            fontWeight: 600, 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          }}>
                            Option Price (V.)
                          </TableCell>
                          <TableCell sx={{ 
                            fontFamily: 'monospace', 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                            fontWeight: 600,
                          }}>
                                {formatNumber(allResult?.BlackScholes?.price)} {allResult?.BlackScholes?.currency || state.currency}
                  </TableCell>
                </TableRow>
                        <TableRow>
                          <TableCell sx={{ 
                            fontSize: '0.813rem',
                            color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(29, 27, 32, 0.6)',
                          }}>
                            Option Greeks
                          </TableCell>
                          <TableCell>
                                <Accordion sx={{ 
                                  backgroundColor: 'transparent', 
                                  boxShadow: 'none',
                              border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.3)' : 'rgba(186, 21, 55, 0.2)'}`,
                                  borderRadius: '8px',
                                  '&:before': { display: 'none' },
                                  '&.Mui-expanded': { margin: 0 },
                                }}>
                                  <AccordionSummary 
                                    expandIcon={<ExpandMoreIcon sx={{ color: '#983744' }} />}
                                    sx={{ 
                                  minHeight: '40px',
                                      padding: '0 12px',
                                      '& .MuiAccordionSummary-content': { 
                                        margin: '8px 0',
                                        alignItems: 'center'
                                      },
                                }}
                              >
                                <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20' }}>
                                        View Greeks
                                      </Typography>
                                  </AccordionSummary>
                              <AccordionDetails sx={{ padding: '12px' }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                      {[
                                        { name: 'Delta', value: allResult?.BlackScholes?.delta, color: '#4caf50' },
                                        { name: 'Gamma', value: allResult?.BlackScholes?.gamma, color: '#ff9800' },
                                        { name: 'Theta', value: allResult?.BlackScholes?.theta, color: '#f44336' },
                                        { name: 'Vega', value: allResult?.BlackScholes?.vega, color: '#9c27b0' },
                                        { name: 'Rho', value: allResult?.BlackScholes?.rho, color: '#2196f3' }
                                      ].map((greek) => (
                                    <Box 
                                      key={greek.name} 
                                      sx={{ 
                                          display: 'flex', 
                                          justifyContent: 'space-between',
                                          alignItems: 'center',
                                        padding: '10px 12px',
                                        bgcolor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.6)' : 'rgba(245, 245, 245, 0.5)',
                                        borderRadius: '8px',
                                        border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
                                      }}
                                    >
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Box sx={{ width: 8, height: 8, bgcolor: greek.color, borderRadius: '50%' }} />
                                        <Typography sx={{ fontSize: '0.813rem', color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20', fontWeight: 500 }}>
                                              {greek.name}
                                            </Typography>
                                          </Box>
                                          <Typography sx={{ 
                                        fontSize: '0.813rem', 
                                            fontFamily: 'monospace',
                                        color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                                            fontWeight: 600,
                                          }}>
                                            {formatNumber(greek.value)}
                                          </Typography>
                                        </Box>
                                      ))}
                                    </Box>
                                  </AccordionDetails>
                                </Accordion>
                              </TableCell>
                    </TableRow>
                        <TableRow>
                          <TableCell sx={{ 
                            fontSize: '0.813rem',
                            color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(29, 27, 32, 0.6)',
                          }}>
                            Computation Time (s)
                          </TableCell>
                          <TableCell sx={{ 
                            fontFamily: 'monospace', 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          }}>
                            {allResult?.BlackScholes?.time?.toFixed(7) || '-'}
                          </TableCell>
                    </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
                </ResultCard>

                {/* Binomial Result */}
                <ResultCard
                  title="Binomial Result"
                  color="#4caf50"
                  isExpanded={expandedSections.binomial}
                  onToggle={() => toggleSection('binomial')}
                >
              <TableContainer>
                    <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
                  <TableBody>
                        <TableRow sx={{ 
                          bgcolor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.6)' : 'rgba(245, 245, 245, 0.5)',
                        }}>
                          <TableCell sx={{ 
                            fontWeight: 600, 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          }}>
                            Option Price (V.)
                          </TableCell>
                          <TableCell sx={{ 
                            fontFamily: 'monospace', 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                            fontWeight: 600,
                          }}>
                            {formatNumber(allResult?.Binomial?.price)} {allResult?.Binomial?.currency || state.currency}
                          </TableCell>
                        </TableRow>
                    <TableRow>
                          <TableCell sx={{ 
                            fontSize: '0.813rem',
                            color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(29, 27, 32, 0.6)',
                          }}>
                            Computation Time (s)
                          </TableCell>
                          <TableCell sx={{ 
                            fontFamily: 'monospace', 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          }}>
                            {allResult?.Binomial?.time?.toFixed(7) || '-'}
                          </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
                </ResultCard>

                {/* Monte Carlo Result */}
                <ResultCard
                  title="Monte Carlo Result"
                  color="#e91e63"
                  isExpanded={expandedSections.monteCarlo}
                  onToggle={() => toggleSection('monteCarlo')}
                >
              <TableContainer>
                    <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
                  <TableBody>
                        <TableRow sx={{ 
                          bgcolor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.6)' : 'rgba(245, 245, 245, 0.5)',
                        }}>
                          <TableCell sx={{ 
                            fontWeight: 600, 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          }}>
                            Option Price (V.)
                          </TableCell>
                          <TableCell sx={{ 
                            fontFamily: 'monospace', 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                            fontWeight: 600,
                          }}>
                            {formatNumber(allResult?.MonteCarlo?.price)} {allResult?.MonteCarlo?.currency || state.currency}
                          </TableCell>
                    </TableRow>
                    <TableRow>
                          <TableCell sx={{ 
                            fontSize: '0.813rem',
                            color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(29, 27, 32, 0.6)',
                          }}>
                            Computation Time (s)
                          </TableCell>
                          <TableCell sx={{ 
                            fontFamily: 'monospace', 
                            fontSize: '0.875rem',
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          }}>
                            {allResult?.MonteCarlo?.time?.toFixed(7) || '-'}
                          </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
                </ResultCard>
          </>
        ) : (
              <ResultCard
                title={`${state.pricingModel} Result`}
                color="#1976d2"
                isExpanded={true}
                onToggle={() => {}}
              >
                <TableContainer>
                  <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
                    <TableBody>
                      <TableRow sx={{ 
                        bgcolor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.6)' : 'rgba(245, 245, 245, 0.5)',
                      }}>
                        <TableCell sx={{ 
                          fontWeight: 600, 
                          fontSize: '0.875rem',
                          color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                        }}>
                          Option Price (V.)
                        </TableCell>
                        <TableCell sx={{ 
                          fontFamily: 'monospace', 
                          fontSize: '0.875rem',
                          color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                          fontWeight: 600,
                        }}>
                          {formatNumber(state.result?.price)} {state.result?.currency || state.currency}
                        </TableCell>
                      </TableRow>
                      {!isBinomial && (
                          <TableRow>
                          <TableCell sx={{ 
                            fontSize: '0.813rem',
                            color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(29, 27, 32, 0.6)',
                          }}>
                            Option Greeks
                          </TableCell>
                          <TableCell>
                            <Accordion sx={{ 
                              backgroundColor: 'transparent', 
                              boxShadow: 'none',
                              border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.3)' : 'rgba(186, 21, 55, 0.2)'}`,
                              borderRadius: '8px',
                              '&:before': { display: 'none' },
                              '&.Mui-expanded': { margin: 0 },
                            }}>
                              <AccordionSummary 
                                expandIcon={<ExpandMoreIcon sx={{ color: '#983744' }} />}
                                sx={{ 
                                  minHeight: '40px',
                                  padding: '0 12px',
                                  '& .MuiAccordionSummary-content': { 
                                    margin: '8px 0',
                                    alignItems: 'center'
                                  },
                                }}
                              >
                                <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20' }}>
                                    View Greeks
                                  </Typography>
                              </AccordionSummary>
                              <AccordionDetails sx={{ padding: '12px' }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                  {[
                                    { name: 'Delta', value: state.result?.delta, color: '#4caf50' },
                                    { name: 'Gamma', value: state.result?.gamma, color: '#ff9800' },
                                    { name: 'Theta', value: state.result?.theta, color: '#f44336' },
                                    { name: 'Vega', value: state.result?.vega, color: '#9c27b0' },
                                    { name: 'Rho', value: state.result?.rho, color: '#2196f3' }
                                  ].map((greek) => (
                                    <Box 
                                      key={greek.name} 
                                      sx={{ 
                                      display: 'flex', 
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                        padding: '10px 12px',
                                        bgcolor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.6)' : 'rgba(245, 245, 245, 0.5)',
                                        borderRadius: '8px',
                                        border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
                                      }}
                                    >
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Box sx={{ width: 8, height: 8, bgcolor: greek.color, borderRadius: '50%' }} />
                                        <Typography sx={{ fontSize: '0.813rem', color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20', fontWeight: 500 }}>
                                          {greek.name}
                                        </Typography>
                                      </Box>
                                      <Typography sx={{ 
                                        fontSize: '0.813rem', 
                                        fontFamily: 'monospace',
                                        color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                                        fontWeight: 600,
                                      }}>
                                        {formatNumber(greek.value)}
                                      </Typography>
                                    </Box>
                                  ))}
                                </Box>
                              </AccordionDetails>
                            </Accordion>
                          </TableCell>
                    </TableRow>
                      )}
                  </TableBody>
                </Table>
              </TableContainer>
              </ResultCard>
            )}
          </Box>
        </Box>
              </Box>
    </Box>
  );
};

export default Result; 
