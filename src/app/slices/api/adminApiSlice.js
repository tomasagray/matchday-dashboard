import {apiSlice, infoTag, logLevelTag, restorePointTag, settingsTag, tagTypes} from "./apiSlice";
import {JsonHeaders} from "../../constants";

export const adminApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => {
        return ({
            fetchSettings: builder.query({
                query: () => '/admin/settings',
                transformResponse: (response) => response['settings'],
                providesTags: [settingsTag],
            }),
            updateSettings: builder.mutation({
                query: (settings) => ({
                    url: '/admin/settings',
                    method: 'PATCH',
                    headers: JsonHeaders,
                    body: settings,
                }),
                invalidatesTags: [settingsTag],
            }),
            appInfo: builder.query({
                query: () => '/info',
                providesTags: [infoTag],
            }),
            generateSanityReport: builder.mutation({
                query: () => ({
                    url: '/admin/sanity-report/generate/json',
                    method: 'GET',
                }),
            }),
            attemptAutoHeal: builder.mutation({
                query: (reportId) => ({
                    url: `/admin/sanity-report/auto-heal?reportId=${reportId}`,
                    method: 'POST',
                    headers: JsonHeaders,
                })
            }),
            getAllRestorePoints: builder.query({
                query: () => '/admin/system/restore-points/all',
                transformResponse: response => {
                    let {_embedded: embedded} = response
                    if (embedded) {
                        let {restore_points} = embedded
                        return restore_points
                    }
                    return []
                },
                providesTags: [restorePointTag],
            }),
            createRestorePoint: builder.mutation({
                query: () => ({
                    url: '/admin/system/restore-points/create',
                    method: 'POST'
                }),
                invalidatesTags: [restorePointTag],
            }),
            restoreSystem: builder.mutation({
                query: (restorePointId) => ({
                    url: '/admin/system/restore-points/restore',
                    method: 'POST',
                    body: JSON.stringify(restorePointId),
                    headers: JsonHeaders,
                }),
                invalidatesTags: [restorePointTag],
            }),
            deleteRestorePoint: builder.mutation({
                query: (restorePointId) => ({
                    url: `/admin/system/restore-points/${restorePointId}`,
                    method: 'DELETE',
                }),
                invalidatesTags: [restorePointTag],
            }),
            dehydrateSystem: builder.query({
                query: () => '/admin/system/dehydration'
            }),
            rehydrateSystem: builder.mutation({
                query: (systemImage) => ({
                    url: '/admin/system/rehydration',
                    method: 'POST',
                    headers: JsonHeaders,
                    body: systemImage,
                }),
                invalidatesTags: [tagTypes],  // all tags
            }),
            getSupportedLogLevels: builder.query({
                query: () => '/admin/logging/supported-levels'
            }),
            getLogLevel: builder.query({
                query: () => '/admin/logging/level',
                providesTags: [logLevelTag],
            }),
            setLogLevel: builder.mutation({
                query: (level) => ({
                    url: '/admin/logging/level',
                    method: 'PATCH',
                    headers: JsonHeaders,
                    body: level,
                }),
                invalidatesTags: [logLevelTag],
            }),
        })
    }
})

export const {
    useFetchSettingsQuery,
    useUpdateSettingsMutation,
    useAppInfoQuery,
    useGenerateSanityReportMutation,
    useAttemptAutoHealMutation,
    useGetAllRestorePointsQuery,
    useCreateRestorePointMutation,
    useRestoreSystemMutation,
    useDeleteRestorePointMutation,
    useLazyDehydrateSystemQuery,
    useRehydrateSystemMutation,
    useGetSupportedLogLevelsQuery,
    useGetLogLevelQuery,
    useSetLogLevelMutation,
} = adminApiSlice