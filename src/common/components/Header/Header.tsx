import {baseApi} from '@/app/baseApi'
import {NavButton} from '@/common/components'
import {AUTH_TOKEN, REFRESH_TOKEN} from '@/common/constants'
import {useAppDispatch, useAppSelector} from '@/common/hooks'
import {Path} from '@/common/routing'
import {containerSx} from '@/common/styles'
import {useLogoutMutation, useMeQuery} from '@/features/auth/api/authApi'
import {LinearProgress} from '@mui/material'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import AppBar from '@mui/material/AppBar'
import IconButton from '@mui/material/IconButton'
import Switch from '@mui/material/Switch'
import {changeThemeModeAC, selectIsLoggedIn, selectStatus, selectThemeMode, setIsLoggedInAC} from '@/app/app-slice.ts'
import {Link} from 'react-router'
import HomeIcon from '@mui/icons-material/Home'

export const Header = () => {
    const [logout] = useLogoutMutation()
    const {data} = useMeQuery()

    const themeMode = useAppSelector(selectThemeMode)
    const status = useAppSelector(selectStatus)
    const isLoggedIn = useAppSelector(selectIsLoggedIn)

    const dispatch = useAppDispatch()

    const changeMode = () => {
        dispatch(changeThemeModeAC({themeMode: themeMode === 'light' ? 'dark' : 'light'}))
    }

    const logoutHandler = () => {
        logout()
            .then((res) => {
                if (!res.error) {
                    dispatch(setIsLoggedInAC({isLoggedIn: false}))
                    localStorage.removeItem(AUTH_TOKEN)
                    localStorage.removeItem(REFRESH_TOKEN)
                }
            })
            .then(() => {
                dispatch(baseApi.util.invalidateTags(['Todolist', 'Task']))
            })
    }

    return (
        <AppBar position="static" sx={{mb: '30px'}} enableColorOnDark={false}>
            <Toolbar>
                <Container maxWidth={'lg'} sx={containerSx}>
                    <IconButton component={Link} to={Path.Main}>
                        <HomeIcon color="inherit" fontSize="medium"/>
                    </IconButton>
                    <div>
                        {isLoggedIn && <span>{data?.login}</span>}
                        <NavButton component={Link} to={Path.Faq}>
                            FAQ
                        </NavButton>
                        {isLoggedIn && <NavButton onClick={logoutHandler}>Sign out</NavButton>}
                        <Switch color={'default'} onChange={changeMode}/>
                    </div>
                </Container>
            </Toolbar>
            {status === 'loading' && <LinearProgress/>}
        </AppBar>
    )
}
