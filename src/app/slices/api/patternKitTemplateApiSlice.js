import {apiSlice} from "./apiSlice";

export const patternKitTemplateApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => {
        return {
            getAllTemplates: builder.query({
                query: () => '/admin/data-sources/pattern-kit-templates',
                transformResponse(result) {
                    let {_embedded: embedded} = result
                    let {templates} = embedded
                    return templates
                }
            }),
            getTemplateForType: builder.query({
                query: (type) => `/admin/data-sources/pattern-kit-templates/type/${type}`,
            })
        }
    }
})

export const {
    useGetAllTemplatesQuery,
    useGetTemplateForTypeQuery
} = patternKitTemplateApiSlice
