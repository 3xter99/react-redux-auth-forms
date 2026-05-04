import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { logout } from '../features/authSlice'
import {
  markSaved,
  resetToSaved,
  setDraft,
  updateDraftField,
} from '../features/registrationSlice'
import ProtectedRoute from '../components/ProtectedRoute'
import { saveRegistration, handleHttpError } from '../services/api'
import { devLog } from '../utils/logger'
import { normalizePhone } from '../utils/phoneMask'
import {
  formFooterButtonSx,
  formFooterRowSx,
  formPaperSx,
  formPageTitleSx,
  registrationPageContainerSx,
  registrationSelectMenuProps,
  retryDialogActionsSx,
  retryDialogPaperSx,
  toastAlertSx,
  toastSnackbarSx,
} from '../styles/pageLayoutSx'

const MAX_RETRIES = 5
const RETRY_INTERVAL_MS = 3000

const delay = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

const schema = Yup.object({
  lastName: Yup.string().required('Фамилия обязательна'),
  firstName: Yup.string().required('Имя обязательно'),
  middleName: Yup.string(),
  birthDate: Yup.date()
    .nullable()
    .required('Дата рождения обязательна')
    .test('age-range', 'Возраст должен быть от 18 до 60 лет', (value) => {
      if (!value) return false
      const d = dayjs(value).startOf('day')
      const minD = dayjs().subtract(60, 'year').startOf('day')
      const maxD = dayjs().subtract(18, 'year').startOf('day')
      return (
        (d.isAfter(minD) || d.isSame(minD)) && (d.isBefore(maxD) || d.isSame(maxD))
      )
    }),
  gender: Yup.string().required('Пол обязателен'),
  phone: Yup.string()
    .matches(/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/, 'Введите телефон полностью')
    .required('Телефон обязателен'),
  eventType: Yup.string().required('Тип события обязателен'),
  stayMode: Yup.string().required('Режим пребывания обязателен'),
})

function RegistrationPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const theme = useTheme()
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down('sm'))
  const draft = useSelector((state) => state.registration.draft)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [toast, setToast] = useState({ open: false, severity: 'info', message: '' })
  const [isRetryDialogOpen, setIsRetryDialogOpen] = useState(false)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const initialValues = useMemo(
    () => ({
      ...draft,
      birthDate: draft.birthDate ? dayjs(draft.birthDate) : null,
    }),
    [draft],
  )

  const runSaveCycle = async (payload) => {
    for (let currentAttempt = 1; currentAttempt <= MAX_RETRIES; currentAttempt += 1) {
      if (!isMountedRef.current) return false
      setAttempt(currentAttempt)
      try {
        await saveRegistration(payload)
        devLog('Save succeeded', { currentAttempt })
        return true
      } catch (error) {
        const parsedError = handleHttpError(error)
        devLog('Save failed', { currentAttempt, parsedError })

        if (!parsedError.isRetryable || currentAttempt === MAX_RETRIES) {
          if (isMountedRef.current) setIsRetryDialogOpen(true)
          return false
        }

        if (isMountedRef.current) {
          setToast({
            open: true,
            severity: 'warning',
            message: `Попытка №${currentAttempt} из ${MAX_RETRIES}...`,
          })
        }

        await delay(RETRY_INTERVAL_MS)
      }
    }
    return false
  }

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: async (values) => {
      setIsSubmitting(true)
      setAttempt(0)
      setIsRetryDialogOpen(false)

      const payload = {
        ...values,
        birthDate: values.birthDate ? dayjs(values.birthDate).format('YYYY-MM-DD') : null,
      }

      dispatch(setDraft(payload))

      const isSaved = await runSaveCycle(payload)

      if (!isMountedRef.current) return

      if (isSaved) {
        dispatch(markSaved())
        setToast({ open: true, severity: 'success', message: 'Данные успешно сохранены' })
        await delay(700)
        if (isMountedRef.current) navigate('/confirmation')
      }

      if (isMountedRef.current) setIsSubmitting(false)
    },
  })

  const handleRetry = async () => {
    setIsRetryDialogOpen(false)
    await formik.submitForm()
  }

  const handleExit = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleReset = () => {
    dispatch(resetToSaved())
  }

  const handleFieldChange = (field, value) => {
    formik.setFieldValue(field, value)
    dispatch(updateDraftField({ field, value }))
  }

  return (
    <ProtectedRoute>
      <Container maxWidth={false} sx={registrationPageContainerSx}>
        <Paper elevation={3} sx={formPaperSx}>
          <Typography component="h1" variant="h5" sx={formPageTitleSx}>
            Регистрация пользователя
          </Typography>

          {isSubmitting && (
            <Box sx={{ mb: 2 }}>
              <LinearProgress
                variant="determinate"
                value={(attempt / MAX_RETRIES) * 100}
                aria-label="Прогресс повторных попыток"
              />
              <Typography variant="body2" sx={{ mt: 1 }}>
                Попытка {attempt} из {MAX_RETRIES}
              </Typography>
            </Box>
          )}

          <Box component="form" noValidate onSubmit={formik.handleSubmit}>
            <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  fullWidth
                  id="lastName"
                  name="lastName"
                  label="Фамилия"
                  value={formik.values.lastName}
                  onChange={(event) => handleFieldChange('lastName', event.target.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.lastName && Boolean(formik.errors.lastName)}
                  helperText={formik.touched.lastName && formik.errors.lastName}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  fullWidth
                  id="firstName"
                  name="firstName"
                  label="Имя"
                  value={formik.values.firstName}
                  onChange={(event) => handleFieldChange('firstName', event.target.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.firstName && Boolean(formik.errors.firstName)}
                  helperText={formik.touched.firstName && formik.errors.firstName}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  fullWidth
                  id="middleName"
                  name="middleName"
                  label="Отчество"
                  value={formik.values.middleName}
                  onChange={(event) => handleFieldChange('middleName', event.target.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.middleName && Boolean(formik.errors.middleName)}
                  helperText={formik.touched.middleName && formik.errors.middleName}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DatePicker
                  label="Дата рождения"
                  value={formik.values.birthDate}
                  minDate={dayjs().subtract(60, 'year').startOf('day')}
                  maxDate={dayjs().subtract(18, 'year').startOf('day')}
                  onChange={(value) => handleFieldChange('birthDate', value)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: formik.touched.birthDate && Boolean(formik.errors.birthDate),
                      helperText: formik.touched.birthDate && formik.errors.birthDate,
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth error={formik.touched.gender && Boolean(formik.errors.gender)}>
                  <InputLabel id="gender-label">Пол</InputLabel>
                  <Select
                    labelId="gender-label"
                    id="gender"
                    value={formik.values.gender}
                    label="Пол"
                    onChange={(event) => handleFieldChange('gender', event.target.value)}
                    onBlur={formik.handleBlur}
                    MenuProps={registrationSelectMenuProps}
                  >
                    <MenuItem value="male">Мужской</MenuItem>
                    <MenuItem value="female">Женский</MenuItem>
                  </Select>
                </FormControl>
                <Typography color="error" variant="caption">
                  {formik.touched.gender && formik.errors.gender}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 4 }}>
                <TextField
                  fullWidth
                  id="phone"
                  name="phone"
                  label="Телефон"
                  value={formik.values.phone}
                  onChange={(event) =>
                    handleFieldChange('phone', normalizePhone(event.target.value))
                  }
                  onBlur={formik.handleBlur}
                  error={formik.touched.phone && Boolean(formik.errors.phone)}
                  helperText={formik.touched.phone && formik.errors.phone}
                  placeholder="+7 (___) ___-__-__"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <FormControl
                  fullWidth
                  error={formik.touched.eventType && Boolean(formik.errors.eventType)}
                >
                  <InputLabel id="event-type-label">Тип события</InputLabel>
                  <Select
                    labelId="event-type-label"
                    id="eventType"
                    value={formik.values.eventType}
                    label="Тип события"
                    onChange={(event) => handleFieldChange('eventType', event.target.value)}
                    onBlur={formik.handleBlur}
                    MenuProps={registrationSelectMenuProps}
                  >
                    <MenuItem value="injury">Ранение</MenuItem>
                    <MenuItem value="disease">Заболевание</MenuItem>
                    <MenuItem value="trauma">Травма</MenuItem>
                  </Select>
                </FormControl>
                <Typography color="error" variant="caption">
                  {formik.touched.eventType && formik.errors.eventType}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <FormControl
                  fullWidth
                  error={formik.touched.stayMode && Boolean(formik.errors.stayMode)}
                >
                  <InputLabel id="stay-mode-label">Режим пребывания</InputLabel>
                  <Select
                    labelId="stay-mode-label"
                    id="stayMode"
                    value={formik.values.stayMode}
                    label="Режим пребывания"
                    onChange={(event) => handleFieldChange('stayMode', event.target.value)}
                    onBlur={formik.handleBlur}
                    MenuProps={registrationSelectMenuProps}
                  >
                    <MenuItem value="inpatient">Стационарно</MenuItem>
                    <MenuItem value="day-inpatient">Стационар одного дня</MenuItem>
                    <MenuItem value="reanimation">Реанимация</MenuItem>
                    <MenuItem value="outpatient">Амбулаторно</MenuItem>
                  </Select>
                </FormControl>
                <Typography color="error" variant="caption">
                  {formik.touched.stayMode && formik.errors.stayMode}
                </Typography>
              </Grid>
            </Grid>

            <Box sx={formFooterRowSx}>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
                sx={formFooterButtonSx}
              >
                {isSubmitting ? 'Сохранение...' : 'Сохранить'}
              </Button>
              <Button
                type="button"
                variant="outlined"
                disabled={isSubmitting}
                onClick={handleReset}
                sx={formFooterButtonSx}
              >
                Сбросить
              </Button>
            </Box>
          </Box>
        </Paper>

        <Snackbar
          open={toast.open}
          autoHideDuration={2500}
          onClose={() => setToast((current) => ({ ...current, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          sx={toastSnackbarSx}
        >
          <Alert
            severity={toast.severity}
            onClose={() => setToast((current) => ({ ...current, open: false }))}
            variant="filled"
            sx={toastAlertSx}
          >
            {toast.message}
          </Alert>
        </Snackbar>

        <Dialog
          open={isRetryDialogOpen}
          fullScreen={fullScreenDialog}
          aria-labelledby="retry-dialog-title"
          aria-describedby="retry-dialog-description"
          slotProps={{
            paper: {
              sx: retryDialogPaperSx,
            },
          }}
        >
          <DialogTitle id="retry-dialog-title">Ошибка сохранения</DialogTitle>
          <DialogContent id="retry-dialog-description">
            Сервер временно недоступен. Попробуйте еще раз или выйдите из формы.
          </DialogContent>
          <DialogActions sx={retryDialogActionsSx}>
            <Button fullWidth={fullScreenDialog} onClick={handleRetry} variant="contained">
              Повторить отправку
            </Button>
            <Button fullWidth={fullScreenDialog} onClick={handleExit} color="error" variant="outlined">
              Выйти
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </ProtectedRoute>
  )
}

export default RegistrationPage
