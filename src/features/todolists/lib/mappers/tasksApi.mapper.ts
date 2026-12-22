import type {
    CreateTaskResponse,
    DomainTask, GetTasksResponse,
    TasksData
} from "@/features/todolists/api/tasksApi.types";

export const mapTaskResponse = (
    response: CreateTaskResponse,
    todolistId: string,
): DomainTask => ({
    id: response.data.id,
    todolistId,
    ...response.data.attributes,
})

export const mapTasksResponse = (
    response: GetTasksResponse,
    todolistId: string,
): TasksData => ({
    items: response.data.map((task) => ({
        id: task.id,
        todolistId,
        ...task.attributes,
    })),
    totalCount: response.meta.totalCount,
})