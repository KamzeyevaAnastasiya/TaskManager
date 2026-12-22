import {baseApi} from '@/app/baseApi'
import {PAGE_SIZE} from '@/common/constants'
import {withZodCatch} from '@/common/utils/withZodCatch'
import type {
    CreateTaskResponse,
    DomainTask,
    GetTasksResponse,
    TasksData,
    UpdateTaskModel
} from '@/features/todolists/api/tasksApi.types'
import {mapTaskResponse, mapTasksResponse} from "@/features/todolists/lib/mappers/tasksApi.mapper";
import {
    getTasksResponseSchema,
    taskMutationResponseSchema
} from '@/features/todolists/lib/schemas'

export const tasksApi = baseApi.injectEndpoints({
    endpoints: (build) => {
        return {
            getTasks: build.query<TasksData, { todolistId: string; params: { pageNumber: number } }>({
                query: ({todolistId, params}) => ({
                    method: 'GET',
                    url: `/boards/${todolistId}/tasks`,
                    params: {...params, pageSize: PAGE_SIZE},
                }),
                ...withZodCatch(getTasksResponseSchema),
                transformResponse: (response: GetTasksResponse, _meta, {todolistId}) =>
                    mapTasksResponse(response, todolistId),
                providesTags: (_res, _err, {todolistId}) => [{type: 'Task', id: todolistId}],
            }),
            createTask: build.mutation<DomainTask, { todolistId: string; title: string }>({
                query: ({todolistId, title}) => ({
                    method: 'POST',
                    url: `/boards/${todolistId}/tasks`,
                    body: {
                        data: {
                            type: 'tasks',
                            attributes: {
                                title,
                            },
                        },
                    },
                }),
                ...withZodCatch(taskMutationResponseSchema),
                transformResponse: (response: CreateTaskResponse, _meta, {todolistId}) =>
                    mapTaskResponse(response, todolistId),
                invalidatesTags: (_res, _err, {todolistId}) => [{type: 'Task', id: todolistId}],
            }),
            deleteTask: build.mutation<void, { todolistId: string; taskId: string }>({
                query: ({todolistId, taskId}) => ({
                    method: 'DELETE',
                    url: `/boards/${todolistId}/tasks/${taskId}`,
                }),
                invalidatesTags: (_res, _err, {todolistId}) => [{type: 'Task', id: todolistId}],
            }),
            updateTask: build.mutation<DomainTask, {
                todolistId: string;
                taskId: string;
                model: UpdateTaskModel
            }>({
                query: ({todolistId, taskId, model}) => ({
                    method: 'PATCH',
                    url: `/boards/${todolistId}/tasks/${taskId}`,
                    body: {
                        data: {
                            type: 'tasks',
                            attributes: model,
                        },
                    },
                }),
                async onQueryStarted({todolistId, taskId, model}, {dispatch, queryFulfilled, getState}) {
                    const cachedArgs = tasksApi.util.selectCachedArgsForQuery(
                        getState(),
                        'getTasks',
                    )

                    const patchResults = cachedArgs
                        .filter((args) => args.todolistId === todolistId)
                        .map(({params}) =>
                            dispatch(
                                tasksApi.util.updateQueryData(
                                    'getTasks',
                                    {todolistId, params},
                                    (state) => {
                                        const task = state.items.find(
                                            (task) => task.id === taskId,
                                        )
                                        if (task) {
                                            Object.assign(task, model)
                                        }
                                    },
                                ),
                            ),
                        )
                    try {
                        await queryFulfilled
                    } catch {
                        patchResults.forEach((patchResult) => {
                            patchResult.undo()
                        })
                    }
                },
                ...withZodCatch(taskMutationResponseSchema),
                transformResponse: (
                    response: CreateTaskResponse,
                    _meta,
                    {todolistId},
                ) => mapTaskResponse(response, todolistId),
                invalidatesTags: (_res, _err, {todolistId}) => [{type: 'Task', id: todolistId}],
            }),
            reorderTask: build.mutation<
                void,
                { todolistId: string; taskId: string; putAfterItemId: string | null; pageNumber: number }
            >({
                query: ({todolistId, taskId, putAfterItemId}) => ({
                    method: 'PUT',
                    url: `/boards/${todolistId}/tasks/${taskId}/reorder`,
                    body: {putAfterItemId},
                }),
                async onQueryStarted(
                    {todolistId, taskId, putAfterItemId, pageNumber},
                    {dispatch, queryFulfilled},
                ) {

                    const patchResult = dispatch(
                        tasksApi.util.updateQueryData(
                            'getTasks',
                            {
                                todolistId,
                                params: {pageNumber},
                            },
                            (state) => {
                                const oldIndex = state.items.findIndex(
                                    (task) => task.id === taskId,
                                )
                                if (oldIndex === -1) return
                                const [movedTask] = state.items.splice(oldIndex, 1)
                                if (!putAfterItemId) {
                                    state.items.unshift(movedTask)
                                    return
                                }
                                const afterIndex = state.items.findIndex(
                                    (task) => task.id === putAfterItemId,
                                )
                                if (afterIndex === -1) {
                                    state.items.splice(oldIndex, 0, movedTask)
                                    return
                                }
                                state.items.splice(afterIndex + 1, 0, movedTask)
                            },
                        ),
                    )
                    try {
                        await queryFulfilled
                    } catch {
                        patchResult.undo()
                    }
                },
                invalidatesTags: (_res, _err, {todolistId}) => [{type: 'Task', id: todolistId}],
            }),
        }
    },
})

export const {
    useGetTasksQuery,
    useCreateTaskMutation,
    useDeleteTaskMutation,
    useUpdateTaskMutation,
    useReorderTaskMutation,
} = tasksApi
