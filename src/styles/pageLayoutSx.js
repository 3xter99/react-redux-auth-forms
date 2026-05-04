export const formPaperSx = {
  p: { xs: 2, sm: 3, md: 4 },
  width: '100%',
  boxSizing: 'border-box',
}

export const formPageTitleSx = {
  mb: { xs: 2, md: 3 },
  fontSize: { xs: '1.25rem', sm: '1.35rem', md: '1.5rem' },
}

export const confirmationPageTitleSx = {
  mb: 2,
  fontSize: { xs: '1.25rem', md: '1.5rem' },
}

export const loginPageContainerSx = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  py: { xs: 2, md: 6 },
  px: { xs: 2, sm: 3 },
  boxSizing: 'border-box',
  width: '100%',
  maxWidth: { xs: '100%', md: 720 },
  mx: 'auto',
}

export const registrationPageContainerSx = {
  width: '100%',
  maxWidth: { xs: '100%', md: 800 },
  mx: 'auto',
  py: { xs: 2, sm: 3, md: 4 },
  px: { xs: 2, sm: 2.5, md: 3 },
  minHeight: '100vh',
  boxSizing: 'border-box',
}

export const confirmationShellSx = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  px: { xs: 2, sm: 3 },
  py: { xs: 2, md: 4 },
  boxSizing: 'border-box',
}

export const confirmationInnerContainerSx = {
  width: '100%',
  maxWidth: { xs: '100%', md: 720 },
  mx: 'auto',
}

export const registrationSelectMenuProps = {
  PaperProps: {
    sx: {
      maxHeight: { xs: 'calc(100vh - 32px)', sm: 320 },
      width: { xs: 'calc(100vw - 32px)', sm: 'auto' },
      maxWidth: { xs: 'calc(100vw - 32px)', sm: 520 },
      boxSizing: 'border-box',
    },
  },
  anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
  transformOrigin: { vertical: 'top', horizontal: 'left' },
}

export const toastSnackbarSx = {
  bottom: { xs: 16, md: 24 },
  right: { xs: 16, md: 24 },
  left: { xs: 16, md: 'auto' },
  '& .MuiAlert-root': {
    width: '100%',
    boxSizing: 'border-box',
  },
}

export const toastAlertSx = {
  width: { xs: '100%', md: 'auto' },
  minWidth: { md: 280 },
}

export const retryDialogPaperSx = {
  m: { xs: 2, sm: 3 },
  width: { xs: 'calc(100% - 32px)', sm: 'auto' },
  maxWidth: { xs: 'none', sm: 480 },
}

export const retryDialogActionsSx = {
  px: 3,
  pb: 2,
  flexDirection: { xs: 'column', sm: 'row' },
  gap: 1,
}

export const formFooterRowSx = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  gap: 2,
  mt: 3,
}

export const formFooterButtonSx = {
  width: { xs: '100%', sm: 'auto' },
}

export const confirmationPrimaryButtonSx = {
  maxWidth: { sm: 320 },
  display: { sm: 'inline-flex' },
}
