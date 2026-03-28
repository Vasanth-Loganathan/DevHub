import api from '../axios'

export const environmentService = {
    getEnvironments: async (teamId) => {
        const response = await api.get(
            `/api/teams/${teamId}/environments`)
        return response.data
    },
    getEnvironment: async (teamId, envId, revealSecrets = false) => {
        const response = await api.get(
            `/api/teams/${teamId}/environments/${envId}?revealSecrets=${revealSecrets}`)
        return response.data
    },
    createEnvironment: async (teamId, data) => {
        const response = await api.post(
            `/api/teams/${teamId}/environments`, data)
        return response.data
    },
    deleteEnvironment: async (teamId, envId) => {
        await api.delete(
            `/api/teams/${teamId}/environments/${envId}`)
    },
    addVariable: async (teamId, envId, data) => {
        const response = await api.post(
            `/api/teams/${teamId}/environments/${envId}/variables`, data)
        return response.data
    },
    updateVariable: async (teamId, envId, variableId, data) => {
        const response = await api.put(
            `/api/teams/${teamId}/environments/${envId}/variables/${variableId}`,
            data)
        return response.data
    },
    deleteVariable: async (teamId, envId, variableId) => {
        await api.delete(
            `/api/teams/${teamId}/environments/${envId}/variables/${variableId}`)
    }
}