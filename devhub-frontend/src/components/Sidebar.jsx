import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { teamService } from '../api/services/teamService'
import { RoleBadge } from './Badge'
import {
  LayoutDashboard, FolderOpen, FlaskConical, History, Bug, Server,
  Users, ChevronDown, Check, Plus, LogOut, Settings, Menu, X, Zap
} from 'lucide-react'
import Modal from './Modal'
import { toast } from 'sonner'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/collections', label: 'API Collections', icon: FolderOpen },
  { to: '/tester', label: 'API Tester', icon: FlaskConical },
  { to: '/request-logs', label: 'Request Logs', icon: History },
  { to: '/bugs', label: 'Bug Tracker', icon: Bug },
  { to: '/environments', label: 'Environments', icon: Server },
  { to: '/team', label: 'Team', icon: Users },
]

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const { user, currentTeam, switchTeam, logout, role } = useAuth()
  const navigate = useNavigate()
  const [teams, setTeams] = useState([])
  const [teamDropdownOpen, setTeamDropdownOpen] = useState(false)
  const [createTeamOpen, setCreateTeamOpen] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [newTeamDesc, setNewTeamDesc] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchTeams()
  }, [])

  const fetchTeams = async () => {
    try {
      const data = await teamService.getMyTeams()
      setTeams(data)
    } catch (err) {
      console.error('Failed to fetch teams', err)
    }
  }

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) return
    setCreating(true)
    try {
      const created = await teamService.createTeam({
        name: newTeamName,
        description: newTeamDesc
      })
      setTeams([...teams, created])
      switchTeam(created)
      toast.success('Team created successfully')
      setCreateTeamOpen(false)
      setNewTeamName('')
      setNewTeamDesc('')
    } catch (err) {
      toast.error('Failed to create team')
    } finally {
      setCreating(false)
    }
  }

  const handleSwitchTeam = async (team) => {
    try {
      const fullTeam = await teamService.getTeam(team.id)
      switchTeam(fullTeam)
      setTeamDropdownOpen(false)
    } catch (err) {
      toast.error('Failed to switch team')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userInitial = user?.name?.charAt(0).toUpperCase() || '?'

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-400">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5
                      border-b border-slate-700/50">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg
                        flex items-center justify-center">
          <Zap size={18} className="text-white" />
        </div>
        <span className="text-white font-semibold text-lg
                         tracking-tight">
          DevHub
        </span>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto text-slate-400
                       hover:text-white lg:hidden">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Team Switcher */}
      <div className="px-3 py-3 border-b border-slate-700/50">
        <div className="relative">
          <button
            onClick={() => setTeamDropdownOpen(!teamDropdownOpen)}
            className="w-full flex items-center justify-between
                       px-3 py-2 rounded-lg hover:bg-slate-800
                       transition-colors text-sm">
            <span className="text-white font-medium truncate">
              {currentTeam?.name || 'Select Team'}
            </span>
            <ChevronDown size={16}
              className={`transition-transform
                ${teamDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          {teamDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-1
                            bg-slate-800 rounded-lg border
                            border-slate-700 shadow-xl z-50
                            overflow-hidden">
              {teams.map(team => (
                <button
                  key={team.id}
                  onClick={() => handleSwitchTeam(team)}
                  className="w-full flex items-center gap-2
                             px-3 py-2.5 hover:bg-slate-700
                             transition-colors text-left">
                  <span className="text-sm text-white flex-1">
                    {team.name}
                  </span>
                  {team.id === currentTeam?.id && (
                    <Check size={14} className="text-indigo-400" />
                  )}
                </button>
              ))}
              <button
                onClick={() => {
                  setTeamDropdownOpen(false)
                  setCreateTeamOpen(true)
                }}
                className="w-full flex items-center gap-2
                           px-3 py-2.5 hover:bg-slate-700
                           transition-colors border-t
                           border-slate-700 text-indigo-400">
                <Plus size={14} />
                <span className="text-sm">Create New Team</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg
               text-sm font-medium transition-colors ${isActive
                ? 'text-white bg-slate-800 border-l-2 border-indigo-500 -ml-px'
                : 'hover:bg-slate-800 hover:text-white'
              }`
            }>
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600
                          flex items-center justify-center
                          text-white text-xs font-semibold
                          flex-shrink-0">
            {userInitial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 mt-2 px-2">
          <button
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center
                       gap-1.5 py-1.5 rounded-lg
                       hover:bg-slate-800 text-xs text-red-400
                       transition-colors">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {/* Create Team Modal */}
      <Modal isOpen={createTeamOpen}
        onClose={() => setCreateTeamOpen(false)}
        title="Create New Team">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Team Name
            </label>
            <input
              className="input-field"
              placeholder="e.g. Team Gamma"
              value={newTeamName}
              onChange={e => setNewTeamName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Description (optional)
            </label>
            <input
              className="input-field"
              placeholder="What does this team work on?"
              value={newTeamDesc}
              onChange={e => setNewTeamDesc(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setCreateTeamOpen(false)}
              className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleCreateTeam}
              disabled={creating}
              className="btn-primary">
              {creating ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64
                        lg:fixed lg:inset-y-0 z-40">
        {sidebarContent}
      </aside>
      {/* Mobile */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
