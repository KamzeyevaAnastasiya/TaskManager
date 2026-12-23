import {PAGE_SIZE} from '@/common/constants'
import {TaskStatus} from '@/common/enums'
import {useGetTasksQuery, useReorderTaskMutation} from '@/features/todolists/api/tasksApi'
import type {DomainTask} from '@/features/todolists/api/tasksApi.types'
import type {DomainTodolist} from '@/features/todolists/lib/types'
import {TasksPagination} from '@/features/todolists/ui/Todolists/TodolistItem/Tasks/TasksPagination/TasksPagination'
import {TasksSkeleton} from '@/features/todolists/ui/Todolists/TodolistItem/Tasks/TasksSkeleton/TasksSkeleton'
import {DragDropProvider, type DragEndEvent} from '@dnd-kit/react'
import {isSortable, useSortable} from '@dnd-kit/react/sortable'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import {TaskItem} from '@/features/todolists/ui/Todolists/TodolistItem/Tasks/Task/TaskItem.tsx'
import {useEffect, useState} from 'react'
import styles from './Tasks.module.css'

type Props = {
    todolist: DomainTodolist
}

const SortableTasks = ({todolist, task, index}: { todolist: DomainTodolist; task: DomainTask; index: number }) => {
    const {ref, isDragging} = useSortable({
        id: task.id,
        index,
    })

    return (
        <Box ref={ref} sx={{opacity: isDragging ? 0.5 : 1, cursor: 'grab'}}>
            <TaskItem task={task} todolist={todolist}/>
        </Box>
    )
}

export const Tasks = ({todolist}: Props) => {
    const {id, filter} = todolist

    const [page, setPage] = useState(1)

    const {data, isLoading} = useGetTasksQuery({todolistId: id, params: {pageNumber: 1}})

    const [reorderTasks] = useReorderTaskMutation()

    const allTasks = data?.items ?? []
    let filteredTasks = allTasks.filter(task => {
        if (filter === 'Active') {
            return task.status === TaskStatus.New
        }
        if (filter === 'Completed') {
            return task.status === TaskStatus.Completed
        }
        return true
    })

    const visibleTasks = filteredTasks.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    useEffect(() => {
        setPage(1)
    }, [filter])

    const handleDragEnd = (event: DragEndEvent) => {
        if (event.canceled) return

        const {source} = event.operation

        if (!isSortable(source)) return

        const {initialIndex, index} = source

        if (initialIndex === index) return

        if (!visibleTasks.length || !data) return

        const activeTask = visibleTasks[initialIndex]

        if (!activeTask) return

        const newVisibleTasks = [...visibleTasks]
        const [movedItem] = newVisibleTasks.splice(initialIndex, 1)
        newVisibleTasks.splice(index, 0, movedItem)

        let putAfterItemId: string | null = null
        if (index > 0) {
            // Перемещение после предыдущей видимой таски
            putAfterItemId = newVisibleTasks[index - 1].id
        } else {
            // Перемещение на первую позицию отфильтрованного списка
            const firstVisibleTask = filteredTasks[0]
            const firstVisibleIndex = allTasks.findIndex(
                (task) => task.id === firstVisibleTask.id,
            )
            if (firstVisibleIndex > 0) {
                // Перед первой видимой таской есть скрытые фильтром таски
                putAfterItemId = allTasks[firstVisibleIndex - 1].id
            }
        }
        reorderTasks({
            todolistId: id,
            taskId: activeTask.id,
            putAfterItemId,
        })
    }

    if (isLoading) {
        return <TasksSkeleton/>
    }

    return (
        <DragDropProvider onDragEnd={handleDragEnd}>
            {filteredTasks.length === 0 ? (
                <span className={styles.span}>Ваш список пуст</span>
            ) : (
                <>
                    <List>
                        {visibleTasks.map((task, index) => (
                            <SortableTasks key={task.id} task={task} todolist={todolist} index={index}/>
                        ))}
                    </List>
                    {filteredTasks.length > PAGE_SIZE && (
                        <TasksPagination totalCount={filteredTasks.length} page={page} setPage={setPage}/>
                    )}
                </>
            )}
        </DragDropProvider>
    )
}
