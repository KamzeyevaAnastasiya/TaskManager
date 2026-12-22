import {selectThemeMode, setIsLoggedInAC} from '@/app/app-slice'
import {AUTH_TOKEN, REFRESH_TOKEN} from '@/common/constants'
import {useAppDispatch, useAppSelector} from '@/common/hooks'
import {getTheme} from '@/common/theme'
import {useLoginMutation} from '@/features/auth/api/authApi'
import type {LoginInputs} from '@/features/auth/api/authApi.types'
import {loginInputsSchema} from '@/features/auth/lib/schemas'
import {zodResolver} from '@hookform/resolvers/zod'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import FormLabel from '@mui/material/FormLabel'
import TextField from '@mui/material/TextField'
import * as React from 'react'
import {Controller, type SubmitHandler, useForm} from 'react-hook-form'
import styles from './Login.module.css'
import {IconButton, InputAdornment} from '@mui/material'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

export const Login = () => {
    const [login] = useLoginMutation()

    const {
        handleSubmit,
        reset,
        control,
        formState: {errors},
    } = useForm<LoginInputs>({
        resolver: zodResolver(loginInputsSchema),
        defaultValues: {login: '', password: '', rememberMe: false},
    })

    const themeMode = useAppSelector(selectThemeMode)

    const theme = getTheme(themeMode)

    const dispatch = useAppDispatch()

    const onSubmit: SubmitHandler<LoginInputs> = async (data) => {
        const res = await login(data)

        if (res.data) {
            localStorage.setItem(AUTH_TOKEN, res.data.accessToken)
            localStorage.setItem(REFRESH_TOKEN, res.data.refreshToken)
            dispatch(setIsLoggedInAC({isLoggedIn: true}))
            reset()
        }
    }

    const [showPassword, setShowPassword] = React.useState(false)

    const handleClickShowPassword = () => setShowPassword((show) => !show)

    const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
    }

    return (
        <Grid container justifyContent={'center'}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <FormControl>
                    <FormLabel>
                        <p>
                            To login get registered
                            <a
                                className={styles.registerLink}
                                style={{color: theme.palette.primary.main}}
                                href="https://apihub.it-incubator.io/ru"
                                target="_blank"
                                rel="noreferrer"
                            >
                                here
                            </a>
                        </p>
                        <p>or use common test account credentials:</p>
                        <p>
                            <b>Login:</b> EnterYourLogin
                        </p>
                        <p>
                            <b>Password:</b> Qwertylogin
                        </p>
                    </FormLabel>
                    <FormGroup>
                        <Controller
                            name="login"
                            control={control}
                            render={({field}) => (
                                <TextField
                                    {...field}
                                    label="Login"
                                    margin="normal"
                                    error={!!errors.login}
                                    helperText={errors.login?.message}
                                />
                            )}
                        />

                        <Controller
                            name="password"
                            control={control}
                            render={({field}) => (
                                <TextField
                                    {...field}
                                    type={showPassword ? 'text' : 'password'}
                                    label="Password"
                                    margin="normal"
                                    error={!!errors.password}
                                    helperText={errors.password?.message}
                                    slotProps={{
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        aria-label="toggle password visibility"
                                                        onClick={handleClickShowPassword}
                                                        onMouseDown={handleMouseDownPassword}
                                                        edge="end"
                                                    >
                                                        {showPassword ? <VisibilityOff/> : <Visibility/>}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                            )}
                        />

                        <FormControlLabel
                            label="Remember me"
                            control={
                                <Controller
                                    name={'rememberMe'}
                                    control={control}
                                    render={({field}) => (
                                        <Checkbox {...field} onChange={(e) => field.onChange(e.target.checked)}
                                                  checked={field.value}/>
                                    )}
                                />
                            }
                        />

                        <Button type="submit" variant="contained" color="primary">
                            Login
                        </Button>
                    </FormGroup>
                </FormControl>
            </form>
        </Grid>
    )
}
