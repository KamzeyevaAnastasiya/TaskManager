import {z} from 'zod'

export const todolistSchema = z.object({
    id: z.string(),
    title: z.string(),
    addedDate: z.iso.datetime(),
    order: z.number(),
})

export const boardSchema = z.object({
    id: z.string(),
    type: z.literal('boards'),
    attributes: z.object({
        title: z.string(),
        addedAt: z.iso.datetime(),
        order: z.number(),
    }),
})

export const boardsResponseSchema = z.object({
    data: boardSchema.array(),
})

export const createTodolistResponseSchema = z.object({
    data: boardSchema,
})