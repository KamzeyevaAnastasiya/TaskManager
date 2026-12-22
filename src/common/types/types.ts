export type BaseResponse<T> = {
    data: T
}

export type ApiResource<A, R extends object = {}> = {
    id: string
    type: string
    attributes: A
} & R

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'