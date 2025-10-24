import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { createTheme, ThemeProvider } from '@mui/material';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Thème sombre
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#d32f2f',
      light: '#ff6659',
      dark: '#9a0007',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#ffffff',
    },
    background: {
      default: '#0f0f0f',
      paper: '#1a1a1a',
    },
    text: {
      primary: '#ffffff',
      secondary: '#cccccc',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '8px',
        },
        contained: {
          backgroundColor: '#d32f2f',
          color: '#ffffff',
          '&:hover': {
            backgroundColor: '#c62828',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
        },
      },
    },
  },
});

// Thème clair
const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#ba1537', // Rouge principal du CSS
      light: '#f8485e',
      dark: '#680018',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#4a8cca', // Bleu lagune pour "Welcome"
      light: '#80afda',
      dark: '#175997',
      contrastText: '#ffffff',
    },
    background: {
      default: '#fef7ff', // Surface principale du CSS
      paper: '#fef7ff', // Surface principale pour la sidebar
    },
    text: {
      primary: '#1d1b20', // On-surface du CSS
      secondary: '#2a323a', // On-surface variant
    },
    divider: '#79747e', // Outline du CSS
    action: {
      hover: 'rgba(29, 27, 32, 0.04)',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '8px',
        },
        contained: {
          backgroundColor: '#fca2ae', // Secondary du CSS pour boutons "Tester"
          color: '#1d1b20', // Texte sombre
          '&:hover': {
            backgroundColor: '#f8b1ba',
          },
        },
        outlined: {
          borderColor: '#ba1537',
          color: '#ba1537',
          '&:hover': {
            borderColor: '#680018',
            backgroundColor: 'rgba(186, 21, 55, 0.04)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#fef7ff', // Surface principale
          color: '#1d1b20', // Texte sombre
          border: '1px solid #79747e', // Outline
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#fef7ff', // Surface principale
          color: '#1d1b20', // Texte sombre
          border: '1px solid #79747e', // Outline
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
        },
      },
    },
  },
});

interface ThemeProviderProps {
  children: ReactNode;
}

export const CustomThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('fi-pricer-theme');
    return (savedTheme as Theme) || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('fi-pricer-theme', theme);
    // Appliquer les classes CSS pour le thème
    const root = document.documentElement;
    root.classList.remove('dark-theme', 'light-theme');
    root.classList.add(`${theme}-theme`);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleSetTheme = (newTheme: Theme) => {
    setTheme(newTheme);
  };

  const currentTheme = theme === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: handleSetTheme }}>
      <ThemeProvider theme={currentTheme}>
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};