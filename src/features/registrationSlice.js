import { createSlice } from '@reduxjs/toolkit'

const STORAGE_KEY = 'registrationDraft'

const emptyDraft = {
  lastName: '',
  firstName: '',
  middleName: '',
  birthDate: null,
  gender: '',
  phone: '',
  eventType: '',
  stayMode: '',
}

const loadDraft = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { draft: emptyDraft, lastSaved: emptyDraft }
    }
    const parsed = JSON.parse(raw)
    return {
      draft: { ...emptyDraft, ...parsed.draft },
      lastSaved: { ...emptyDraft, ...parsed.lastSaved },
    }
  } catch {
    return { draft: emptyDraft, lastSaved: emptyDraft }
  }
}

const persistDraft = (draft, lastSaved) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ draft, lastSaved }))
  } catch (error) {
    if (error && import.meta.env.DEV) {
      console.warn(error)
    }
  }
}

const initialState = {
  ...loadDraft(),
}

const registrationSlice = createSlice({
  name: 'registration',
  initialState,
  reducers: {
    updateDraftField: (state, action) => {
      const { field, value } = action.payload
      state.draft[field] = value
      persistDraft(state.draft, state.lastSaved)
    },
    setDraft: (state, action) => {
      state.draft = action.payload
      persistDraft(state.draft, state.lastSaved)
    },
    markSaved: (state) => {
      state.lastSaved = { ...state.draft }
      persistDraft(state.draft, state.lastSaved)
    },
    resetToSaved: (state) => {
      state.draft = { ...state.lastSaved }
      persistDraft(state.draft, state.lastSaved)
    },
  },
})

export const { updateDraftField, setDraft, markSaved, resetToSaved } =
  registrationSlice.actions

export { emptyDraft }
export default registrationSlice.reducer
