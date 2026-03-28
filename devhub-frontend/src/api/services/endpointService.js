import api from '../axios'

export const endpointService = {
    getEndpoints: async (collectionId) => {
        const response = await api.get(
            `/api/collections/${collectionId}/endpoints`)
        return response.data
    },
    createEndpoint: async (collectionId, teamId, data) => {
        const response = await api.post(
            `/api/collections/${collectionId}/endpoints?teamId=${teamId}`,
            data)
        return response.data
    },
    updateEndpoint: async (collectionId, endpointId, teamId, data) => {
        const response = await api.put(
            `/api/collections/${collectionId}/endpoints/${endpointId}?teamId=${teamId}`,
            data)
        return response.data
    },
    deleteEndpoint: async (collectionId, endpointId, teamId) => {
        await api.delete(
            `/api/collections/${collectionId}/endpoints/${endpointId}?teamId=${teamId}`)
    }
}