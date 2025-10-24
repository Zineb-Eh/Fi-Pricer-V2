import React from 'react';
import { Box, Typography, Button, Card, CardContent } from '@mui/material';
import { useMaterial3Tokens } from '../hooks/useMaterial3Tokens';

const Material3Example: React.FC = () => {
  const tokens = useMaterial3Tokens();

  return (
    <Box sx={{ p: 3 }}>
      <Typography 
        variant="h4" 
        sx={{ 
          color: tokens.primary,
          fontFamily: tokens.typography.headlineLarge.font,
          fontSize: tokens.typography.headlineLarge.size,
          fontWeight: tokens.typography.headlineLarge.weight,
          lineHeight: tokens.typography.headlineLarge.lineHeight,
          mb: 3
        }}
      >
        Material Design 3 avec Tokens CSS
      </Typography>

      <Card 
        sx={{ 
          backgroundColor: tokens.surface,
          color: tokens.onSurface,
          border: `1px solid ${tokens.outline}`,
          boxShadow: tokens.elevationLevel1,
          mb: 3
        }}
      >
        <CardContent>
          <Typography 
            variant="h6" 
            sx={{ 
              color: tokens.onSurface,
              fontFamily: tokens.typography.titleLarge.font,
              fontSize: tokens.typography.titleLarge.size,
              fontWeight: tokens.typography.titleLarge.weight,
              lineHeight: tokens.typography.titleLarge.lineHeight,
              mb: 2
            }}
          >
            Exemple d'utilisation des tokens
          </Typography>
          
          <Typography 
            sx={{ 
              color: tokens.onSurfaceVariant,
              fontFamily: tokens.typography.bodyLarge.font,
              fontSize: tokens.typography.bodyLarge.size,
              fontWeight: tokens.typography.bodyLarge.weight,
              lineHeight: tokens.typography.bodyLarge.lineHeight,
              mb: 3
            }}
          >
            Ce composant utilise directement les tokens Material Design 3 depuis les variables CSS.
          </Typography>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              sx={{
                backgroundColor: tokens.primary,
                color: tokens.onPrimary,
                fontFamily: tokens.typography.labelLarge.font,
                fontSize: tokens.typography.labelLarge.size,
                fontWeight: tokens.typography.labelLarge.weight,
                lineHeight: tokens.typography.labelLarge.lineHeight,
                '&:hover': {
                  backgroundColor: tokens.primaryContainer,
                  color: tokens.onPrimaryContainer,
                },
              }}
            >
              Bouton Primaire
            </Button>

            <Button
              variant="outlined"
              sx={{
                borderColor: tokens.outline,
                color: tokens.onSurface,
                fontFamily: tokens.typography.labelLarge.font,
                fontSize: tokens.typography.labelLarge.size,
                fontWeight: tokens.typography.labelLarge.weight,
                lineHeight: tokens.typography.labelLarge.lineHeight,
                '&:hover': {
                  borderColor: tokens.primary,
                  backgroundColor: tokens.primaryContainer,
                },
              }}
            >
              Bouton Secondaire
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Affichage des tokens actuels */}
      <Card 
        sx={{ 
          backgroundColor: tokens.surfaceVariant,
          color: tokens.onSurfaceVariant,
          border: `1px solid ${tokens.outlineVariant}`,
          boxShadow: tokens.elevationLevel2,
        }}
      >
        <CardContent>
          <Typography 
            variant="h6" 
            sx={{ 
              color: tokens.onSurfaceVariant,
              mb: 2
            }}
          >
            Tokens actuels :
          </Typography>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 1 }}>
            <Box sx={{ p: 1, backgroundColor: tokens.primary, color: tokens.onPrimary, borderRadius: 1 }}>
              Primary: {tokens.primary}
            </Box>
            <Box sx={{ p: 1, backgroundColor: tokens.secondary, color: tokens.onSecondary, borderRadius: 1 }}>
              Secondary: {tokens.secondary}
            </Box>
            <Box sx={{ p: 1, backgroundColor: tokens.tertiary, color: tokens.onTertiary, borderRadius: 1 }}>
              Tertiary: {tokens.tertiary}
            </Box>
            <Box sx={{ p: 1, backgroundColor: tokens.surface, color: tokens.onSurface, borderRadius: 1, border: `1px solid ${tokens.outline}` }}>
              Surface: {tokens.surface}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Material3Example;
