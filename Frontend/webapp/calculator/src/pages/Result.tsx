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
  AccordionDetails
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  BookmarkBorder as BookmarkIcon,
  Download as DownloadIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { OptionCalculationResult } from '../services/api';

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
}

interface AllResult {
  BlackScholes: OptionCalculationResult & { time: number };
  Binomial: OptionCalculationResult & { time: number };
  MonteCarlo: OptionCalculationResult & { time: number };
}

const Result: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;
  const [expandedSections, setExpandedSections] = useState({
    blackScholes: true,
    binomial: true,
    monteCarlo: true
  });
  
  // Check if state exists
  if (!state) {
    return (
      <Box sx={{ p: 3, textAlign: 'center', bgcolor: '#0f0f0f', minHeight: '100vh', color: 'white' }}>
        <Typography variant="h6" color="error">
          No calculation data found. Please go back and perform a calculation.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/single-calculator')} sx={{ mt: 2 }}>
          Back to Calculator
        </Button>
      </Box>
    );
  }

  // Check if result exists
  if (!state.result) {
    return (
      <Box sx={{ p: 3, textAlign: 'center', bgcolor: '#0f0f0f', minHeight: '100vh', color: 'white' }}>
        <Typography variant="h6" color="error">
          No calculation result found. Please go back and perform a calculation.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/single-calculator')} sx={{ mt: 2 }}>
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

      const ResultCard = ({ title, icon, color, children, isExpanded, onToggle }: {
        title: string;
        icon: React.ReactNode;
        color: string;
        children: React.ReactNode;
        isExpanded: boolean;
        onToggle: () => void;
      }) => (
        <Paper className="result-card" sx={{ mb: 2, overflow: 'hidden' }}>
          <Box className="result-card-header">
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    bgcolor: color,
                    borderRadius: 0.5
                  }}
                />
                <Typography variant="h6" className="text-primary" sx={{ fontWeight: 500, fontSize: '1rem' }}>
                  {title}
                </Typography>
              </Box>
              <IconButton onClick={onToggle} className="text-primary" sx={{ p: 0.5 }}>
                {isExpanded ? <ExpandLessIcon sx={{ fontSize: '1.2rem' }} /> : <ExpandMoreIcon sx={{ fontSize: '1.2rem' }} />}
              </IconButton>
            </Box>
          </Box>
          <Collapse in={isExpanded}>
            <Box className="result-card-content">
              {children}
            </Box>
          </Collapse>
        </Paper>
      );

  return (
        <Box className="page-container">
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton onClick={handleBack} className="text-primary">
                <ArrowBackIcon />
              </IconButton>
              <Box>
                <Typography variant="h4" className="text-primary" sx={{ fontWeight: 600 }}>
                  FR0000120321
                </Typography>
                <Typography variant="subtitle1" className="text-secondary">
                  L'Oréal S.A.
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                className="button-outlined"
                startIcon={<BookmarkIcon />}
              >
                Saved
              </Button>
              <Button
                className="button-primary"
                startIcon={<DownloadIcon />}
              >
                Download
              </Button>
            </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
          {/* Left Column - Calculation Details */}
          <Box sx={{ flex: 1 }}>
            <Paper className="calculation-details" sx={{ height: 'fit-content' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Date & heure section */}
                <Box>
                  <Typography className="detail-label">
                    Date & heure
                  </Typography>
                  <Typography className="detail-value">
                    11/09/2025 11:00
                  </Typography>
                </Box>

                {/* Calculation ID section */}
                <Box>
                  <Typography className="detail-label">
                    Calculation ID
                  </Typography>
                  <Typography className="detail-value">
                    1903698649
                  </Typography>
                </Box>

                {/* Underlying Price section */}
                <Box>
                  <Typography className="detail-label">
                    Underlying Price (S)
                  </Typography>
                  <Typography className="detail-value">
                    {state.S}
                  </Typography>
                </Box>

                {/* Stock Price section */}
                <Box>
                  <Typography className="detail-label">
                    Stock Price (K)
                  </Typography>
                  <Typography className="detail-value">
                    {state.K}
                  </Typography>
                </Box>

                {/* Time to Maturity section */}
                <Box>
                  <Typography className="detail-label">
                    Time to Maturity (T) in years
                  </Typography>
                  <Typography className="detail-value">
                    {state.T} years
                  </Typography>
                </Box>

                {/* Risk-Free Rate section */}
                <Box>
                  <Typography className="detail-label">
                    Risk-Free Rate (r)
                  </Typography>
                  <Typography className="detail-value">
                    {(parseFloat(state.r) * 100).toFixed(2)}%
                  </Typography>
                </Box>

                {/* Volatility section */}
                <Box>
                  <Typography className="detail-label">
                    Volatility (σ)
                  </Typography>
                  <Typography className="detail-value">
                    {(parseFloat(state.sigma) * 100).toFixed(2)}%
                  </Typography>
                </Box>

                {/* Type section */}
                <Box>
                  <Typography className="detail-label">
                    Type
                  </Typography>
                  <Chip 
                    label={state.optionType === 'call' ? 'Call option' : 'Put option'}
                    size="small"
                    className={`chip ${state.optionType}`}
                    sx={{
                      fontSize: '0.8rem',
                      height: '24px',
                      borderRadius: '12px'
                    }}
                  />
                </Box>

                {/* Pricing model section */}
                <Box>
                  <Typography className="detail-label">
                    Pricing model
                  </Typography>
                  <Typography className="detail-value">
                    {state.pricingModel}
        </Typography>
                </Box>

                {/* Currency section */}
                <Box>
                  <Typography className="detail-label">
                    Currency
                  </Typography>
                  <Typography className="detail-value">
                    {state.currency}
          </Typography>
                </Box>
              </Box>
            </Paper>
          </Box>

          {/* Right Column - Results */}
          <Box sx={{ flex: 1 }}>
            {isAll ? (
              <>
                {/* Black-Scholes Result */}
                <ResultCard
                  title="Black-Scholes Result"
                  icon={<Box sx={{ width: 12, height: 12, bgcolor: '#9c27b0', borderRadius: 0.5 }} />}
                  color="#9c27b0"
                  isExpanded={expandedSections.blackScholes}
                  onToggle={() => toggleSection('blackScholes')}
                >
          <TableContainer>
                    <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
              <TableBody>
                            <TableRow className="table-row" sx={{ bgcolor: 'var(--md-sys-color-surface-variant)' }}>
                              <TableCell className="text-primary" sx={{ fontWeight: 500, fontSize: '0.9rem' }}>Option Price (V.)</TableCell>
                              <TableCell className="text-primary" sx={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                {formatNumber(allResult?.BlackScholes?.price)} {allResult?.BlackScholes?.currency || state.currency}
                  </TableCell>
                </TableRow>
                            <TableRow className="table-row">
                              <TableCell className="text-secondary" sx={{ fontSize: '0.9rem' }}>Option Greeks</TableCell>
                              <TableCell className="text-primary" sx={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                <Accordion sx={{ 
                                  backgroundColor: 'transparent', 
                                  boxShadow: 'none',
                                  border: '1px solid #e0e0e0',
                                  borderRadius: '8px',
                                  '&:before': { display: 'none' },
                                  '&.Mui-expanded': { margin: 0 },
                                  '&:hover': {
                                    borderColor: '#983744',
                                    backgroundColor: '#f5f5f5'
                                  }
                                }}>
                                  <AccordionSummary 
                                    expandIcon={<ExpandMoreIcon sx={{ color: '#983744' }} />}
                                    sx={{ 
                                      minHeight: '36px',
                                      padding: '0 12px',
                                      backgroundColor: '#fafafa',
                                      borderRadius: '8px',
                                      '& .MuiAccordionSummary-content': { 
                                        margin: '8px 0',
                                        alignItems: 'center'
                                      },
                                      '&:hover': {
                                        backgroundColor: '#f0f0f0'
                                      }
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Box sx={{ 
                                        width: 8, 
                                        height: 8, 
                                        bgcolor: '#983744', 
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}>
                                        <Typography sx={{ fontSize: '0.6rem', color: 'white', fontWeight: 'bold' }}>G</Typography>
                                      </Box>
                                      <Typography sx={{ fontSize: '0.9rem', color: 'white', fontWeight: 500 }}>
                                        View Greeks
                                      </Typography>
                                    </Box>
                                  </AccordionSummary>
                                  <AccordionDetails sx={{ 
                                    padding: '12px',
                                    backgroundColor: '#ffffff',
                                    borderRadius: '0 0 8px 8px',
                                    borderTop: '1px solid #e0e0e0'
                                  }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                      {[
                                        { name: 'Delta', value: allResult?.BlackScholes?.delta, color: '#4caf50' },
                                        { name: 'Gamma', value: allResult?.BlackScholes?.gamma, color: '#ff9800' },
                                        { name: 'Theta', value: allResult?.BlackScholes?.theta, color: '#f44336' },
                                        { name: 'Vega', value: allResult?.BlackScholes?.vega, color: '#9c27b0' },
                                        { name: 'Rho', value: allResult?.BlackScholes?.rho, color: '#2196f3' }
                                      ].map((greek) => (
                                        <Box key={greek.name} sx={{ 
                                          display: 'flex', 
                                          justifyContent: 'space-between',
                                          alignItems: 'center',
                                          padding: '8px 12px',
                                          backgroundColor: '#f8f9fa',
                                          borderRadius: '6px',
                                          border: '1px solid #e9ecef',
                                          '&:hover': {
                                            backgroundColor: '#e9ecef',
                                            transform: 'translateY(-1px)',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                          },
                                          transition: 'all 0.2s ease-in-out'
                                        }}>
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Box sx={{ 
                                              width: 6, 
                                              height: 6, 
                                              bgcolor: greek.color, 
                                              borderRadius: '50%' 
                                            }} />
                                            <Typography sx={{ 
                                              fontSize: '0.85rem', 
                                              color: '#495057',
                                              fontWeight: 500
                                            }}>
                                              {greek.name}
                                            </Typography>
                                          </Box>
                                          <Typography sx={{ 
                                            fontSize: '0.85rem', 
                                            fontFamily: 'monospace',
                                            color: '#212529',
                                            fontWeight: 600,
                                            backgroundColor: '#ffffff',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            border: '1px solid #dee2e6'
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
                            <TableRow className="table-row">
                              <TableCell className="text-secondary" sx={{ fontSize: '0.9rem' }}>Computation time (s)</TableCell>
                              <TableCell className="text-primary" sx={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{allResult?.BlackScholes?.time?.toFixed(7) || '-'}</TableCell>
                    </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
                </ResultCard>

                {/* Binomial Result */}
                <ResultCard
                  title="Binomial Result"
                  icon={<Box sx={{ width: 12, height: 12, bgcolor: '#4caf50', borderRadius: 0.5 }} />}
                  color="#4caf50"
                  isExpanded={expandedSections.binomial}
                  onToggle={() => toggleSection('binomial')}
                >
              <TableContainer>
                    <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
                  <TableBody>
                        <TableRow sx={{ bgcolor: '#2a2a2a' }}>
                          <TableCell sx={{ color: 'white', fontWeight: 500, fontSize: '0.9rem' }}>Option Price (V.)</TableCell>
                          <TableCell sx={{ color: 'white', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                            {formatNumber(allResult?.Binomial?.price)} {allResult?.Binomial?.currency || state.currency}
                          </TableCell>
                        </TableRow>
                    <TableRow>
                          <TableCell sx={{ color: '#999', fontSize: '0.9rem' }}>Computation time (s)</TableCell>
                          <TableCell sx={{ color: 'white', fontFamily: 'monospace', fontSize: '0.9rem' }}>{allResult?.Binomial?.time?.toFixed(7) || '-'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
                </ResultCard>

                {/* Monte Carlo Result */}
                <ResultCard
                  title="Monte Carlo Result"
                  icon={<Box sx={{ width: 12, height: 12, bgcolor: '#e91e63', borderRadius: 0.5 }} />}
                  color="#e91e63"
                  isExpanded={expandedSections.monteCarlo}
                  onToggle={() => toggleSection('monteCarlo')}
                >
              <TableContainer>
                    <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
                  <TableBody>
                        <TableRow sx={{ bgcolor: '#2a2a2a' }}>
                          <TableCell sx={{ color: 'white', fontWeight: 500, fontSize: '0.9rem' }}>Option Price (V.)</TableCell>
                          <TableCell sx={{ color: 'white', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                            {formatNumber(allResult?.MonteCarlo?.price)} {allResult?.MonteCarlo?.currency || state.currency}
                          </TableCell>
                    </TableRow>
                    <TableRow>
                          <TableCell sx={{ color: '#999', fontSize: '0.9rem' }}>Computation time (s)</TableCell>
                          <TableCell sx={{ color: 'white', fontFamily: 'monospace', fontSize: '0.9rem' }}>{allResult?.MonteCarlo?.time?.toFixed(7) || '-'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
                </ResultCard>
          </>
        ) : (
              <ResultCard
                title={`${state.pricingModel} Result`}
                icon={<Box sx={{ width: 12, height: 12, bgcolor: '#1976d2', borderRadius: 0.5 }} />}
                color="#1976d2"
                isExpanded={true}
                onToggle={() => {}}
              >
                <TableContainer>
                  <Table size="small" sx={{ '& .MuiTableCell-root': { border: 'none', py: 1.5 } }}>
                    <TableBody>
                      <TableRow sx={{ bgcolor: '#2a2a2a' }}>
                        <TableCell sx={{ color: 'white', fontWeight: 500, fontSize: '0.9rem' }}>Option Price (V.)</TableCell>
                        <TableCell sx={{ color: 'white', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                          {formatNumber(state.result?.price)} {state.result?.currency || state.currency}
                        </TableCell>
                      </TableRow>
                      {!isBinomial && (
                          <TableRow>
                          <TableCell sx={{ color: '#999', fontSize: '0.9rem' }}>Option Greeks</TableCell>
                          <TableCell sx={{ color: 'white', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                            <Accordion sx={{ 
                              backgroundColor: 'transparent', 
                              boxShadow: 'none',
                              border: '1px solid #4a4a4a',
                              borderRadius: '8px',
                              '&:before': { display: 'none' },
                              '&.Mui-expanded': { margin: 0 },
                              '&:hover': {
                                borderColor: '#983744',
                                backgroundColor: '#2a2a2a'
                              }
                            }}>
                              <AccordionSummary 
                                expandIcon={<ExpandMoreIcon sx={{ color: '#983744' }} />}
                                sx={{ 
                                  minHeight: '36px',
                                  padding: '0 12px',
                                  backgroundColor: '#333333',
                                  borderRadius: '8px',
                                  '& .MuiAccordionSummary-content': { 
                                    margin: '8px 0',
                                    alignItems: 'center'
                                  },
                                  '&:hover': {
                                    backgroundColor: '#3a3a3a'
                                  }
                                }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Box sx={{ 
                                    width: 8, 
                                    height: 8, 
                                    bgcolor: '#983744', 
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    <Typography sx={{ fontSize: '0.6rem', color: 'white', fontWeight: 'bold' }}>G</Typography>
                                  </Box>
                                  <Typography sx={{ fontSize: '0.9rem', color: 'white', fontWeight: 500 }}>
                                    View Greeks
                                  </Typography>
                                </Box>
                              </AccordionSummary>
                              <AccordionDetails sx={{ 
                                padding: '12px',
                                backgroundColor: '#2a2a2a',
                                borderRadius: '0 0 8px 8px',
                                borderTop: '1px solid #4a4a4a'
                              }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                  {[
                                    { name: 'Delta', value: state.result?.delta, color: '#4caf50' },
                                    { name: 'Gamma', value: state.result?.gamma, color: '#ff9800' },
                                    { name: 'Theta', value: state.result?.theta, color: '#f44336' },
                                    { name: 'Vega', value: state.result?.vega, color: '#9c27b0' },
                                    { name: 'Rho', value: state.result?.rho, color: '#2196f3' }
                                  ].map((greek) => (
                                    <Box key={greek.name} sx={{ 
                                      display: 'flex', 
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      padding: '8px 12px',
                                      backgroundColor: '#333333',
                                      borderRadius: '6px',
                                      border: '1px solid #4a4a4a',
                                      '&:hover': {
                                        backgroundColor: '#3a3a3a',
                                        transform: 'translateY(-1px)',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                                      },
                                      transition: 'all 0.2s ease-in-out'
                                    }}>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Box sx={{ 
                                          width: 6, 
                                          height: 6, 
                                          bgcolor: greek.color, 
                                          borderRadius: '50%' 
                                        }} />
                                        <Typography sx={{ 
                                          fontSize: '0.85rem', 
                                          color: '#e0e0e0',
                                          fontWeight: 500
                                        }}>
                                          {greek.name}
                                        </Typography>
                                      </Box>
                                      <Typography sx={{ 
                                        fontSize: '0.85rem', 
                                        fontFamily: 'monospace',
                                        color: 'white',
                                        fontWeight: 600,
                                        backgroundColor: '#1a1a1a',
                                        padding: '2px 8px',
                                        borderRadius: '4px',
                                        border: '1px solid #555555'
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