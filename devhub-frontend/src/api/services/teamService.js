import api from '../axios'

export const teamService = {
  createTeam: async (data) => {
    const response = await api.post('/api/teams', data)
    return response.data
  },
  getMyTeams: async () => {
    const response = await api.get('/api/teams/my-teams')
    return response.data
  },
  getTeam: async (teamId) => {
    const response = await api.get(`/api/teams/${teamId}`)
    return response.data
  },
  inviteMember: async (teamId, data) => {
    const response = await api.post(
      `/api/teams/${teamId}/invite`, data)
    return response.data
  },
  removeMember: async (teamId, userId) => {
    await api.delete(`/api/teams/${teamId}/members/${userId}`)
  },
  updateMemberRole: async (teamId, userId, role) => {
    const response = await api.patch(
      `/api/teams/${teamId}/members/${userId}/role?role=${role}`)
    return response.data
  }
}