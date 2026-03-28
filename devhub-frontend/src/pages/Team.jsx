import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { teamService } from '../api/services/teamService'
import { RoleBadge } from '../components/Badge'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { UserPlus, Send, Check, Shield, Code, Eye, Plus, Users as UsersIcon } from 'lucide-react'
import { toast } from 'sonner'

const ROLES = [
  {
    value: 'PROJECT_MANAGER',
    label: 'Project Manager',
    icon: Shield,
    color: 'border-purple-300 bg-purple-50',
    desc: 'Full access. Can manage team, APIs, bugs, and environments.'
  },
  {
    value: 'DEVELOPER',
    label: 'Developer',
    icon: Code,
    color: 'border-blue-300 bg-blue-50',
    desc: 'Can create and manage APIs, test endpoints, and manage environments.'
  },
  {
    value: 'VIEWER',
    label: 'Viewer',
    icon: Eye,
    color: 'border-gray-300 bg-gray-50',
    desc: 'Read-only access to all team content.'
  },
]

export default function Team() {
  const { user, role, currentTeam, switchTeam } = useAuth()
  const isPM = role === 'PROJECT_MANAGER'

  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('DEVELOPER')
  const [inviteError, setInviteError] = useState('')
  const [inviteLoading, setInviteLoading] = useState(false)

  const [changeRoleOpen, setChangeRoleOpen] = useState(null)
  const [newRole, setNewRole] = useState('')
  const [removeMember, setRemoveMember] = useState(null)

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
    fetchTeam()
  }, [currentTeam])

  const fetchTeam = async () => {
    try {
      setLoading(true)
      const data = await teamService.getTeam(currentTeam.id)
      setMembers(data.members || [])
    } catch (err) {
      toast.error('Failed to load team')
    } finally {
      setLoading(false)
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

  const handleInvite = async () => {
    setInviteError('')
    if (!inviteEmail || !/\S+@\S+\.\S+/.test(inviteEmail)) {
      setInviteError('Enter a valid email')
      return
    }
    setInviteLoading(true)
    try {
      await teamService.inviteMember(currentTeam.id, {
        email: inviteEmail,
        role: inviteRole
      })
      toast.success(`Invitation sent to ${inviteEmail}`)
      setInviteOpen(false)
      setInviteEmail('')
      setInviteRole('DEVELOPER')
      fetchTeam()
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to send invitation')
    } finally {
      setInviteLoading(false)
    }
  }

  const handleChangeRole = async () => {
    if (!newRole) return
    try {
      await teamService.updateMemberRole(
        currentTeam.id, changeRoleOpen, newRole)
      setMembers(members.map(m =>
        m.id === changeRoleOpen ? { ...m, role: newRole } : m))
      toast.success('Role updated')
      setChangeRoleOpen(null)
    } catch (err) {
      toast.error('Failed to update role')
    }
  }

  const handleRemove = async () => {
    try {
      await teamService.removeMember(currentTeam.id, removeMember)
      setMembers(members.filter(m => m.id !== removeMember))
      setRemoveMember(null)
      toast.success('Member removed')
    } catch (err) {
      toast.error('Failed to remove member')
    }
  }

  const openChangeRole = (member) => {
    setChangeRoleOpen(member.id)
    setNewRole(member.role)
  }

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
          <UsersIcon size={32} className="text-indigo-600" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No Team Yet
          </h2>
          <p className="text-gray-500 max-w-md">
            Create a team to start collaborating with your developers.
          </p>
        </div>
        <button
          onClick={() => setCreateTeamOpen(true)}
          className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Create a Team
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
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row
                      sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">
            {currentTeam?.name}
          </p>
          <span className="text-xs bg-gray-100 text-gray-600
                           px-2 py-0.5 rounded-full">
            {members.length} members
          </span>
        </div>
        {isPM && (
          <button
            onClick={() => setInviteOpen(true)}
            className="btn-primary flex items-center
                       gap-1.5 text-sm">
            <UserPlus size={16} /> Invite Member
          </button>
        )}
      </div>

      {/* Members Table */}
      <div className="card p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left px-5 py-3 font-medium
                             text-gray-500">
                Member
              </th>
              <th className="text-left px-5 py-3 font-medium
                             text-gray-500">
                Email
              </th>
              <th className="text-left px-5 py-3 font-medium
                             text-gray-500">
                Role
              </th>
              <th className="text-left px-5 py-3 font-medium
                             text-gray-500">
                Joined
              </th>
              {isPM && (
                <th className="text-right px-5 py-3 font-medium
                               text-gray-500">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {members.map((m, i) => (
              <tr key={m.id}
                className={i % 2 === 1 ? 'bg-gray-50/50' : ''}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full
                                    bg-indigo-100 flex items-center
                                    justify-center text-indigo-700
                                    text-xs font-semibold">
                      {m.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">
                        {m.name}
                      </span>
                      {m.id === user?.id && (
                        <span className="ml-2 px-1.5 py-0.5
                                         rounded text-xs font-medium
                                         bg-indigo-100
                                         text-indigo-700">
                          You
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-600">
                  {m.email}
                </td>
                <td className="px-5 py-3">
                  <RoleBadge role={m.role} />
                </td>
                <td className="px-5 py-3 text-gray-500">
                  {m.joinedAt
                    ? new Date(m.joinedAt).toLocaleDateString()
                    : '—'}
                </td>
                {isPM && (
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openChangeRole(m)}
                        className="text-sm text-indigo-600
                                   hover:text-indigo-700
                                   font-medium">
                        Change Role
                      </button>
                      {m.id !== user?.id && (
                        <button
                          onClick={() => setRemoveMember(m.id)}
                          className="text-sm text-red-600
                                     hover:text-red-700
                                     font-medium">
                          Remove
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invite Modal */}
      <Modal isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite a team member">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className={`input-field ${inviteError
                ? 'border-red-400' : ''}`}
              placeholder="teammate@company.com"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
            />
            {inviteError && (
              <p className="text-xs text-red-500 mt-1">
                {inviteError}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-2">
              Role
            </label>
            <div className="grid grid-cols-3 gap-3">
              {ROLES.map(r => (
                <button
                  key={r.value}
                  onClick={() => setInviteRole(r.value)}
                  className={`relative p-3 rounded-xl border-2
                    text-left transition-all
                    ${inviteRole === r.value
                      ? r.color + ' ring-2 ring-indigo-300'
                      : 'border-gray-200 hover:border-gray-300'}`}>
                  {inviteRole === r.value && (
                    <Check size={16}
                      className="absolute top-2 right-2
                                 text-indigo-600" />
                  )}
                  <r.icon size={20}
                    className="mb-2 text-gray-600" />
                  <p className="text-sm font-semibold
                                text-gray-900">
                    {r.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {r.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleInvite}
            disabled={inviteLoading}
            className="btn-primary w-full flex items-center
                       justify-center gap-2">
            {inviteLoading
              ? <span className="w-5 h-5 border-2
                                 border-white/30 border-t-white
                                 rounded-full animate-spin" />
              : <><Send size={16} /> Send Invitation</>}
          </button>
          <button
            onClick={() => setInviteOpen(false)}
            className="btn-secondary w-full">
            Cancel
          </button>
        </div>
      </Modal>

      {/* Change Role Modal */}
      <Modal isOpen={!!changeRoleOpen}
        onClose={() => setChangeRoleOpen(null)}
        title="Change Role">
        {changeRoleOpen && (() => {
          const member = members.find(m => m.id === changeRoleOpen)
          return (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100
                                flex items-center justify-center
                                text-indigo-700 text-sm
                                font-semibold">
                  {member?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {member?.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {member?.email}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                Current role: <RoleBadge role={member?.role} />
              </p>
              <div className="grid grid-cols-3 gap-3">
                {ROLES.map(r => (
                  <button
                    key={r.value}
                    onClick={() => setNewRole(r.value)}
                    className={`relative p-3 rounded-xl border-2
                      text-left transition-all
                      ${newRole === r.value
                        ? r.color + ' ring-2 ring-indigo-300'
                        : 'border-gray-200 hover:border-gray-300'}`}>
                    {newRole === r.value && (
                      <Check size={16}
                        className="absolute top-2 right-2
                                   text-indigo-600" />
                    )}
                    <r.icon size={20}
                      className="mb-2 text-gray-600" />
                    <p className="text-sm font-semibold
                                  text-gray-900">
                      {r.label}
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setChangeRoleOpen(null)}
                  className="btn-secondary">
                  Cancel
                </button>
                <button
                  onClick={handleChangeRole}
                  className="btn-primary">
                  Confirm
                </button>
              </div>
            </div>
          )
        })()}
      </Modal>

      <ConfirmDialog
        isOpen={!!removeMember}
        onClose={() => setRemoveMember(null)}
        onConfirm={handleRemove}
        title="Remove Member"
        message="Are you sure you want to remove this member?"
        confirmText="Remove" />
    </div>
  )
}
