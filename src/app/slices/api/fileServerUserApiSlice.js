import {apiSlice, fileServerUserTag} from "./apiSlice";
import store from "../../store";
import {fileServerUserSlice, userAdapter} from "../fileServerUserSlice";
import {JsonHeaders} from "../../constants";

export const fileServerUserApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getFileServerUsers: builder.query({
            query: (pluginId) => `/admin/file-servers/users/of-server/${pluginId}`,
            providesTags: [fileServerUserTag],
            transformResponse: (response) => {
                let {_embedded} = response
                if (_embedded) {
                    let {users} = _embedded
                    store.dispatch(fileServerUserSlice.actions.usersLoaded(users))
                    return userAdapter.setAll(userAdapter.getInitialState(), users)
                }
            }
        }),
        getUser: builder.query({
            query: userId => `/admin/file-servers/users/user/${userId}`,
            providesTags: (result, error, arg) => [{type: fileServerUserTag, id: arg}],
            transformResponse: (response) => {
                let {_embedded} = response
                if (_embedded) {
                    let {user} = _embedded
                    store.dispatch(fileServerUserSlice.actions.userLoaded(user))
                    return userAdapter.setOne(userAdapter.getInitialState(), user)
                }
            }
        }),
        loginUser: builder.mutation({
            query: user => ({
                url: `/admin/file-servers/users/login`,
                method: 'POST',
                headers: JsonHeaders,
                body: user,
            }),
            invalidatesTags: [fileServerUserTag],
            transformResponse: (response) => {
                store.dispatch(fileServerUserSlice.actions.userUpdated(response))
                return response
            }
        }),
        uploadCredentials: builder.mutation({
            query: (body) => ({
                url: `/admin/file-servers/users/user/login-with-cookies`,
                method: 'POST',
                body,
            }),
            invalidatesTags: [fileServerUserTag],
        }),
        logoutUser: builder.mutation({
            query: userId => ({
                url: `/admin/file-servers/users/user/${userId}/logout`,
                method: 'POST',
                headers: JsonHeaders,
            }),
            invalidatesTags: [fileServerUserTag],
            transformResponse: (response) => {
                store.dispatch(fileServerUserSlice.actions.userUpdated(response))
                return response
            }
        }),
        reloginUser: builder.mutation({
            query: (userId) => ({
                url: `/admin/file-servers/users/user/${userId}/relogin`,
                method: 'POST',
                headers: JsonHeaders,
            }),
            invalidatesTags: [fileServerUserTag],
        }),
        deleteUser: builder.mutation({
            query: (userId) => ({
                url: `/admin/file-servers/users/user/${userId}/delete`,
                method: 'DELETE',
                headers: JsonHeaders,
            }),
            invalidatesTags: [fileServerUserTag],
            transformResponse: (response, meta, arg) => {
                if (response === arg) {
                    store.dispatch(fileServerUserSlice.actions.userDeleted(response))
                }
                return response
            }
        }),
        getUserBandwidth: builder.query({
            query: userId => `/admin/file-servers/users/user/${userId}/bandwidth`,
        }),
    })
})

export const {
    useGetFileServerUsersQuery,
    useLoginUserMutation,
    useUploadCredentialsMutation,
    useLogoutUserMutation,
    useReloginUserMutation,
    useDeleteUserMutation,
    useGetUserBandwidthQuery,
} = fileServerUserApiSlice
