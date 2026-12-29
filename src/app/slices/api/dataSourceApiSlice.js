import {apiSlice, dataSourceTag} from "./apiSlice";
import store from "../../store";
import {JsonHeaders} from "../../constants";
import {allDataSourcesLoaded, dataSourceAdapter, dataSourcesLoaded} from "../dataSourceSlice";

let initialState = dataSourceAdapter.getInitialState()

export const dataSourceApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => {
        return {
            getAllDataSources: builder.query({
                query: () => '/admin/data-sources',
                transformResponse: (response) => {
                    let {_embedded} = response
                    let {data_source} = _embedded
                    store.dispatch(allDataSourcesLoaded(data_source))
                    return dataSourceAdapter.setAll(initialState, data_source)
                },
                providesTags: [dataSourceTag],
            }),
            getDataSourcesForPlugin: builder.query({
                query: (pluginId) => ({url: `/admin/data-sources/for-plugin/${pluginId}`}),
                transformResponse: (response) => {
                    let {_embedded} = response
                    if (_embedded) {
                        let {data_source: dataSources} = _embedded
                        if (dataSources !== null) {
                            store.dispatch(dataSourcesLoaded(dataSources))
                            return dataSourceAdapter.setMany(initialState, dataSources)
                        }
                    }
                },
                providesTags: [dataSourceTag],
            }),
            addDataSource: builder.mutation({
                query: (dataSource) => ({
                    url: '/admin/data-sources/data-source',
                    method: 'POST',
                    headers: JsonHeaders,
                    body: dataSource,
                }),
                invalidatesTags: [dataSourceTag],
            }),
            updateDataSource: builder.mutation({
                query: dataSource => ({
                    url: `/admin/data-sources/data-source`,
                    method: 'PATCH',
                    headers: JsonHeaders,
                    body: dataSource,
                }),
                invalidatesTags: (result, error, arg) => [
                    {type: dataSourceTag, id: arg.dataSourceId}
                ]
            }),
            deleteDataSource: builder.mutation({
                query: dataSourceId => ({
                    url: `/admin/data-sources/data-source/${dataSourceId}`,
                    method: 'DELETE',
                }),
                invalidatesTags: [dataSourceTag]
            }),
            toggleDataSource: builder.mutation({
                query: q => ({
                    url: `/admin/data-sources/data-source/${q.id}/status?enabled=${q.enabled}`,
                    method: 'PATCH',
                }),
                invalidatesTags: [dataSourceTag]
            }),
            toggleFlared: builder.mutation({
                query: q => ({
                    url: `/admin/data-sources/data-source/${q.id}/use-flaresolverr?enabled=${q.flared}`,
                    method: 'POST',
                }),
                invalidatesTags: [dataSourceTag]
            }),
        }
    }
})

export const {
    useGetDataSourcesForPluginQuery,
    useAddDataSourceMutation,
    useUpdateDataSourceMutation,
    useDeleteDataSourceMutation,
    useToggleDataSourceMutation,
    useToggleFlaredMutation,
} = dataSourceApiSlice
