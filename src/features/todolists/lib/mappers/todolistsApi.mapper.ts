import type {DomainTodolist} from '@/features/todolists/lib/types'
import type {z} from 'zod'
import {boardSchema} from '@/features/todolists/lib/schemas'

type Board = z.infer<typeof boardSchema>

export const mapBoardToTodolist = (board: Board): DomainTodolist => ({
    id: board.id,
    title: board.attributes.title,
    addedDate: board.attributes.addedAt,
    order: board.attributes.order,
    filter: 'All',
    entityStatus: 'idle',
})