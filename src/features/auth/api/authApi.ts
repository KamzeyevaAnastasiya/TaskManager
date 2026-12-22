import {baseApi} from '@/app/baseApi'
import {REFRESH_TOKEN} from "@/common/constants";
import {withZodCatch} from '@/common/utils/withZodCatch'
import type {LoginInputs, LoginResponse, MeResponse} from '@/features/auth/api/authApi.types'
import {loginResponseSchema, meResponseSchema} from '@/features/auth/lib/schemas'

export const authApi = baseApi.injectEndpoints({
    endpoints: (build) => {
        return {
            me: build.query<MeResponse, void>({
                query: () => ({
                    method: 'GET',
                    url: '/auth/me',
                }),
                ...withZodCatch(meResponseSchema),
            }),
            login: build.mutation<LoginResponse, LoginInputs>({
                query: (body) => ({
                    method: 'POST',
                    url: '/auth/simple/login',
                    body: {...body, accessTokenTTL: body.rememberMe ? "3d" : "30m"},
                }),
                ...withZodCatch(loginResponseSchema),
            }),

            logout: build.mutation<void, void>({
                query: () => ({
                    url: '/auth/simple/logout',
                    method: 'POST',
                    body: {refreshToken: localStorage.getItem(REFRESH_TOKEN)},
                }),
            }),
        }
    },
})

export const {useMeQuery, useLoginMutation, useLogoutMutation} = authApi
