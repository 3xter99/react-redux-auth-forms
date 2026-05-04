import { useRef, useState } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  FormHelperText,
  InputLabel,
  OutlinedInput,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import { loginSuccess } from '../features/authSlice'
import {
  formPaperSx,
  formPageTitleSx,
  loginPageContainerSx,
} from '../styles/pageLayoutSx'

const validationSchema = Yup.object({
  login: Yup.string().required('Логин обязателен'),
  password: Yup.string().required('Пароль обязателен'),
})

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const loginInputRef = useRef(null)
  const [authError, setAuthError] = useState('')
  const [isChecking, setIsChecking] = useState(false)

  const formik = useFormik({
    initialValues: {
      login: '',
      password: '',
    },
    validationSchema,
    onSubmit: async ({ login, password }) => {
      setIsChecking(true)
      setAuthError('')
      await new Promise((resolve) => {
        setTimeout(resolve, 800)
      })

      if (login === 'admin' && password === 'admin') {
        dispatch(loginSuccess())
        navigate('/register')
        return
      }

      setAuthError('Неверный логин или пароль')
      setIsChecking(false)
      requestAnimationFrame(() => loginInputRef.current?.focus())
    },
  })

  const isSubmitDisabled =
    !formik.values.login || !formik.values.password || isChecking

  const loginHasError =
    Boolean(formik.touched.login && formik.errors.login) || Boolean(authError)
  const passwordHasError =
    Boolean(formik.touched.password && formik.errors.password) ||
    Boolean(authError)

  const loginHelper =
    (formik.touched.login && formik.errors.login) || authError || ' '

  return (
    <Container maxWidth={false} sx={loginPageContainerSx}>
      <Paper sx={formPaperSx} elevation={3}>
        <Typography component="h1" variant="h5" sx={formPageTitleSx}>
          Вход в систему
        </Typography>

        <Box component="form" noValidate onSubmit={formik.handleSubmit}>
          <TextField
            id="login"
            name="login"
            label="Логин"
            value={formik.values.login}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={loginHasError}
            helperText={loginHelper}
            fullWidth
            inputRef={loginInputRef}
            sx={{ mb: { xs: 2, sm: 2.5 } }}
            autoFocus
            inputProps={{ 'aria-label': 'Логин', 'aria-invalid': loginHasError }}
          />

          <FormControl fullWidth error={passwordHasError} sx={{ mb: { xs: 2, sm: 2.5 } }}>
            <InputLabel htmlFor="password">Пароль</InputLabel>
            <OutlinedInput
              id="password"
              name="password"
              type="password"
              label="Пароль"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              inputProps={{
                'aria-label': 'Пароль',
                'aria-invalid': passwordHasError,
                'aria-describedby':
                  formik.touched.password && formik.errors.password
                    ? 'password-helper-text'
                    : undefined,
              }}
            />
            <FormHelperText id="password-helper-text">
              {(formik.touched.password && formik.errors.password) || ' '}
            </FormHelperText>
          </FormControl>

          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitDisabled}
            startIcon={isChecking ? <CircularProgress size={20} color="inherit" /> : null}
            fullWidth
            sx={{ minHeight: { xs: 48, md: 52 }, fontSize: { xs: '1rem', md: '1rem' } }}
            aria-label="Войти"
          >
            {isChecking ? 'Вход…' : 'Войти'}
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}

export default LoginPage
