import {createSelector, createSlice} from "@reduxjs/toolkit";


const initialState = {
    csrfData: {},
    userData: {},
    isLoggedIn: false,
}

export const securitySlice = createSlice({
    name: 'security',
    initialState,
    reducers: {
        setCsrfData: (state, action) => {
            let {payload} = action
            return {
                ...state,
                csrfData: payload,
            }
        },
        setIsLoggedIn: (state, action) => {
            let {payload} = action
            return {
                ...state,
                isLoggedIn: payload,
            }
        },
        setUserData: (state, action) => {
            let {payload} = action
            return {
                ...state,
                userData: {...payload},
            }
        }
    },
})

export default securitySlice.reducer

export const {
    setCsrfData,
    setIsLoggedIn,
    setUserData,
} = securitySlice.actions

export const selectCsrfToken = createSelector(
    state => state.security,
    state => state['csrfData'].token
)

export const selectIsLoggedIn = createSelector(
    state => state.security,
    state => state['isLoggedIn']
)