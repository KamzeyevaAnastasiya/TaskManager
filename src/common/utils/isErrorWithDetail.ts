export function isErrorWithMessage(error: unknown): error is { errors: { message: string }[] } {
    return (
        typeof error === 'object' && // Проверяем, что error – это объект
        error != null && // Убеждаемся, что это не null
        'errors' in error && // Проверяем, что у объекта есть свойство 'message'
        Array.isArray(error.errors) // Убеждаемся, что 'errors' это массив
    )
}
