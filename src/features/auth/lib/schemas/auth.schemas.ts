import {z} from 'zod'

export const loginInputsSchema = z.object({
    login: z.string().min(1, {error: 'Login is required'}),
    password: z
        .string()
        .min(1, {error: 'Password is required'})
        .min(3, {error: 'Password must be at least 3 characters long'}),
    rememberMe: z.boolean().optional(),
})

export const loginResponseSchema = z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
})

export const meResponseSchema = z.object({
    userId: z.string(),
    login: z.string(),
})

