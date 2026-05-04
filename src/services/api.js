import axios from 'axios'

const apiClient = axios.create({
  timeout: 1500,
})

export const handleHttpError = (error) => {
  if (!error.response) {
    return {
      type: 'network',
      message: 'Сетевая ошибка',
      isRetryable: true,
    }
  }

  const status = error.response.status
  if (status >= 500) {
    return {
      type: 'server',
      message: 'Ошибка сервера',
      isRetryable: true,
    }
  }

  return {
    type: 'client',
    message: 'Ошибка запроса',
    isRetryable: false,
  }
}

export const saveRegistration = async (payload) => {
  const shouldSucceed = Math.random() > 0.65

  if (!shouldSucceed) {
    const simulatedError = {
      response: {
        status: 503,
      },
    }
    throw simulatedError
  }

  await apiClient.post('/mock-registration', payload, {
    adapter: async (config) => {
      await new Promise((resolve) => {
        setTimeout(resolve, 500)
      })
      return {
        data: { saved: true, payload: config.data },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    },
  })
  return { ok: true }
}
