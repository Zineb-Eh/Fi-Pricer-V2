import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import AppRoutes from './routes';
import BatchCalculator from './pages/BatchCalculator';
import { ThemeProvider as CustomThemeProvider } from './contexts/ThemeContext';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

const App: React.FC = () => {
  return (
    <CustomThemeProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            <Route path="/batch-calculator" element={<BatchCalculator />} />
            <Route path="/*" element={<AppRoutes />} />
          </Routes>
        </Router>
      </ThemeProvider>
    </CustomThemeProvider>
  );
};

export default App;
