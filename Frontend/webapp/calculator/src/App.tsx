import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import AppRoutes from './routes';
import BatchCalculator from './pages/BatchCalculator';
import { CustomThemeProvider } from './contexts/ThemeContext';
import './styles/material3-tokens.css';
import './styles/dark-theme.css';
import './styles/light-theme.css';
import './styles/force-light-mode.css';

const App: React.FC = () => {
  return (
    <CustomThemeProvider>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/batch-calculator" element={<BatchCalculator />} />
          <Route path="/*" element={<AppRoutes />} />
        </Routes>
      </Router>
    </CustomThemeProvider>
  );
};

export default App;
