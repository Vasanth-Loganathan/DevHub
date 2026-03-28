import api from '../axios'

export const collectionService = {
    getCollections: async (teamId) => {
        const response = await api.get(
            `/api/teams/${teamId}/collections`)
        return response.data
    },
    createCollection: async (teamId, data) => {
        const response = await api.post(
            `/api/teams/${teamId}/collections`, data)
        return response.data
    },
    updateCollection: async (teamId, collectionId, data) => {
        const response = await api.put(
            `/api/teams/${teamId}/collections/${collectionId}`, data)
        return response.data
    },
    deleteCollection: async (teamId, collectionId) => {
        await api.delete(
            `/api/teams/${teamId}/collections/${collectionId}`)
    }
}