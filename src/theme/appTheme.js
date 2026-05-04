import { createTheme } from '@mui/material'

export const appTheme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 768,
      md: 1024,
      lg: 1280,
      xl: 1920,
    },
  },
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
  },
  typography: {
    htmlFontSize: 16,
    fontSize: 16,
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiOutlinedInput: {
      styleOverrides: {
        input: {
          fontSize: '1rem',
          '@media (max-width:767.95px)': {
            fontSize: '16px',
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          '@media (max-width:767.95px)': {
            fontSize: '16px',
          },
        },
      },
    },
  },
})
