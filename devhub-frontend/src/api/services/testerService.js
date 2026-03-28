import api from '../axios'

export const testerService = {
    sendRequest: async (data) => {
        const response = await api.post('/api/tester/send', data)
        return response.data
    },
    getLogs: async (endpointId) => {
        const response = await api.get(
            `/api/tester/logs/${endpointId}`)
        return response.data
    },
    getRecentLogs: async (endpointId) => {
        const response = await api.get(
            `/api/tester/logs/${endpointId}/recent`)
        return response.data
    },
    getMyLogs: async () => {
        const response = await api.get('/api/tester/logs/me')
        return response.data
    }
}