import { createSlice } from '@reduxjs/toolkit'

const AUTH_STORAGE_KEY = 'authSession'

const loadAuth = () => {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const persistAuth = (isAuthenticated) => {
  try {
    if (isAuthenticated) {
      localStorage.setItem(AUTH_STORAGE_KEY, '1')
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  } catch (error) {
    if (error && import.meta.env.DEV) {
      console.warn(error)
    }
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticated: loadAuth(),
  },
  reducers: {
    loginSuccess: (state) => {
      state.isAuthenticated = true
      persistAuth(true)
    },
    logout: (state) => {
      state.isAuthenticated = false
      persistAuth(false)
    },
  },
})

export const { loginSuccess, logout } = authSlice.actions
export default authSlice.reducer
