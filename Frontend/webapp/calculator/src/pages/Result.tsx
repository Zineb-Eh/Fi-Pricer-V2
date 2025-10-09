import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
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
  
  
  // Check if state exists
  if (!state) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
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
      <Box sx={{ p: 3, textAlign: 'center' }}>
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
    return typeof num === 'number' && !isNaN(num) ? num.toFixed(6) : '-';
  };

  const isBinomial = state.pricingModel.toLowerCase().includes('binomial');
  const isMonteCarlo = state.pricingModel.toLowerCase().includes('monte-carlo');
  const isAll = state.pricingModel.toLowerCase() === 'all';


  // AllResult类型断言
  const allResult = isAll ? (state.result as unknown as AllResult) : undefined;

  return (
    <Box sx={{ p: { xs: 1, sm: 3 }, maxWidth: 800, mx: 'auto', bgcolor: '#f8fafc', minHeight: '100vh' }}>
      <Paper elevation={4} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 4, boxShadow: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, letterSpacing: 1, mb: 3 }}>
          Calculation Results
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ borderLeft: '4px solid #1976d2', pl: 1, fontWeight: 700 }}>
            Input Parameters
          </Typography>
          <TableContainer>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8', width: 160 }}>Underlying Price</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{state.S}</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8', width: 160 }}>Strike Price</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{state.K}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Time to Maturity</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{state.T} years</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Risk-free Rate</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{(parseFloat(state.r) * 100).toFixed(2)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Volatility</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{(parseFloat(state.sigma) * 100).toFixed(2)}%</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Option Type</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>
                    <Chip 
                      label={state.optionType.toUpperCase()} 
                      color={state.optionType === 'call' ? 'success' : 'error'}
                    />
                  </TableCell>
                </TableRow>
                {isBinomial && (
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Binomial Steps (N)</TableCell>
                    <TableCell colSpan={3} sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{state.steps}</TableCell>
                  </TableRow>
                )}
                {isMonteCarlo && (
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Monte Carlo Simulations (M)</TableCell>
                    <TableCell colSpan={3} sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{state.nbSimulations}</TableCell>
                  </TableRow>
                )}
                {isAll && (
                  <>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Binomial Steps (N)</TableCell>
                      <TableCell colSpan={3} sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{state.steps}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Monte Carlo Simulations (M)</TableCell>
                      <TableCell colSpan={3} sx={{ fontFamily: 'monospace', bgcolor: '#e3f2fd' }}>{state.nbSimulations}</TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* All model: show three result tables */}
        {isAll ? (
          <>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ borderLeft: '4px solid #1976d2', pl: 1, fontWeight: 700 }}>
                Black-Scholes Result
              </Typography>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8', width: 180 }}>Option Price (V(0,0))</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.BlackScholes?.price)} {allResult?.BlackScholes?.currency || state.currency}</TableCell>
                    </TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Delta</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.BlackScholes?.delta)}</TableCell></TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Gamma</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.BlackScholes?.gamma)}</TableCell></TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Theta</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.BlackScholes?.theta)}</TableCell></TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Vega</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.BlackScholes?.vega)}</TableCell></TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Rho</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.BlackScholes?.rho)}</TableCell></TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Computation Time (s)</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{allResult?.BlackScholes?.time?.toFixed(6) || '-'}</TableCell></TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ borderLeft: '4px solid #43a047', pl: 1, fontWeight: 700 }}>
                Binomial Result
              </Typography>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8', width: 180 }}>Option Price (V(0,0))</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.Binomial?.price)} {allResult?.Binomial?.currency || state.currency}</TableCell>
                    </TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Computation Time (s)</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{allResult?.Binomial?.time?.toFixed(6) || '-'}</TableCell></TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ borderLeft: '4px solid #ff9800', pl: 1, fontWeight: 700 }}>
                Monte Carlo Result
              </Typography>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8', width: 180 }}>Option Price (V(0,0))</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(allResult?.MonteCarlo?.price)} {allResult?.MonteCarlo?.currency || state.currency}</TableCell>
                    </TableRow>
                    <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Computation Time (s)</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{allResult?.MonteCarlo?.time?.toFixed(6) || '-'}</TableCell></TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Button variant="contained" onClick={handleBack} sx={{ borderRadius: 3, fontWeight: 700, background: 'linear-gradient(90deg, #1976d2 0%, #43a047 100%)', letterSpacing: 1, px: 4, py: 1.2, '&:hover': { background: 'linear-gradient(90deg, #1565c0 0%, #388e3c 100%)' } }}>
              Back to Calculator
            </Button>
          </>
        ) : (
          <>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ borderLeft: '4px solid #1976d2', pl: 1, fontWeight: 700 }}>
                Results
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: '#607d8b', bgcolor: '#f0f4f8', width: 160 }}>Metric</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#607d8b', bgcolor: '#f0f4f8' }}>Value</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Option Price (V(0,0))</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(state.result?.price)} {state.result?.currency || state.currency}</TableCell>
                    </TableRow>
                    {!isBinomial && <>
                      <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Delta</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(state.result?.delta)}</TableCell></TableRow>
                      <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Gamma</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(state.result?.gamma)}</TableCell></TableRow>
                      <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Theta</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(state.result?.theta)}</TableCell></TableRow>
                      <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Vega</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(state.result?.vega)}</TableCell></TableRow>
                      <TableRow><TableCell sx={{ fontWeight: 600, color: '#607d8b', bgcolor: '#f0f4f8' }}>Rho</TableCell><TableCell sx={{ fontFamily: 'monospace', color: '#263238', bgcolor: '#e3f2fd' }}>{formatNumber(state.result?.rho)}</TableCell></TableRow>
                    </>}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            {isBinomial && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ borderLeft: '4px solid #43a047', pl: 1, fontWeight: 700 }}>
                  Binomial Model Explanation
                </Typography>
                <Typography variant="body1" gutterBottom>
                  1. Build a binomial tree: Use N={state.steps} steps to simulate all possible paths of the underlying asset price.<br/>
                  2. Leaf node payoff: At each leaf node, calculate the option payoff at maturity (Call: max(S-K, 0), Put: max(K-S, 0)).<br/>
                  3. Backward induction: Recursively discount payoffs from the leaf nodes back to the root to obtain the present value of the option (V(0,0)).<br/>
                  4. This calculation is for a {state.optionType === 'call' ? 'Call' : 'Put'} option.
                </Typography>
              </Box>
            )}
            {isMonteCarlo && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ borderLeft: '4px solid #ff9800', pl: 1, fontWeight: 700 }}>
                  Monte Carlo Model Explanation
                </Typography>
                <Typography variant="body1" gutterBottom>
                  1. The user specifies the number of simulations M.<br/>
                  2. The model generates M simulated price paths at maturity using the Black-Scholes process.<br/>
                  3. For each path, the payoff is calculated (Call: max(S-K, 0), Put: max(K-S, 0)).<br/>
                  4. The average payoff is discounted to present value to estimate the theoretical option price.<br/>
                  5. The user can choose to price a call or a put, and the correct payoff formula is used accordingly.
                </Typography>
              </Box>
            )}
            <Button variant="contained" onClick={handleBack} sx={{ borderRadius: 3, fontWeight: 700, background: 'linear-gradient(90deg, #1976d2 0%, #43a047 100%)', letterSpacing: 1, px: 4, py: 1.2, '&:hover': { background: 'linear-gradient(90deg, #1565c0 0%, #388e3c 100%)' } }}>
              Back to Calculator
            </Button>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default Result; 