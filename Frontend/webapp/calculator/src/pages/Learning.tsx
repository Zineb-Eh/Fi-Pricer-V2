import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
} from '@mui/material';
import {
  School as SchoolIcon,
  OpenInNew as OpenInNewIcon,
} from '@mui/icons-material';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';

const Learning: React.FC = () => {
  const customTheme = useCustomTheme();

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

  // Handle course link click
  const handleCourseClick = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <Box sx={{ width: '100%', ml: 0, p: 0.5, bgcolor: customTheme.theme === 'dark' ? '#0f0f0f' : '#ffffff', minHeight: '100vh' }}>
      {/* Section Apprentissage */}
      <Box 
        id="learning-section"
        sx={{
          p: 3,
          border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.3)' : 'rgba(186, 21, 55, 0.2)'}`,
          borderRadius: '12px',
          bgcolor: customTheme.theme === 'dark' ? 'rgba(30, 30, 30, 0.8)' : 'rgba(255, 255, 255, 0.5)',
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
            <SchoolIcon 
              sx={{ 
                fontSize: '2.5rem',
                color: 'var(--md-sys-color-primary)',
              }} 
            />
          </Box>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 600,
              fontSize: { xs: '1.125rem', md: '1.375rem' },
              color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
              mb: 0.75,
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
              fontSize: { xs: '0.813rem', md: '0.875rem' },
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
              onClick={() => handleCourseClick(course.url)}
              sx={{
                height: '100%',
                background: customTheme.theme === 'dark'
                  ? 'rgba(30, 30, 30, 0.8)'
                  : '#ffffff',
                border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.2)' : 'rgba(186, 21, 55, 0.15)'}`,
                borderRadius: '12px',
                transition: 'all 0.2s ease',
                overflow: 'hidden',
                cursor: 'pointer',
                '&:hover': {
                  border: `1px solid ${customTheme.theme === 'dark' ? 'rgba(186, 21, 55, 0.4)' : 'rgba(186, 21, 55, 0.3)'}`,
                  transform: 'translateY(-2px)',
                  boxShadow: customTheme.theme === 'dark'
                    ? '0 4px 12px rgba(186, 21, 55, 0.2)'
                    : '0 4px 12px rgba(186, 21, 55, 0.15)',
                },
              }}
            >
              {/* Course Image */}
              <Box
                sx={{
                  width: '100%',
                  height: '140px',
                  position: 'relative',
                  overflow: 'hidden',
                  bgcolor: customTheme.theme === 'dark' ? '#0f0f0f' : '#2a2a2a',
                }}
              >
                <Box
                  component="img"
                  src={`/formation${index + 1}.png`}
                  alt={course.title}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </Box>

              <CardContent sx={{ p: 1.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ mb: 0.75 }}>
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
                    mb: 1,
                    fontSize: '0.938rem',
                    lineHeight: 1.4,
                    flexGrow: 1,
                    color: customTheme.theme === 'dark' ? '#ffffff' : '#1d1b20',
                  }}
                >
                  {course.title}
            </Typography>

                <Button
                  fullWidth
                  variant="outlined"
                  endIcon={<OpenInNewIcon sx={{ fontSize: '0.875rem' }} />}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCourseClick(course.url);
                  }}
                  sx={{
                    mt: 'auto',
                    borderColor: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-primary)',
                    fontWeight: 500,
                    textTransform: 'none',
                    borderRadius: '8px',
                    py: 0.625,
                    fontSize: '0.813rem',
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
    </Box>
  );
};

export default Learning;

