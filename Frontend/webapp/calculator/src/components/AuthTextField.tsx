import React from 'react';
import { TextField, TextFieldProps } from '@mui/material';
import { useTheme } from '../contexts/ThemeContext';

type AuthTextFieldProps = TextFieldProps;

const fontStack = 'Montserrat, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif';

const AuthTextField = React.forwardRef<HTMLInputElement, AuthTextFieldProps>((props, ref) => {
  const { theme } = useTheme();

  const getThemeColors = () => {
    if (theme === 'light') {
      return {
        inputBg: '#F5F5F5',
        labelColor: '#666666',
        textColor: '#1A1A1A',
        placeholderColor: '#999999',
        borderColor: 'rgba(0, 0, 0, 0.23)',
        borderHoverColor: 'rgba(0, 0, 0, 0.4)',
        borderFocusColor: '#1976d2',
      };
    }
    return {
      inputBg: 'rgba(30, 30, 30, 0.8)',
      labelColor: 'rgba(255, 255, 255, 0.7)',
      textColor: '#FFFFFF',
      placeholderColor: 'rgba(255, 255, 255, 0.5)',
      borderColor: 'rgba(186, 21, 55, 0.3)',
      borderHoverColor: 'rgba(186, 21, 55, 0.5)',
      borderFocusColor: 'rgba(186, 21, 55, 0.8)',
    };
  };

  const colors = getThemeColors();

  return (
    <TextField
      variant="filled"
      fullWidth
      inputRef={ref}
      multiline={false}
      rows={1}
      maxRows={1}
      InputLabelProps={{ shrink: true }}
      {...props}
      sx={{
        '& .MuiFilledInput-root': {
          backgroundColor: colors.inputBg,
          borderTopLeftRadius: 4,
          borderTopRightRadius: 4,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          overflow: 'hidden',
          minHeight: 56,
          height: 56,
          transition: 'background-color 120ms ease',
          '&:hover': { backgroundColor: colors.inputBg },
          '&:before': { borderBottomColor: colors.borderColor },
          '&:hover:before': { borderBottomColor: colors.borderHoverColor },
          '&:after': { borderBottomColor: colors.borderFocusColor },
        },
        '& .MuiInputBase-multiline': { padding: 0 },
        '& .MuiInputLabel-root': {
          color: colors.labelColor,
          fontFamily: fontStack,
          fontSize: 14,
          fontWeight: 500,
          lineHeight: '20px',
          letterSpacing: '0.25px',
        },
        '& .MuiInputBase-input': {
          color: colors.textColor,
          fontFamily: fontStack,
          fontSize: 16,
          fontStyle: 'normal',
          fontWeight: 400,
          lineHeight: '24px',
          letterSpacing: '0.5px',
          paddingTop: 16,
          paddingBottom: 16,
          '::placeholder': {
            color: colors.placeholderColor,
            opacity: 1,
          },
        },
        ...props.sx,
      }}
    />
  );
});

AuthTextField.displayName = 'AuthTextField';

export default AuthTextField;


