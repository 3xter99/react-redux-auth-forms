import { Box, Button, Container, Paper, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { logout } from '../features/authSlice'
import {
  confirmationInnerContainerSx,
  confirmationPageTitleSx,
  confirmationPrimaryButtonSx,
  confirmationShellSx,
  formPaperSx,
} from '../styles/pageLayoutSx'

function ConfirmationPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const handleExit = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <Box sx={confirmationShellSx}>
      <Container maxWidth={false} sx={confirmationInnerContainerSx}>
        <Paper sx={formPaperSx}>
          <Typography variant="h5" sx={confirmationPageTitleSx}>
            Подтверждение
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, fontSize: '1rem' }}>
            Данные успешно сохранены.
          </Typography>
          <Button
            variant="contained"
            onClick={handleExit}
            fullWidth
            sx={confirmationPrimaryButtonSx}
          >
            Вернуться к входу
          </Button>
        </Paper>
      </Container>
    </Box>
  )
}

export default ConfirmationPage
