import {TaskPriority, TaskStatus} from '@/common/enums'
import {domainTaskSchema, getTasksResponseSchema, taskResourceSchema} from '@/features/todolists/lib/schemas'
import {z} from 'zod'

export type DomainTask = z.infer<typeof domainTaskSchema>

export type TaskAttributes = z.infer<typeof taskResourceSchema>['attributes']

export type TaskResource = z.infer<typeof taskResourceSchema>

export type GetTasksResponse = z.infer<typeof getTasksResponseSchema>

export type CreateTaskResponse = {
    data: TaskResource
}

export type TasksData = {
    items: DomainTask[]
    totalCount: number
}

export type UpdateTaskModel = {
    title?: string
    description?: string | null
    status?: TaskStatus
    priority?: TaskPriority
    startDate?: string | null
    deadline?: string | null
}