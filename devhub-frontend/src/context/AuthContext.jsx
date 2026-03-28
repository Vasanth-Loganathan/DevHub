import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../api/services/authService'
import { teamService } from '../api/services/teamService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [currentTeam, setCurrentTeam] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    const savedTeam = localStorage.getItem('currentTeam')
    if (savedUser) setUser(JSON.parse(savedUser))
    if (savedTeam) {
      const team = JSON.parse(savedTeam)
      setCurrentTeam(team)
      setRole(team.role)
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const data = await authService.login({ email, password })
    const userData = { id: data.id, name: data.name, email: data.email }
    setUser(userData)
    try {
      const teams = await teamService.getMyTeams()
      if (teams.length > 0) {
        switchTeam(teams[0], userData)
      }
    } catch (e) {
      console.log('No teams yet')
    }
    return data
  }

  const register = async (name, email, password) => {
    const data = await authService.register({ name, email, password })
    const userData = { id: data.id, name: data.name, email: data.email }
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return data
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    setCurrentTeam(null)
    setRole(null)
  }

  const switchTeam = (team, currentUser = user) => {
    const member = team.members?.find(
      m => m.email === currentUser?.email)
    const memberRole = member?.role || 'DEVELOPER'
    const teamWithRole = { ...team, role: memberRole }
    setCurrentTeam(teamWithRole)
    setRole(memberRole)
    localStorage.setItem('currentTeam',
      JSON.stringify(teamWithRole))
  }

  return (
    <AuthContext.Provider value={{
      user,
      currentTeam,
      role,
      loading,
      login,
      register,
      logout,
      switchTeam,
      isAuthenticated: !!user,        // add this line
      isProjectManager: role === 'PROJECT_MANAGER',
      isDeveloper: role === 'DEVELOPER',
      isViewer: role === 'VIEWER'
    }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)