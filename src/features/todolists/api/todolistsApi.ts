import {baseApi} from '@/app/baseApi'
import {withZodCatch} from "@/common/utils/withZodCatch";
import type {CreateTodolistResponse} from '@/features/todolists/api/todolistsApi.types'
import {boardsResponseSchema, createTodolistResponseSchema} from '@/features/todolists/lib/schemas'
import {mapBoardToTodolist} from "@/features/todolists/lib/mappers/todolistsApi.mapper";
import type {DomainTodolist} from '@/features/todolists/lib/types'
import {z} from "zod";

export const todolistsApi = baseApi.injectEndpoints({
    endpoints: (build) => {
        return {
            getTodolists: build.query<DomainTodolist[], void>({
                query: () => ({
                    method: 'GET',
                    url: '/boards/my',
                }),
                transformResponse: (response: z.infer<typeof boardsResponseSchema>): DomainTodolist[] =>
                    response.data.map(mapBoardToTodolist),
                ...withZodCatch(boardsResponseSchema),
                providesTags: ['Todolist'],
            }),
            createTodolist: build.mutation<DomainTodolist, string>({
                query: (title) => ({
                    method: 'POST',
                    url: '/boards',
                    body: {
                        data: {
                            type: 'boards',
                            attributes: {
                                title,
                                description: '',
                            },
                        },
                    },
                }),
                transformResponse: (response: CreateTodolistResponse): DomainTodolist =>
                    mapBoardToTodolist(response.data),
                ...withZodCatch(createTodolistResponseSchema),
                invalidatesTags: ['Todolist'],
            }),
            deleteTodolist: build.mutation<void, string>({
                query: (id) => ({
                    method: 'DELETE',
                    url: `/boards/${id}`,
                }),
                async onQueryStarted(id: string, {dispatch, queryFulfilled}) {
                    const patchResult = dispatch(
                        todolistsApi.util.updateQueryData('getTodolists', undefined, (state) => {
                            const index = state.findIndex((todolist) => todolist.id === id)
                            if (index !== -1) {
                                state.splice(index, 1)
                            }
                        }),
                    )
                    try {
                        await queryFulfilled
                    } catch {
                        patchResult.undo()
                    }
                },
                invalidatesTags: ['Todolist'],
            }),
            updateTodolistTitle: build.mutation<void, { id: string; title: string }>({
                query: ({id, title}) => ({
                    method: 'PATCH',
                    url: `/boards/${id}`,
                    body: {
                        data: {
                            type: 'boards',
                            attributes: {
                                title,
                            },
                        },
                    },
                }),
                invalidatesTags: ['Todolist'],
            }),
            reorderTodolist: build.mutation<void, { id: string; putAfterItemId: string | null }>({
                query: ({id, putAfterItemId}) => ({
                    method: 'PUT',
                    url: `/boards/${id}/reorder`,
                    body: {putAfterItemId},
                }),
                async onQueryStarted({id, putAfterItemId}, {dispatch, queryFulfilled}) {
                    const patchResult = dispatch(
                        todolistsApi.util.updateQueryData('getTodolists', undefined, (state) => {
                            const oldIndex = state.findIndex((t) => t.id === id)
                            if (oldIndex === -1) return
                            const [movedItem] = state.splice(oldIndex, 1)
                            if (!putAfterItemId) {
                                state.unshift(movedItem)
                                return
                            }
                            const afterIndex = state.findIndex((t) => t.id === putAfterItemId)
                            if (afterIndex === -1) {
                                state.splice(oldIndex, 0, movedItem)
                                return
                            }
                            state.splice(afterIndex + 1, 0, movedItem)
                        }),
                    )
                    try {
                        await queryFulfilled
                    } catch {
                        patchResult.undo()
                    }
                },
                invalidatesTags: ['Todolist'],
            }),
        }
    },
})

export const {
    useGetTodolistsQuery,
    useCreateTodolistMutation,
    useDeleteTodolistMutation,
    useUpdateTodolistTitleMutation,
    useReorderTodolistMutation,
} = todolistsApi
