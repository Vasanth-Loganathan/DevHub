import api from '../axios'

export const authService = {
    register: async (data) => {
        const response = await api.post('/api/auth/register', data)
        if (response.data.token) {
            localStorage.setItem('token', response.data.token)
            localStorage.setItem('user', JSON.stringify({
                id: response.data.id,
                name: response.data.name,
                email: response.data.email
            }))
        }
        return response.data
    },
    login: async (data) => {
        const response = await api.post('/api/auth/login', data)
        if (response.data.token) {
            localStorage.setItem('token', response.data.token)
            localStorage.setItem('user', JSON.stringify({
                id: response.data.id,
                name: response.data.name,
                email: response.data.email
            }))
        }
        return response.data
    },
    logout: () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('currentTeam')
    }
}