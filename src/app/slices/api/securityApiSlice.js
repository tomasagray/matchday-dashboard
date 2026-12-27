import {apiSlice} from "./apiSlice";
import properties from "../../properties";
import {setCsrfData, setIsLoggedIn, setUserData} from "../securitySlice";
import store from "../../store";


const XSRF_URL = properties.baseUrl + '/csrf-token'

const getLoginRequest = (credentials) => {
    let params = new URLSearchParams(credentials)
    return params.toString()
}

export const securityApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getCsrfToken: builder.query({
            query: () => ({
                url: XSRF_URL,
                method: 'GET',
                cache: 'no-store',
            }),
            transformResponse(response) {
                // global copy for easy access
                store.dispatch(setCsrfData({...response}))
                return response
            },
            keepUnusedDataFor: 0,
        }),
        login: builder.mutation({
            query: (credentials) => ({
                url: '/login',
                method: 'POST',
                headers: {'Content-Type': 'application/x-www-form-urlencoded'},
                body: getLoginRequest(credentials),
            }),
        }),
        logout: builder.mutation({
            query: () => ({
                url: '/logout',
                method: 'POST',
            })
        }),
        getCurrentUser: builder.query({
            query: () => ({
                url: '/user/me',
                method: 'GET',
            }),
            transformResponse(response) {
                store.dispatch(setUserData(response))
                store.dispatch(setIsLoggedIn(true))
                return response
            }
        })
    })
})

// retrieve a new token from the server
export const refreshCsrfToken = async () => {
    const response = await store.dispatch(
        apiSlice.endpoints.getCsrfToken.initiate(
            undefined,
            {
                forceRefetch: true,
                subscribe: false
            }
        )).unwrap()

    return response?.token
}

export const {
    useGetCsrfTokenQuery,
    useLoginMutation,
    useLogoutMutation,
    useGetCurrentUserQuery,
} = securityApiSlice