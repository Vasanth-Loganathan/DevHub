import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { bugService } from '../api/services/bugService'
import { teamService } from '../api/services/teamService'
import { collectionService } from '../api/services/collectionService'
import { endpointService } from '../api/services/endpointService'
import { SeverityBadge, StatusBadge } from '../components/Badge'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Plus, MoreVertical, X } from 'lucide-react'
import { toast } from 'sonner'

const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED']
const STATUS_LABELS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved'
}
const columnColors = {
  OPEN: 'text-red-600',
  IN_PROGRESS: 'text-amber-600',
  RESOLVED: 'text-green-600'
}

export default function Bugs() {
  const { role, currentTeam } = useAuth()
  const canEdit = role === 'PROJECT_MANAGER' ||
    role === 'DEVELOPER'
  const canDelete = role === 'PROJECT_MANAGER'

  const [bugs, setBugs] = useState([])
  const [members, setMembers] = useState([])
  const [collections, setCollections] = useState([])
  const [allEndpoints, setAllEndpoints] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [filterStatus, setFilterStatus] = useState('All')
  const [filterSeverity, setFilterSeverity] = useState('All')
  const [filterAssignee, setFilterAssignee] = useState('All')

  const [reportOpen, setReportOpen] = useState(false)
  const [editBug, setEditBug] = useState(null)
  const [detailBug, setDetailBug] = useState(null)
  const [deleteBugId, setDeleteBugId] = useState(null)
  const [menuBug, setMenuBug] = useState(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    severity: 'MEDIUM',
    assigneeId: '',
    linkedEndpointId: ''
  })

  useEffect(() => {
    if (!currentTeam?.id) return
    fetchAll()
  }, [currentTeam])

  const fetchAll = async () => {
    try {
      setLoading(true)
      const [bugsData, teamData, cols] = await Promise.all([
        bugService.getBugs(currentTeam.id),
        teamService.getTeam(currentTeam.id),
        collectionService.getCollections(currentTeam.id)
      ])
      setBugs(bugsData)
      setMembers(teamData.members || [])
      setCollections(cols)

      const epArrays = await Promise.all(
        cols.map(c => endpointService.getEndpoints(c.id)))
      setAllEndpoints(epArrays.flat())
    } catch (err) {
      toast.error('Failed to load bugs')
    } finally {
      setLoading(false)
    }
  }

  const filtered = bugs.filter(b => {
    if (filterStatus !== 'All' && b.status !== filterStatus)
      return false
    if (filterSeverity !== 'All' &&
      b.severity !== filterSeverity) return false
    if (filterAssignee !== 'All' &&
      b.assigneeId !== filterAssignee) return false
    return true
  })

  const openReport = () => {
    setForm({
      title: '', description: '',
      severity: 'MEDIUM', assigneeId: '',
      linkedEndpointId: ''
    })
    setEditBug(null)
    setReportOpen(true)
  }

  const openEdit = (bug) => {
    setForm({
      title: bug.title,
      description: bug.description,
      severity: bug.severity,
      assigneeId: bug.assigneeId || '',
      linkedEndpointId: bug.linkedEndpointId || ''
    })
    setEditBug(bug)
    setReportOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.description.trim()) return
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        description: form.description,
        severity: form.severity,
        assigneeId: form.assigneeId || null,
        linkedEndpointId: form.linkedEndpointId || null
      }
      if (editBug) {
        const updated = await bugService.updateBug(
          currentTeam.id, editBug.id, payload)
        setBugs(bugs.map(b =>
          b.id === editBug.id ? updated : b))
        toast.success('Bug updated')
      } else {
        const created = await bugService.createBug(
          currentTeam.id, payload)
        setBugs([...bugs, created])
        toast.success('Bug reported')
      }
      setReportOpen(false)
    } catch (err) {
      toast.error('Failed to save bug')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await bugService.deleteBug(currentTeam.id, deleteBugId)
      setBugs(bugs.filter(b => b.id !== deleteBugId))
      setDeleteBugId(null)
      setDetailBug(null)
      toast.success('Bug deleted')
    } catch (err) {
      toast.error('Failed to delete bug')
    }
  }

  const changeStatus = async (bugId, newStatus) => {
    try {
      const updated = await bugService.updateBugStatus(
        currentTeam.id, bugId, newStatus)
      setBugs(bugs.map(b => b.id === bugId ? updated : b))
      if (detailBug?.id === bugId) setDetailBug(updated)
      setMenuBug(null)
      toast.success(`Bug moved to ${STATUS_LABELS[newStatus]}`)
    } catch (err) {
      toast.error('Failed to update status')
    }
  }

  const nextStatus = (s) =>
    s === 'OPEN' ? 'IN_PROGRESS'
      : s === 'IN_PROGRESS' ? 'RESOLVED'
        : null

  const groupedEps = collections.map(c => ({
    ...c,
    endpoints: allEndpoints.filter(
      e => e.collectionId === c.id)
  }))

  const detail = detailBug
    ? bugs.find(b => b.id === detailBug.id)
    : null

  const BugCard = ({ bug }) => (
    <div
      className="card p-4 cursor-pointer hover:shadow-md
                 transition-shadow relative"
      onClick={() => setDetailBug(bug)}>
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-sm font-semibold text-gray-900
                       line-clamp-2 flex-1 pr-2">
          {bug.title}
        </h4>
        {canEdit && (
          <button
            onClick={e => {
              e.stopPropagation()
              setMenuBug(menuBug === bug.id ? null : bug.id)
            }}
            className="p-1 rounded hover:bg-gray-100
                       text-gray-400 flex-shrink-0">
            <MoreVertical size={14} />
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2 mb-3">
        <SeverityBadge severity={bug.severity} />
      </div>
      {bug.assigneeName && (
        <div className="flex items-center gap-2
                        text-xs text-gray-500 mb-2">
          <div className="w-5 h-5 rounded-full bg-indigo-100
                          flex items-center justify-center
                          text-indigo-700 text-[10px] font-semibold">
            {bug.assigneeName.charAt(0)}
          </div>
          {bug.assigneeName}
        </div>
      )}
      {bug.linkedEndpointUrl && (
        <p className="text-xs font-mono text-gray-400">
          {bug.linkedEndpointMethod} {bug.linkedEndpointUrl}
        </p>
      )}
      <p className="text-xs text-gray-400 mt-2">
        {new Date(bug.createdAt).toLocaleDateString()}
      </p>
      {menuBug === bug.id && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={e => {
              e.stopPropagation()
              setMenuBug(null)
            }} />
          <div className="absolute right-3 top-10 bg-white
                          rounded-lg border shadow-lg z-40
                          w-40 overflow-hidden">
            <button
              onClick={e => {
                e.stopPropagation()
                setMenuBug(null)
                openEdit(bug)
              }}
              className="w-full text-left px-3 py-2
                         text-sm hover:bg-gray-50">
              Edit
            </button>
            {nextStatus(bug.status) && (
              <button
                onClick={e => {
                  e.stopPropagation()
                  changeStatus(bug.id, nextStatus(bug.status))
                }}
                className="w-full text-left px-3 py-2
                           text-sm hover:bg-gray-50">
                Move to {STATUS_LABELS[nextStatus(bug.status)]}
              </button>
            )}
            {canDelete && (
              <button
                onClick={e => {
                  e.stopPropagation()
                  setMenuBug(null)
                  setDeleteBugId(bug.id)
                }}
                className="w-full text-left px-3 py-2 text-sm
                           text-red-600 hover:bg-red-50">
                Delete
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="w-8 h-8 border-4 border-indigo-600
                         border-t-transparent rounded-full
                         animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row
                      sm:items-center gap-3 flex-wrap">
        <div className="flex gap-1 bg-white rounded-lg
                        border border-gray-200 p-1">
          {['All', ...STATUSES].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-md text-sm
                font-medium transition-colors
                ${filterStatus === s
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'}`}>
              {s === 'All' ? 'All' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <select
          value={filterSeverity}
          onChange={e => setFilterSeverity(e.target.value)}
          className="input-field w-40 text-sm">
          <option value="All">All Severities</option>
          {SEVERITIES.map(s => (
            <option key={s} value={s}>
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        <select
          value={filterAssignee}
          onChange={e => setFilterAssignee(e.target.value)}
          className="input-field w-40 text-sm">
          <option value="All">All Assignees</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        {canEdit && (
          <button
            onClick={openReport}
            className="btn-primary flex items-center
                       gap-1.5 text-sm ml-auto">
            <Plus size={16} /> Report Bug
          </button>
        )}
      </div>

      {/* Kanban */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {STATUSES.map(status => {
          const cols = filtered.filter(b => b.status === status)
          return (
            <div key={status}>
              <div className="flex items-center gap-2 mb-3">
                <h3 className={`text-sm font-semibold
                                ${columnColors[status]}`}>
                  {STATUS_LABELS[status]}
                </h3>
                <span className="text-xs bg-gray-100
                                 text-gray-600 px-2 py-0.5
                                 rounded-full">
                  {cols.length}
                </span>
              </div>
              <div className="space-y-3">
                {cols.length === 0 ? (
                  <div className="text-center py-8 text-sm
                                  text-gray-400 border-2
                                  border-dashed border-gray-200
                                  rounded-xl">
                    No bugs
                  </div>
                ) : cols.map(bug => (
                  <BugCard key={bug.id} bug={bug} />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Detail Slide-over */}
      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDetailBug(null)} />
          <div className="relative w-full max-w-lg bg-white
                          shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-white border-b
                            border-gray-200 flex items-center
                            justify-between px-6 py-4 z-10">
              <h2 className="text-lg font-semibold text-gray-900
                             truncate pr-4">
                {detail.title}
              </h2>
              <button
                onClick={() => setDetailBug(null)}
                className="p-1 rounded-lg hover:bg-gray-100
                           text-gray-400">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex gap-2">
                <StatusBadge status={detail.status} />
                <SeverityBadge severity={detail.severity} />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-gray-500
                               uppercase mb-1">
                  Description
                </h4>
                <p className="text-sm text-gray-700">
                  {detail.description}
                </p>
              </div>
              {detail.assigneeName && (
                <div>
                  <h4 className="text-xs font-semibold
                                 text-gray-500 uppercase mb-1">
                    Assignee
                  </h4>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full
                                    bg-indigo-100 flex items-center
                                    justify-center text-indigo-700
                                    text-xs font-semibold">
                      {detail.assigneeName.charAt(0)}
                    </div>
                    <span className="text-sm text-gray-700">
                      {detail.assigneeName}
                    </span>
                  </div>
                </div>
              )}
              {detail.linkedEndpointUrl && (
                <div>
                  <h4 className="text-xs font-semibold
                                 text-gray-500 uppercase mb-1">
                    Linked Endpoint
                  </h4>
                  <p className="text-sm font-mono text-gray-700">
                    {detail.linkedEndpointMethod}{' '}
                    {detail.linkedEndpointUrl}
                  </p>
                </div>
              )}
              <div>
                <h4 className="text-xs font-semibold text-gray-500
                               uppercase mb-1">
                  Created
                </h4>
                <p className="text-sm text-gray-700">
                  {new Date(detail.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {nextStatus(detail.status) && (
                  <button
                    onClick={() => {
                      changeStatus(
                        detail.id, nextStatus(detail.status))
                      setDetailBug(null)
                    }}
                    className="btn-primary text-sm">
                    Move to{' '}
                    {STATUS_LABELS[nextStatus(detail.status)]}
                  </button>
                )}
                {canEdit && (
                  <button
                    onClick={() => {
                      setDetailBug(null)
                      openEdit(detail)
                    }}
                    className="btn-secondary text-sm">
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={() => {
                      setDetailBug(null)
                      setDeleteBugId(detail.id)
                    }}
                    className="btn-danger text-sm">
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report/Edit Modal */}
      <Modal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title={editBug ? 'Edit Bug' : 'Report Bug'}
        maxWidth="max-w-xl">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Title
            </label>
            <input
              className="input-field"
              placeholder="Bug title"
              value={form.title}
              onChange={e => setForm({
                ...form, title: e.target.value
              })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className="input-field h-24 resize-none"
              placeholder="Describe the bug..."
              value={form.description}
              onChange={e => setForm({
                ...form, description: e.target.value
              })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                Severity
              </label>
              <select
                className="input-field"
                value={form.severity}
                onChange={e => setForm({
                  ...form, severity: e.target.value
                })}>
                {SEVERITIES.map(s => (
                  <option key={s} value={s}>
                    {s.charAt(0) + s.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                Assign to
              </label>
              <select
                className="input-field"
                value={form.assigneeId}
                onChange={e => setForm({
                  ...form, assigneeId: e.target.value
                })}>
                <option value="">Select...</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Link to Endpoint
            </label>
            <select
              className="input-field"
              value={form.linkedEndpointId}
              onChange={e => setForm({
                ...form, linkedEndpointId: e.target.value
              })}>
              <option value="">None</option>
              {groupedEps.map(c => (
                <optgroup key={c.id} label={c.name}>
                  {c.endpoints.map(ep => (
                    <option key={ep.id} value={ep.id}>
                      {ep.method} {ep.url}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setReportOpen(false)}
              className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary">
              {saving ? 'Saving...' : editBug
                ? 'Save Changes' : 'Report Bug'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteBugId}
        onClose={() => setDeleteBugId(null)}
        onConfirm={handleDelete}
        title="Delete Bug"
        message="Are you sure you want to delete this bug?" />
    </div>
  )
}