import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react'

import api, { TOKEN_KEY } from '../services/api'
import AuthContext from './authContext'

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() =>
        localStorage.getItem(TOKEN_KEY)
    )
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(
        () => Boolean(localStorage.getItem(TOKEN_KEY))
    )

    useEffect(() => {
        if (!token) {
            return
        }

        let active = true

        api.get('/auth/me')
            .then((response) => {
                if (active) {
                    setUser(response.data?.data?.user ?? null)
                }
            })
            .catch(() => {
                if (active) {
                    localStorage.removeItem(TOKEN_KEY)
                    setToken(null)
                    setUser(null)
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false)
                }
            })

        return () => {
            active = false
        }
    }, [token])

    const login = useCallback(async (username, password) => {
        const response = await api.post('/auth/login', {
            username,
            password,
        })

        const data = response.data?.data

        localStorage.setItem(TOKEN_KEY, data.token)
        setToken(data.token)
        setUser(data.user)
        setLoading(false)

        return data.user
    }, [])

    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout')
        } catch {
            // The token may already be invalid; clear locally anyway.
        }

        localStorage.removeItem(TOKEN_KEY)
        setToken(null)
        setUser(null)
    }, [])

    const updateProfile = useCallback(async (payload) => {
        const response = await api.put('/auth/profile', payload)
        const updatedUser = response.data?.data?.user ?? null

        setUser(updatedUser)

        return updatedUser
    }, [])

    const can = useCallback(
        (permission) => {
            if (!user) {
                return false
            }

            if (user.role?.is_full_access) {
                return true
            }

            return (user.permissions || []).includes(permission)
        },
        [user]
    )

    const value = useMemo(
        () => ({
            token,
            user,
            loading,
            login,
            logout,
            updateProfile,
            can,
        }),
        [token, user, loading, login, logout, updateProfile, can]
    )

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}
