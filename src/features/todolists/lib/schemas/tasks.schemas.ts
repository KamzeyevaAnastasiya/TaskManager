import {TaskPriority, TaskStatus} from '@/common/enums'
import {z} from 'zod'

export const domainTaskSchema = z.object({
    id: z.string(),
    todolistId: z.string(),
    title: z.string(),
    description: z.string().nullish(),
    status: z.enum(TaskStatus),
    priority: z.enum(TaskPriority),
    startDate: z.iso.datetime().nullable(),
    deadline: z.iso.datetime().nullable(),
    order: z.int(),
    addedAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
})

const taskImageSchema = z.object({
    type: z.string(),
    width: z.number(),
    height: z.number(),
    fileSize: z.number(),
    url: z.string(),
})

const taskAttachmentSchema = z.object({
    id: z.string(),
    url: z.string(),
    contentType: z.string(),
    originalName: z.string(),
    fileSize: z.number(),
    isImage: z.boolean(),
    addedAt: z.iso.datetime(),
    images: z.array(taskImageSchema),
})

export const taskAttributesSchema = z.object({
    title: z.string(),
    description: z.string().nullish(),
    status: z.enum(TaskStatus),
    priority: z.enum(TaskPriority),
    startDate: z.iso.datetime().nullable(),
    deadline: z.iso.datetime().nullable(),
    order: z.int(),
    addedAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    attachments: z.array(taskAttachmentSchema),
})

export const taskResourceSchema = z.object({
    id: z.string(),
    type: z.literal('tasks'),
    attributes: taskAttributesSchema,
    relationships: z.object({
        board: z.object({
            data: z.object({
                id: z.string(),
                type: z.literal('boards'),
            }),
        }),
    }),
})

export const getTasksResponseSchema = z.object({
    data: z.array(taskResourceSchema),
    included: z.array(
        z.object({
            id: z.string(),
            type: z.literal('boards'),
            attributes: z.object({
                title: z.string(),
            }),
        }),
    ),
    meta: z.object({
        page: z.number(),
        pageSize: z.number(),
        totalCount: z.number(),
        pagesCount: z.number(),
    }),
})

export const defaultTaskResponseSchema = z.object({
    data: taskResourceSchema,
})

export const taskMutationResponseSchema = z.object({
    data: taskResourceSchema,
    included: z.array(
        z.object({
            id: z.string(),
            type: z.literal('boards'),
            attributes: z.object({
                title: z.string(),
            }),
        }),
    ),
})