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

  const handleBack = () => {
    navigate('/calculator');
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
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Calculation Results
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Input Parameters
          </Typography>
          <TableContainer>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell>Underlying Price</TableCell>
                  <TableCell>{state.S}</TableCell>
                  <TableCell>Strike Price</TableCell>
                  <TableCell>{state.K}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Time to Maturity</TableCell>
                  <TableCell>{state.T} years</TableCell>
                  <TableCell>Risk-free Rate</TableCell>
                  <TableCell>{(parseFloat(state.r) * 100).toFixed(2)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Volatility</TableCell>
                  <TableCell>{(parseFloat(state.sigma) * 100).toFixed(2)}%</TableCell>
                  <TableCell>Option Type</TableCell>
                  <TableCell>
                    <Chip 
                      label={state.optionType.toUpperCase()} 
                      color={state.optionType === 'call' ? 'success' : 'error'}
                    />
                  </TableCell>
                </TableRow>
                {isBinomial && (
                  <TableRow>
                    <TableCell>Binomial Steps (N)</TableCell>
                    <TableCell colSpan={3}>{state.steps}</TableCell>
                  </TableRow>
                )}
                {isMonteCarlo && (
                  <TableRow>
                    <TableCell>Monte Carlo Simulations (M)</TableCell>
                    <TableCell colSpan={3}>{state.nbSimulations}</TableCell>
                  </TableRow>
                )}
                {isAll && (
                  <>
                    <TableRow>
                      <TableCell>Binomial Steps (N)</TableCell>
                      <TableCell colSpan={3}>{state.steps}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Monte Carlo Simulations (M)</TableCell>
                      <TableCell colSpan={3}>{state.nbSimulations}</TableCell>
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
              <Typography variant="h6" gutterBottom>
                Black-Scholes Result
              </Typography>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell>Option Price (V(0,0))</TableCell>
                      <TableCell>{formatNumber(allResult?.BlackScholes.price)} {allResult?.BlackScholes.currency}</TableCell>
                    </TableRow>
                    <TableRow><TableCell>Delta</TableCell><TableCell>{formatNumber(allResult?.BlackScholes.delta)}</TableCell></TableRow>
                    <TableRow><TableCell>Gamma</TableCell><TableCell>{formatNumber(allResult?.BlackScholes.gamma)}</TableCell></TableRow>
                    <TableRow><TableCell>Theta</TableCell><TableCell>{formatNumber(allResult?.BlackScholes.theta)}</TableCell></TableRow>
                    <TableRow><TableCell>Vega</TableCell><TableCell>{formatNumber(allResult?.BlackScholes.vega)}</TableCell></TableRow>
                    <TableRow><TableCell>Rho</TableCell><TableCell>{formatNumber(allResult?.BlackScholes.rho)}</TableCell></TableRow>
                    <TableRow><TableCell>Computation Time (s)</TableCell><TableCell>{allResult?.BlackScholes.time.toFixed(6)}</TableCell></TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Binomial Result
              </Typography>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell>Option Price (V(0,0))</TableCell>
                      <TableCell>{formatNumber(allResult?.Binomial.price)} {allResult?.Binomial.currency}</TableCell>
                    </TableRow>
                    <TableRow><TableCell>Computation Time (s)</TableCell><TableCell>{allResult?.Binomial.time.toFixed(6)}</TableCell></TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Monte Carlo Result
              </Typography>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell>Option Price (V(0,0))</TableCell>
                      <TableCell>{formatNumber(allResult?.MonteCarlo.price)} {allResult?.MonteCarlo.currency}</TableCell>
                    </TableRow>
                    <TableRow><TableCell>Computation Time (s)</TableCell><TableCell>{allResult?.MonteCarlo.time.toFixed(6)}</TableCell></TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Button variant="contained" onClick={handleBack}>
              Back to Calculator
            </Button>
          </>
        ) : (
          <>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Results
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Metric</TableCell>
                      <TableCell>Value</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>Option Price (V(0,0))</TableCell>
                      <TableCell>{formatNumber(state.result.price)} {state.result.currency}</TableCell>
                    </TableRow>
                    {!isBinomial && <>
                      <TableRow><TableCell>Delta</TableCell><TableCell>{formatNumber(state.result.delta)}</TableCell></TableRow>
                      <TableRow><TableCell>Gamma</TableCell><TableCell>{formatNumber(state.result.gamma)}</TableCell></TableRow>
                      <TableRow><TableCell>Theta</TableCell><TableCell>{formatNumber(state.result.theta)}</TableCell></TableRow>
                      <TableRow><TableCell>Vega</TableCell><TableCell>{formatNumber(state.result.vega)}</TableCell></TableRow>
                      <TableRow><TableCell>Rho</TableCell><TableCell>{formatNumber(state.result.rho)}</TableCell></TableRow>
                    </>}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            {isBinomial && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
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
                <Typography variant="h6" gutterBottom>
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
            <Button variant="contained" onClick={handleBack}>
              Back to Calculator
            </Button>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default Result; 