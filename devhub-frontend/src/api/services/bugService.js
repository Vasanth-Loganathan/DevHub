import api from '../axios'

export const bugService = {
    getBugs: async (teamId, status = null, severity = null) => {
        let url = `/api/teams/${teamId}/bugs`
        if (status) url += `?status=${status}`
        else if (severity) url += `?severity=${severity}`
        const response = await api.get(url)
        return response.data
    },
    createBug: async (teamId, data) => {
        const response = await api.post(
            `/api/teams/${teamId}/bugs`, data)
        return response.data
    },
    updateBug: async (teamId, bugId, data) => {
        const response = await api.put(
            `/api/teams/${teamId}/bugs/${bugId}`, data)
        return response.data
    },
    updateBugStatus: async (teamId, bugId, status) => {
        const response = await api.patch(
            `/api/teams/${teamId}/bugs/${bugId}/status?status=${status}`)
        return response.data
    },
    deleteBug: async (teamId, bugId) => {
        await api.delete(`/api/teams/${teamId}/bugs/${bugId}`)
    }
}