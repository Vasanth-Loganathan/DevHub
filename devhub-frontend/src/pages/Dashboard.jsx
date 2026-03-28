import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { collectionService } from '../api/services/collectionService'
import { bugService } from '../api/services/bugService'
import { teamService } from '../api/services/teamService'
import { environmentService } from '../api/services/environmentService'
import { MethodBadge, SeverityBadge, StatusBadge } from '../components/Badge'
import Modal from '../components/Modal'
import {
  FolderOpen, Bug, Users,
  Server, Plus, AlertCircle, UserPlus, Zap
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export default function Dashboard() {
  const { user, role, currentTeam, switchTeam } = useAuth()
  const navigate = useNavigate()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning'
    : hour < 17 ? 'Good afternoon' : 'Good evening'

  const [collections, setCollections] = useState([])
  const [bugs, setBugs] = useState([])
  const [members, setMembers] = useState([])
  const [environments, setEnvironments] = useState([])
  const [loading, setLoading] = useState(true)

  // Create team state
  const [createTeamOpen, setCreateTeamOpen] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [newTeamDesc, setNewTeamDesc] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (!currentTeam?.id) {
      setLoading(false)
      return
    }
    const fetchAll = async () => {
      try {
        const [cols, bugsData, teamData, envs] = await Promise.all([
          collectionService.getCollections(currentTeam.id),
          bugService.getBugs(currentTeam.id),
          teamService.getTeam(currentTeam.id),
          environmentService.getEnvironments(currentTeam.id)
        ])
        setCollections(cols)
        setBugs(bugsData)
        setMembers(teamData.members || [])
        setEnvironments(envs)
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [currentTeam])

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) return
    setCreating(true)
    try {
      const created = await teamService.createTeam({
        name: newTeamName,
        description: newTeamDesc
      })
      switchTeam(created)
      toast.success('Team created successfully!')
      setCreateTeamOpen(false)
      setNewTeamName('')
      setNewTeamDesc('')
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to create team'
      )
    } finally {
      setCreating(false)
    }
  }

  const openBugs = bugs.filter(b => b.status === 'OPEN').length

  const stats = [
    {
      label: 'API Collections',
      value: collections.length,
      icon: FolderOpen,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'Open Bugs',
      value: openBugs,
      icon: Bug,
      color: 'bg-red-50 text-red-600'
    },
    {
      label: 'Team Members',
      value: members.length,
      icon: Users,
      color: 'bg-purple-50 text-purple-600'
    },
    {
      label: 'Environments',
      value: environments.length,
      icon: Server,
      color: 'bg-green-50 text-green-600'
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="w-8 h-8 border-4 border-indigo-600
                         border-t-transparent rounded-full
                         animate-spin" />
      </div>
    )
  }

  if (!currentTeam) {
    return (
      <div className="flex flex-col items-center
                      justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 bg-indigo-100 rounded-2xl
                        flex items-center justify-center">
          <Zap size={32} className="text-indigo-600" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome to DevHub, {user?.name?.split(' ')[0]}!
          </h2>
          <p className="text-gray-500 max-w-md">
            Create your first team to start managing APIs,
            tracking bugs, and collaborating with your developers.
          </p>
        </div>
        <button
          onClick={() => setCreateTeamOpen(true)}
          className="btn-primary flex items-center gap-2 text-base
                     px-6 py-3">
          <Plus size={20} /> Create Your First Team
        </button>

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
                disabled={creating || !newTeamName.trim()}
                className="btn-primary">
                {creating ? 'Creating...' : 'Create Team'}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row
                      sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h2>
        {(role === 'PROJECT_MANAGER' ||
          role === 'DEVELOPER') && (
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/collections')}
                className="btn-primary flex items-center
                         gap-1.5 text-sm">
                <Plus size={16} /> Add Endpoint
              </button>
              <button
                onClick={() => navigate('/bugs')}
                className="btn-secondary flex items-center
                         gap-1.5 text-sm">
                <AlertCircle size={16} /> Report Bug
              </button>
              {role === 'PROJECT_MANAGER' && (
                <button
                  onClick={() => navigate('/team')}
                  className="btn-secondary flex items-center
                           gap-1.5 text-sm">
                  <UserPlus size={16} /> Invite
                </button>
              )}
            </div>
          )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2
                      lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label}
            className="card flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg flex
                            items-center justify-center
                            ${s.color}`}>
              <s.icon size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {s.value}
              </p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="text-base font-semibold
                         text-gray-900 mb-4">
            Recent Bugs
          </h3>
          {bugs.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No bugs reported yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-3 py-2
                                   font-medium text-gray-500">
                      Title
                    </th>
                    <th className="text-left px-3 py-2
                                   font-medium text-gray-500">
                      Severity
                    </th>
                    <th className="text-left px-3 py-2
                                   font-medium text-gray-500">
                      Status
                    </th>
                    <th className="text-left px-3 py-2
                                   font-medium text-gray-500">
                      Assignee
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bugs.slice(0, 5).map((bug, i) => (
                    <tr key={bug.id}
                      className={i % 2 === 1 ?
                        'bg-gray-50/50' : ''}>
                      <td className="px-3 py-2.5 font-medium
                                     text-gray-900">
                        {bug.title}
                      </td>
                      <td className="px-3 py-2.5">
                        <SeverityBadge severity={bug.severity} />
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={bug.status} />
                      </td>
                      <td className="px-3 py-2.5 text-gray-600">
                        {bug.assigneeName || 'Unassigned'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-base font-semibold
                         text-gray-900 mb-4">
            Team Members
          </h3>
          {members.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No members yet
            </div>
          ) : (
            <div className="space-y-3">
              {members.slice(0, 5).map(m => (
                <div key={m.id}
                  className="flex items-center gap-3
                                py-2 border-b border-gray-100
                                last:border-0">
                  <div className="w-8 h-8 rounded-full
                                  bg-indigo-100 text-indigo-600
                                  flex items-center justify-center
                                  text-xs font-medium">
                    {m.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium
                                  text-gray-700 truncate">
                      {m.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {m.role?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}