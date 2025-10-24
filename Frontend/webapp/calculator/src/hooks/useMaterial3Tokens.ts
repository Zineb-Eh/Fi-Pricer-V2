import { useMemo } from 'react';

// Hook pour utiliser les tokens Material Design 3 depuis CSS
export const useMaterial3Tokens = () => {
  const tokens = useMemo(() => {
    // Fonction pour récupérer une variable CSS
    const getCSSVariable = (variableName: string): string => {
      return getComputedStyle(document.documentElement)
        .getPropertyValue(variableName)
        .trim();
    };

    return {
      // Couleurs primaires
      primary: getCSSVariable('--md-sys-color-primary'),
      primaryContainer: getCSSVariable('--md-sys-color-primary-container'),
      onPrimary: getCSSVariable('--md-sys-color-on-primary'),
      onPrimaryContainer: getCSSVariable('--md-sys-color-on-primary-container'),

      // Couleurs secondaires
      secondary: getCSSVariable('--md-sys-color-secondary'),
      secondaryContainer: getCSSVariable('--md-sys-color-secondary-container'),
      onSecondary: getCSSVariable('--md-sys-color-on-secondary'),
      onSecondaryContainer: getCSSVariable('--md-sys-color-on-secondary-container'),

      // Couleurs tertiaires
      tertiary: getCSSVariable('--md-sys-color-tertiary'),
      tertiaryContainer: getCSSVariable('--md-sys-color-tertiary-container'),
      onTertiary: getCSSVariable('--md-sys-color-on-tertiary'),
      onTertiaryContainer: getCSSVariable('--md-sys-color-on-tertiary-container'),

      // Couleurs de surface
      surface: getCSSVariable('--md-sys-color-surface'),
      surfaceVariant: getCSSVariable('--md-sys-color-surface-variant'),
      onSurface: getCSSVariable('--md-sys-color-on-surface'),
      onSurfaceVariant: getCSSVariable('--md-sys-color-on-surface-variant'),

      // Couleurs de fond
      background: getCSSVariable('--md-sys-color-background'),
      onBackground: getCSSVariable('--md-sys-color-on-background'),

      // Couleurs de contour
      outline: getCSSVariable('--md-sys-color-outline'),
      outlineVariant: getCSSVariable('--md-sys-color-outline-variant'),

      // Couleurs d'erreur
      error: getCSSVariable('--md-sys-color-error'),
      errorContainer: getCSSVariable('--md-sys-color-error-container'),
      onError: getCSSVariable('--md-sys-color-on-error'),
      onErrorContainer: getCSSVariable('--md-sys-color-on-error-container'),

      // Élévations
      elevationLevel0: getCSSVariable('--md-sys-elevation-level0'),
      elevationLevel1: getCSSVariable('--md-sys-elevation-level1'),
      elevationLevel2: getCSSVariable('--md-sys-elevation-level2'),
      elevationLevel3: getCSSVariable('--md-sys-elevation-level3'),
      elevationLevel4: getCSSVariable('--md-sys-elevation-level4'),
      elevationLevel5: getCSSVariable('--md-sys-elevation-level5'),

      // Typographie
      typography: {
        displayLarge: {
          font: getCSSVariable('--md-sys-typescale-display-large-font'),
          size: getCSSVariable('--md-sys-typescale-display-large-size'),
          weight: getCSSVariable('--md-sys-typescale-display-large-weight'),
          lineHeight: getCSSVariable('--md-sys-typescale-display-large-line-height'),
        },
        headlineLarge: {
          font: getCSSVariable('--md-sys-typescale-headline-large-font'),
          size: getCSSVariable('--md-sys-typescale-headline-large-size'),
          weight: getCSSVariable('--md-sys-typescale-headline-large-weight'),
          lineHeight: getCSSVariable('--md-sys-typescale-headline-large-line-height'),
        },
        titleLarge: {
          font: getCSSVariable('--md-sys-typescale-title-large-font'),
          size: getCSSVariable('--md-sys-typescale-title-large-size'),
          weight: getCSSVariable('--md-sys-typescale-title-large-weight'),
          lineHeight: getCSSVariable('--md-sys-typescale-title-large-line-height'),
        },
        bodyLarge: {
          font: getCSSVariable('--md-sys-typescale-body-large-font'),
          size: getCSSVariable('--md-sys-typescale-body-large-size'),
          weight: getCSSVariable('--md-sys-typescale-body-large-weight'),
          lineHeight: getCSSVariable('--md-sys-typescale-body-large-line-height'),
        },
        bodyMedium: {
          font: getCSSVariable('--md-sys-typescale-body-medium-font'),
          size: getCSSVariable('--md-sys-typescale-body-medium-size'),
          weight: getCSSVariable('--md-sys-typescale-body-medium-weight'),
          lineHeight: getCSSVariable('--md-sys-typescale-body-medium-line-height'),
        },
        labelLarge: {
          font: getCSSVariable('--md-sys-typescale-label-large-font'),
          size: getCSSVariable('--md-sys-typescale-label-large-size'),
          weight: getCSSVariable('--md-sys-typescale-label-large-weight'),
          lineHeight: getCSSVariable('--md-sys-typescale-label-large-line-height'),
        },
      },
    };
  }, []);

  return tokens;
};

// Fonction utilitaire pour appliquer les tokens CSS directement
export const applyMaterial3Tokens = (element: HTMLElement, tokens: Record<string, string>) => {
  Object.entries(tokens).forEach(([key, value]) => {
    element.style.setProperty(`--md-sys-color-${key}`, value);
  });
};

// Fonction pour basculer entre les thèmes en ajoutant/supprimant la classe
export const toggleMaterial3Theme = (isDark: boolean) => {
  const root = document.documentElement;
  if (isDark) {
    root.classList.add('dark-theme');
  } else {
    root.classList.remove('dark-theme');
  }
};
