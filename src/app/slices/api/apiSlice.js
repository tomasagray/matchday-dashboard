import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/query/react"
import properties from "../../properties"
import {JsonHeaders} from "../../constants";


const {baseUrl} = properties

// cache invalidation tags
export const artworkTag = 'Artwork'
export const eventTag = 'Event'
export const competitionTag = 'Competition'
export const dataSourceTag = 'DataSource'
export const dataSourcePluginTag = 'DataSourcePlugin'
export const fileServerPluginTag = 'FileServerPlugin'
export const fileServerUserTag = 'FileServerUser'
export const infoTag = 'AppInfo'
export const logLevelTag = 'LogLevel'
export const restorePointTag = 'RestorePoint'
export const settingsTag = 'Settings'
export const teamTag = 'Team'
export const videoSourceTag = 'VideoSource'
export const vpnStatusTag = 'VPN'

export const tagTypes = [
    artworkTag,
    eventTag,
    competitionTag,
    dataSourceTag,
    dataSourcePluginTag,
    fileServerPluginTag,
    fileServerUserTag,
    infoTag,
    logLevelTag,
    restorePointTag,
    settingsTag,
    teamTag,
    videoSourceTag,
    vpnStatusTag,
]

const SAFE_METHODS = [
    'GET',
    'HEAD',
    'OPTIONS',
    'TRACE'
]


export const apiSlice = createApi({
    baseQuery: fetchBaseQuery({
        baseUrl,
        credentials: 'include',
        prepareHeaders: (headers, {arg, getState}) => {

            // extract request method
            const method = (
                typeof arg === 'string' ? 'GET' : arg.method ?? 'GET'
            ).toUpperCase()

            // CSRF-protected HTTP methods
            if (!SAFE_METHODS.includes(method)) {
                const {security} = getState()
                const {csrfData: data} = security

                if (data?.headerName && data?.token)
                    headers.set(data.headerName, data.token)
            }

            return headers
        },
    }),
    tagTypes,
    endpoints: (builder) => ({
        getServerInfo: builder.query({
            query: (url) => ({
                url,
                headers: JsonHeaders,
            }),
        }),
    })
})

export const {
    useLazyGetServerInfoQuery
} = apiSlice