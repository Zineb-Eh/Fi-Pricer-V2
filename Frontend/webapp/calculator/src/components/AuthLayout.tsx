import React from 'react';
import { Box, Paper, Typography, IconButton, Tooltip } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';
import { useTheme } from '../contexts/ThemeContext';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  form: React.ReactNode;
  footer?: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, form, footer }) => {
  const { theme, toggleTheme } = useTheme();

  const getThemeColors = () => {
    if (theme === 'light') {
      return {
        panelBg: '#FFFFFF',
        textColor: '#1A1A1A',
        subtitleColor: 'rgba(26, 26, 26, 0.7)',
        borderColor: 'rgba(0, 0, 0, 0.12)',
      };
    }
    return {
      panelBg: '#161a1d',
      textColor: 'rgba(255,255,255,0.9)',
      subtitleColor: 'rgba(255,255,255,0.7)',
      borderColor: 'rgba(255,255,255,0.08)',
    };
  };

  const colors = getThemeColors();

  return (
    <Box
      sx={{
        height: '100vh', // ✅ fixe la hauteur de l'écran
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'space-between',
        background: 'linear-gradient(rgba(10,10,10,0.6), rgba(10,10,10,0.6)), url(/devoteam.jpg) center/cover no-repeat',
        px: { xs: 2, md: 6 },
        py: { xs: 2, md: 4 },
      }}
    >
      {/* Partie gauche avec logo + texte */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#fff',
          pr: { xs: 0, md: 6 },
        }}
      >
        {/* Logo / texte en haut */}
        <Typography variant="h6" sx={{ fontWeight: 700, mt: 2 }}>
          <span style={{ color: '#ff4d4d' }}>Fi-Pricer</span> by Devoteam
        </Typography>

        {/* Texte en bas */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Calculate, project, and invest.
          </Typography>
          <Typography variant="body1">
            The tool that is destined to become the best Pricer on the market!
          </Typography>
        </Box>
      </Box>

      {/* Partie droite = la box login/register */}
      <Box
        sx={{
          flexShrink: 0,
          width: '100%',
          maxWidth: 520,              // largeur fixe
          height: 'calc(100vh - 60px)', // ✅ hauteur = écran moins 5px en haut et en bas
          mr: '5px',                  // ✅ marge droite
          my: '5px',                  // ✅ marge haut et bas
          ml: 'auto',
          display: 'flex',
        }}
      >
        <Paper
          elevation={6}
          sx={{
            width: '100%',
            height: '100%', // ✅ occupe toute la hauteur définie ci-dessus
            bgcolor: colors.panelBg,
            color: colors.textColor,
            borderRadius: 4,
            p: { xs: 3, md: 5 },
            border: `1px solid ${colors.borderColor}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center', // centre le contenu verticalement
            position: 'relative',
          }}
        >
          {/* Toggle Theme Button */}
          <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
            <Tooltip title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              <IconButton onClick={toggleTheme} sx={{ color: colors.textColor }}>
                {theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
              </IconButton>
            </Tooltip>
          </Box>
          
          {/* Titre et sous-titre */}
          <Typography sx={{ fontWeight: 800, mb: 1, fontSize: { xs: 28, md: 36 } }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: colors.subtitleColor, mb: 1 }}>
              {subtitle}
            </Typography>
          )}

          {/* Formulaire */}
          {form}

          {/* Footer */}
          {footer && <Box sx={{ mt: 3 }}>{footer}</Box>}
        </Paper>
      </Box>
    </Box>
  );
};

export default AuthLayout;
