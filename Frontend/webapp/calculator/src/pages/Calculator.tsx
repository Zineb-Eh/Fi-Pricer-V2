import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  useTheme,
} from '@mui/material';
import {
  School as SchoolIcon,
  TrendingUp as TrendingUpIcon,
  OpenInNew as OpenInNewIcon,
  ShowChart as ShowChartIcon,
} from '@mui/icons-material';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { getAllSimulationHistory, SimulationHistory } from '../services/api';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

// Enregistrer les composants Chart.js nécessaires
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const Calculator: React.FC = () => {
  const theme = useTheme();
  const customTheme = useCustomTheme();
  const navigate = useNavigate();
  const [historyData, setHistoryData] = useState<SimulationHistory[]>([]);
  const [allHistoryData, setAllHistoryData] = useState<SimulationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistoryData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllSimulationHistory();
      // Stocker toutes les données pour le classement
      setAllHistoryData(data);
      // Sort by date descending and take first 10 pour l'affichage du tableau
      const sortedData = data
        .sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA; // Most recent first
        })
        .slice(0, 10);
      setHistoryData(sortedData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch history data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Calculer le top 3 des ISIN/sous-jacent les plus calculés sur TOUT l'historique
  const getTop3ISINs = () => {
    const isinCount: Record<string, { count: number; name: string }> = {};
    
    allHistoryData.forEach((row) => {
      const isin = row.input_params?.underlying_isin;
      const name = row.input_params?.underlying_name || row.label || 'Unknown';
      
      if (isin) {
        if (!isinCount[isin]) {
          isinCount[isin] = { count: 0, name };
        }
        isinCount[isin].count += 1;
      }
    });

    return Object.entries(isinCount)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 3)
      .map(([isin, data]) => ({ isin, name: data.name, count: data.count }));
  };

  const top3ISINs = getTop3ISINs();

  // Calculer les statistiques des modèles utilisés pour graphique
  const getModelStats = () => {
    const modelCount: Record<string, number> = {};
    allHistoryData.forEach((row) => {
      const model = row.model_type || 'Unknown';
      modelCount[model] = (modelCount[model] || 0) + 1;
    });
    const total = allHistoryData.length || 1;
    return Object.entries(modelCount)
      .sort(([, a], [, b]) => b - a)
      .map(([model, count]) => ({
        model,
        count,
        percentage: Math.round((count / total) * 100),
      }));
  };

  // Calculer les statistiques des types d'options pour graphique
  const getOptionStats = () => {
    const optionTypeCount: Record<string, number> = {};
    const currencyCount: Record<string, number> = {};
    
    allHistoryData.forEach((row) => {
      const optionType = row.input_params?.option_type?.toUpperCase() || '';
      const currency = row.input_params?.currency || 'N/A';
      
      // Filtrer seulement CALL et PUT
      if (optionType === 'CALL' || optionType === 'PUT') {
        optionTypeCount[optionType] = (optionTypeCount[optionType] || 0) + 1;
      }
      
      currencyCount[currency] = (currencyCount[currency] || 0) + 1;
    });

    return {
      optionTypes: Object.entries(optionTypeCount)
        .sort(([, a], [, b]) => b - a)
        .map(([type, count]) => ({ type, count })),
      currencies: Object.entries(currencyCount)
        .sort(([, a], [, b]) => b - a)
        .map(([currency, count]) => ({ currency, count })),
    };
  };

  const modelStats = getModelStats();
  const optionStats = getOptionStats();

  // Liste des formations Udemy
  const udemyCourses = [
    {
      title: 'Financial Markets: What Beginners Need to Know',
      url: 'https://devoteamlearning.udemy.com/course/financial-markets-what-beginners-need-to-know/',
      category: 'Basics',
    },
    {
      title: 'Capital Markets',
      url: 'https://devoteamlearning.udemy.com/course/capitalmarkets/',
      category: 'Markets',
    },
    {
      title: 'The Complete Investment Banking Course 2016',
      url: 'https://devoteamlearning.udemy.com/course/the-complete-investment-banking-course-2016/',
      category: 'Banking',
    },
    {
      title: 'The Securities Trade Lifecycle',
      url: 'https://devoteamlearning.udemy.com/course/the-securities-trade-lifecycle/',
      category: 'Trading',
    },
    {
      title: 'Introduction to Corporate Finance',
      url: 'https://devoteamlearning.udemy.com/course/introduction-to-corporate-finance/#instructor-1',
      category: 'Finance',
    },
    {
      title: 'Capital Market Immersion',
      url: 'https://devoteamlearning.udemy.com/course/capital-market-immersion/',
      category: 'Advanced',
    },
    {
      title: 'Fixed Income Securities',
      url: 'https://devoteamlearning.udemy.com/course/fixed-income-securities/',
      category: 'Fixed Income',
    },
    {
      title: 'Interest Rate Swaps',
      url: 'http://devoteamlearning.udemy.com/course/interest-rate-swaps/',
      category: 'Derivatives',
    },
  ];

  return (
    <Box sx={{ width: '100%', ml: 0, p: 0.5 }}>
      {/* Hero Section */}
      <Box 
        sx={{ 
          mb: { xs: 4, md: 6 },
          position: 'relative',
        }}
      >
        {/* Bannière attractive avec fond stylisé */}
        <Box 
          sx={{ 
            position: 'relative',
            p: { xs: 3, md: 4 },
            borderRadius: '16px',
            background: customTheme.theme === 'dark'
              ? 'linear-gradient(135deg, rgba(26, 26, 26, 0.8) 0%, rgba(30, 30, 30, 0.6) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(250, 250, 250, 0.9) 100%)',
            border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
            boxShadow: customTheme.theme === 'dark'
              ? '0 4px 20px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(186, 21, 55, 0.1)'
              : '0 4px 20px rgba(186, 21, 55, 0.08), 0 0 0 1px rgba(186, 21, 55, 0.05)',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: 'linear-gradient(90deg, var(--md-sys-color-primary) 0%, rgba(186, 21, 55, 0.5) 50%, var(--md-sys-color-primary) 100%)',
            },
          }}
        >
          {/* Badge Bienvenue */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              mb: 2,
              px: 2,
              py: 0.5,
              borderRadius: '20px',
              background: customTheme.theme === 'dark'
                ? 'rgba(186, 21, 55, 0.2)'
                : 'rgba(186, 21, 55, 0.1)',
              border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.4)' : 'rgba(186, 21, 55, 0.25)'}`,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--md-sys-color-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              Bienvenue
            </Typography>
          </Box>

          {/* Titre épuré */}
          <Typography 
            variant="h2" 
            sx={{ 
              mb: 1,
              fontWeight: 700,
              fontSize: { xs: '2rem', md: '2.5rem' },
              color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            Fi-Pricer
        </Typography>

          {/* Sous-titre */}
          <Typography 
            variant="h5" 
            sx={{ 
              mb: 1.5,
              fontWeight: 600,
              fontSize: { xs: '1.25rem', md: '1.5rem' },
              color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : '#1d1b20',
              lineHeight: 1.4,
              letterSpacing: '-0.01em',
            }}
          >
            Maîtrisez la Finance de Marché
        </Typography>
  
          {/* Description */}
          <Typography 
            variant="body1" 
            sx={{ 
              mb: 0,
              maxWidth: 650,
              fontSize: { xs: '0.938rem', md: '1.063rem' },
              lineHeight: 1.6,
              color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.75)' : 'rgba(29, 27, 32, 0.7)',
              fontWeight: 400,
            }}
          >
            Renforcez vos connaissances en finance de marché grâce à nos ressources d'apprentissage sélectionnées.
              </Typography>
        </Box>
      </Box>

      {/* Section Navigation Cards */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          gap: 2,
          maxWidth: 550,
          width: '100%',
        }}>
          {/* Card Ressources d'Apprentissage */}
          <Card
            elevation={0}
            sx={{
              aspectRatio: '1',
              background: customTheme.theme === 'dark'
                ? 'rgba(26, 26, 26, 0.6)'
                : '#ffffff',
              border: `2px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.3)' : 'rgba(186, 21, 55, 0.2)'}`,
              borderRadius: '16px',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              '&:hover': {
                transform: 'translateY(-4px)',
                border: `2px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.5)' : 'rgba(186, 21, 55, 0.4)'}`,
                boxShadow: customTheme.theme === 'dark'
                  ? '0 8px 24px rgba(186, 21, 55, 0.2)'
                  : '0 8px 24px rgba(186, 21, 55, 0.15)',
              },
            }}
            onClick={() => {
              const element = document.getElementById('learning-section');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <SchoolIcon sx={{ color: 'var(--md-sys-color-primary)', fontSize: '2.5rem', mb: 1.5 }} />
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600,
                  fontSize: '1rem',
                  color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                  mb: 0.75,
                }}
              >
                Ressources d'Apprentissage
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontSize: '0.813rem',
                  color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(29, 27, 32, 0.65)',
                }}
              >
                Découvrez nos formations Udemy
              </Typography>
            </CardContent>
          </Card>

          {/* Card Indicateurs */}
          <Card
            elevation={0}
            sx={{
              aspectRatio: '1',
              background: customTheme.theme === 'dark'
                ? 'rgba(26, 26, 26, 0.6)'
                : '#ffffff',
              border: `2px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.3)' : 'rgba(186, 21, 55, 0.2)'}`,
              borderRadius: '16px',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              '&:hover': {
                transform: 'translateY(-4px)',
                border: `2px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.5)' : 'rgba(186, 21, 55, 0.4)'}`,
                boxShadow: customTheme.theme === 'dark'
                  ? '0 8px 24px rgba(186, 21, 55, 0.2)'
                  : '0 8px 24px rgba(186, 21, 55, 0.15)',
              },
            }}
            onClick={() => {
              const element = document.getElementById('indicators-section');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <ShowChartIcon sx={{ color: 'var(--md-sys-color-primary)', fontSize: '2.5rem', mb: 1.5 }} />
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600,
                  fontSize: '1rem',
                  color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                  mb: 0.75,
                }}
              >
                Indicateurs les plus calculés
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontSize: '0.813rem',
                  color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(29, 27, 32, 0.65)',
                }}
              >
                Et les nouvelles du marché, triables par ISIN ou sous-jacent
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Section Apprentissage */}
      <Box id="learning-section">
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <SchoolIcon 
              sx={{ 
                fontSize: '3rem',
                color: 'var(--md-sys-color-primary)',
              }} 
            />
          </Box>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 600,
              fontSize: { xs: '1.25rem', md: '1.5rem' },
              color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
              mb: 1,
              letterSpacing: '-0.01em',
            }}
          >
            Ressources d'Apprentissage
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              maxWidth: 550,
              margin: '0 auto',
              fontSize: { xs: '0.875rem', md: '0.938rem' },
              color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(29, 27, 32, 0.6)',
            }}
          >
            Découvrez nos formations Udemy pour approfondir vos connaissances
          </Typography>
        </Box>

        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          gap: 1.5,
        }}>
          {udemyCourses.map((course, index) => (
            <Card
              key={index}
              elevation={0}
              sx={{
                height: '100%',
                background: customTheme.theme === 'dark'
                  ? 'rgba(26, 26, 26, 0.6)'
                  : '#ffffff',
                border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
                borderRadius: '12px',
                transition: 'all 0.2s ease',
                '&:hover': {
                  border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.4)' : 'rgba(186, 21, 55, 0.3)'}`,
                },
              }}
            >
              <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ mb: 1.5 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 500,
                      color: 'var(--md-sys-color-primary)',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    {course.category}
                  </Typography>
        </Box>
  
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 500,
                    mb: 2.5,
                    fontSize: '1rem',
                    lineHeight: 1.5,
                    flexGrow: 1,
                    color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                  }}
                >
                  {course.title}
            </Typography>

                <Button
                  fullWidth
                  variant="outlined"
                  endIcon={<OpenInNewIcon sx={{ fontSize: '1rem' }} />}
                  href={course.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    mt: 'auto',
                    borderColor: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-primary)',
                    fontWeight: 500,
                    textTransform: 'none',
                    borderRadius: '8px',
                    py: 0.875,
                    fontSize: '0.875rem',
                    '&:hover': {
                      borderColor: 'var(--md-sys-color-primary)',
                      backgroundColor: customTheme.theme === 'dark'
                        ? 'rgba(186, 21, 55, 0.1)'
                        : 'rgba(186, 21, 55, 0.05)',
                    },
                  }}
                >
                  Accéder au cours
                </Button>
              </CardContent>
            </Card>
              ))}
            </Box>
      </Box>

      {/* Section Indicateurs et Nouvelles du Marché */}
      <Box id="indicators-section" sx={{ mt: 6 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <ShowChartIcon 
              sx={{ 
                fontSize: '3rem',
                color: 'var(--md-sys-color-primary)',
              }} 
            />
          </Box>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 600,
              fontSize: { xs: '1.25rem', md: '1.5rem' },
              color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
              mb: 1,
              letterSpacing: '-0.01em',
            }}
          >
            Indicateurs les plus calculés et les nouvelles du marché
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              maxWidth: 550,
              margin: '0 auto',
              fontSize: { xs: '0.875rem', md: '0.938rem' },
              color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(29, 27, 32, 0.6)',
            }}
          >
            Triables par ISIN ou sous-jacent
          </Typography>
        </Box>

        {/* 3 Cards avant le tableau */}
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: 1.5,
          mb: 4,
        }}>
          {/* Card Top 3 ISIN */}
          <Card
            elevation={0}
            sx={{
              background: customTheme.theme === 'dark'
                ? 'rgba(26, 26, 26, 0.6)'
                : '#ffffff',
              border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.25)' : 'rgba(186, 21, 55, 0.15)'}`,
              borderRadius: '12px',
            }}
          >
            <CardContent sx={{ p: 1.5 }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                  mb: 1,
                }}
              >
                Top 3 des sous-jacent les plus calculés
              </Typography>
              {loading ? (
                <CircularProgress size={18} sx={{ color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3' }} />
              ) : top3ISINs.length === 0 ? (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(29, 27, 32, 0.6)',
                  }}
                >
                  Aucun ISIN disponible
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  {top3ISINs.map((item, index) => (
                    <Box 
                      key={item.isin} 
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 1,
                        py: 0.5,
                        borderBottom: index < top3ISINs.length - 1 
                          ? `1px solid ${customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'}`
                          : 'none',
                      }}
                    >
                      <Typography 
                        sx={{ 
                          minWidth: 45,
                          fontWeight: 600,
                          color: index === 0 
                            ? '#4caf50' // Vert pour le 1
                            : index === 1 
                            ? '#ff9800' // Orange moyen pour le 2
                            : '#ba1537', // Rouge pour le 3
                          fontSize: index === 0 
                            ? '1.75rem' // Très grand pour le 1
                            : index === 1 
                            ? '1rem' // Moyen pour le 2
                            : '0.813rem', // Petit pour le 3
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {index + 1}
                      </Typography>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 500,
                            color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                            fontSize: '0.813rem',
                            mb: 0.125,
                            lineHeight: 1.2,
                          }}
                        >
                          {item.name}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(29, 27, 32, 0.5)',
                            fontSize: '0.625rem',
                            fontFamily: 'monospace',
                          }}
                        >
                          {item.isin}
                        </Typography>
                      </Box>
                      <Typography 
                        sx={{ 
                          fontWeight: 500,
                          color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(29, 27, 32, 0.7)',
                          fontSize: '0.75rem',
                        }}
                      >
                        {item.count}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Card Statistiques des modèles avec visualisation épurée */}
          <Card
            elevation={0}
            sx={{
              background: customTheme.theme === 'dark'
                ? 'rgba(26, 26, 26, 0.6)'
                : '#ffffff',
              border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.25)' : 'rgba(186, 21, 55, 0.15)'}`,
              borderRadius: '12px',
            }}
          >
            <CardContent sx={{ p: 1.5 }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                  mb: 1,
                }}
              >
                Répartition des modèles
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={16} sx={{ color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3' }} />
                </Box>
              ) : modelStats.length === 0 ? (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(29, 27, 32, 0.6)',
                    textAlign: 'center',
                    py: 2,
                    fontSize: '0.75rem',
                  }}
                >
                  Aucune donnée disponible
                </Typography>
              ) : (
                <Box sx={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bar
                    data={{
                      labels: modelStats.map(stat => stat.model),
                      datasets: [
                        {
                          label: 'Nombre de calculs',
                          data: modelStats.map(stat => stat.count),
                          backgroundColor: [
                            '#ffeb3b', // Jaune
                            '#ba1537', // Rouge
                            '#2196f3', // Bleu
                            '#4caf50', // Vert
                          ],
                          borderColor: [
                            '#ffeb3b',
                            '#ba1537',
                            '#2196f3',
                            '#4caf50',
                          ],
                          borderWidth: 1,
                        },
                      ],
                    }}
                    options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              display: false,
                            },
                            tooltip: {
                              backgroundColor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                              titleColor: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                              bodyColor: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                              borderColor: 'rgba(186, 21, 55, 0.3)',
                              borderWidth: 1,
                            },
                          },
                          scales: {
                            y: {
                              display: false,
                              beginAtZero: true,
                            },
                            x: {
                              ticks: {
                                color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(29, 27, 32, 0.7)',
                                font: {
                                  size: 9,
                                },
                              },
                              grid: {
                                display: false,
                              },
                            },
                          },
                        }}
                  />
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Card Statistiques options avec visualisation épurée */}
          <Card
            elevation={0}
            sx={{
              background: customTheme.theme === 'dark'
                ? 'rgba(26, 26, 26, 0.6)'
                : '#ffffff',
              border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.25)' : 'rgba(186, 21, 55, 0.15)'}`,
              borderRadius: '12px',
            }}
          >
            <CardContent sx={{ p: 1.5 }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                  mb: 1,
                }}
              >
                Types d'options
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={16} sx={{ color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3' }} />
                </Box>
              ) : optionStats.optionTypes.length === 0 ? (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(29, 27, 32, 0.6)',
                    textAlign: 'center',
                    py: 2,
                    fontSize: '0.75rem',
                  }}
                >
                  Aucune donnée disponible
                </Typography>
              ) : (
                <Box sx={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <Doughnut
                    data={{
                      labels: optionStats.optionTypes.map(stat => stat.type),
                      datasets: [
                        {
                          data: optionStats.optionTypes.map(stat => stat.count),
                          backgroundColor: [
                            '#4caf50',
                            '#f44336',
                          ],
                          borderColor: [
                            '#4caf50',
                            '#f44336',
                          ],
                          borderWidth: 2,
                        },
                      ],
                    }}
                    options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              position: 'bottom',
                              labels: {
                                color: customTheme.theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(29, 27, 32, 0.7)',
                                font: {
                                  size: 9,
                                },
                                padding: 8,
                                usePointStyle: true,
                              },
                            },
                            tooltip: {
                              backgroundColor: customTheme.theme === 'dark' ? 'rgba(26, 26, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                              titleColor: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                              bodyColor: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                              borderColor: 'rgba(186, 21, 55, 0.3)',
                              borderWidth: 1,
                              callbacks: {
                                label: function(context) {
                                  const label = context.label || '';
                                  const value = context.parsed || 0;
                                  const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                                  const percentage = ((value / total) * 100).toFixed(1);
                                  return `${label}: ${value} (${percentage}%)`;
                                },
                              },
                            },
                          },
                        }}
                  />
                </Box>
              )}
          </CardContent>
        </Card>
        </Box>

        {/* Table des 10 dernières quotes - Copie exacte de History.tsx */}
        <TableContainer
          component={Paper}
          sx={{
            bgcolor: (theme) => theme.palette.mode === 'light' ? '#ffffff' : '#1a1a1a',
            border: (theme) => `1px solid ${theme.palette.mode === 'light' ? '#E5E7EB' : '#333'}`,
            '& .MuiTableCell-root': {
              borderColor: (theme) => theme.palette.mode === 'light' ? '#E5E7EB' : '#333',
              color: (theme) => theme.palette.mode === 'light' ? '#111827' : 'white',
            },
          }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Model Type</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Date & heure</TableCell>
                <TableCell>Underlying Price (S)</TableCell>
                <TableCell>Strike Price (K)</TableCell>
                <TableCell>Time to Maturity (T) in years*</TableCell>
                <TableCell>Risk-free Rate (r)</TableCell>
                <TableCell>Volatility (σ)</TableCell>
                <TableCell>Currency</TableCell>
                <TableCell>Option Price</TableCell>
                <TableCell>Label</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ textAlign: 'center', py: 4 }}>
                  <CircularProgress sx={{ color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3' }} />
                </TableCell>
              </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ textAlign: 'center', py: 4 }}>
                    <Alert severity="error" sx={{ 
                      bgcolor: 'transparent', 
                      color: (theme) => theme.palette.mode === 'light' ? '#DC2626' : 'white' 
                    }}>
                      {error}
                    </Alert>
                  </TableCell>
                </TableRow>
              ) : historyData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} sx={{ 
                    textAlign: 'center', 
                    py: 4, 
                    color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#ccc' 
                  }}>
                    No calculation history found
                  </TableCell>
                </TableRow>
              ) : (
                historyData.map((row) => (
                  <TableRow key={row.id} sx={{ 
                    '&:hover': { 
                      bgcolor: (theme) => theme.palette.mode === 'light' ? '#F3F4F6' : '#333' 
                    } 
                  }}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.model_type}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3',
                          color: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#1a1a1a',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.input_params?.option_type?.toUpperCase() || 'N/A'}
                        size="small"
                        sx={{
                          bgcolor: row.input_params?.option_type === 'call' ? '#4caf50' : '#f44336',
                          color: 'white',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>{formatDate(row.created_at)}</TableCell>
                    <TableCell>{row.input_params?.S || row.input_params?.underlying_price || 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.K || row.input_params?.strike_price || 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.T || row.input_params?.maturity || 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.r ? (parseFloat(String(row.input_params.r)) * 100).toFixed(2) + '%' : 
                               row.input_params?.risk_free_rate ? (row.input_params.risk_free_rate * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                    <TableCell>{row.input_params?.sigma ? (parseFloat(String(row.input_params.sigma)) * 100).toFixed(2) + '%' : 
                               row.input_params?.volatility ? (row.input_params.volatility * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.input_params?.currency || 'N/A'}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3',
                          color: (theme) => theme.palette.mode === 'light' ? '#F9FAFB' : '#1a1a1a',
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ 
                        color: (theme) => theme.palette.mode === 'light' ? '#983744' : '#ffb3b3', 
                        fontWeight: 'bold' 
                      }}>
                        {(() => {
                          if (row.result?.price) {
                            return parseFloat(String(row.result.price)).toFixed(4);
                          } else if (row.result?.black_scholes?.price) {
                            return parseFloat(String(row.result.black_scholes.price)).toFixed(4);
                          } else if (row.result?.binomial?.price) {
                            return parseFloat(String(row.result.binomial.price)).toFixed(4);
                          } else if (row.result?.monte_carlo?.price) {
                            return parseFloat(String(row.result.monte_carlo.price)).toFixed(4);
                          } else {
                            return 'N/A';
                          }
                        })()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ 
                        color: (theme) => theme.palette.mode === 'light' ? '#6B7280' : '#ccc', 
                        fontSize: '0.875rem' 
                      }}>
                        {row.input_params?.underlying_name && row.input_params?.underlying_isin 
                          ? `${row.input_params.underlying_name} (${row.input_params.underlying_isin})`
                          : row.label || '-'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};  

export default Calculator; 