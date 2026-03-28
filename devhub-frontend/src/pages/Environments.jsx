import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { environmentService } from '../api/services/environmentService'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { Plus, Pencil, Trash2, Eye, EyeOff, Info } from 'lucide-react'
import { toast } from 'sonner'

export default function Environments() {
  const { role, currentTeam } = useAuth()
  const canEdit = role === 'PROJECT_MANAGER' || role === 'DEVELOPER'
  const canManage = role === 'PROJECT_MANAGER'
  const isViewer = role === 'VIEWER'

  const [envs, setEnvs] = useState([])
  const [activeEnv, setActiveEnv] = useState(null)
  const [envVars, setEnvVars] = useState([])
  const [revealed, setRevealed] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [addEnvOpen, setAddEnvOpen] = useState(false)
  const [newEnvName, setNewEnvName] = useState('')
  const [varModalOpen, setVarModalOpen] = useState(false)
  const [editingVar, setEditingVar] = useState(null)
  const [varForm, setVarForm] = useState({
    key: '', value: '', secret: false
  })
  const [deleteVar, setDeleteVar] = useState(null)
  const [deleteEnv, setDeleteEnv] = useState(null)

  useEffect(() => {
    if (!currentTeam?.id) return
    fetchEnvironments()
  }, [currentTeam])

  useEffect(() => {
    if (!activeEnv || !currentTeam?.id) return
    fetchVariables(activeEnv)
  }, [activeEnv])

  const fetchEnvironments = async () => {
    try {
      setLoading(true)
      const data = await environmentService.getEnvironments(
        currentTeam.id)
      setEnvs(data)
      if (data.length > 0) setActiveEnv(data[0].id)
    } catch (err) {
      toast.error('Failed to load environments')
    } finally {
      setLoading(false)
    }
  }

  const fetchVariables = async (envId) => {
    try {
      const env = await environmentService.getEnvironment(
        currentTeam.id, envId, false)
      setEnvVars(env.variables || [])
    } catch (err) {
      toast.error('Failed to load variables')
    }
  }

  const toggleReveal = async (varId) => {
    if (isViewer) return
    if (!revealed[varId]) {
      try {
        const env = await environmentService.getEnvironment(
          currentTeam.id, activeEnv, true)
        const revealedVar = (env.variables || []).find(
          v => v.id === varId)
        if (revealedVar) {
          setEnvVars(prev => prev.map(v =>
            v.id === varId
              ? { ...v, revealedValue: revealedVar.value }
              : v))
        }
      } catch (err) {
        toast.error('Failed to reveal secret')
      }
    }
    setRevealed(r => ({ ...r, [varId]: !r[varId] }))
  }

  const handleAddEnv = async () => {
    if (!newEnvName.trim()) return
    setSaving(true)
    try {
      const created = await environmentService.createEnvironment(
        currentTeam.id, { name: newEnvName })
      setEnvs([...envs, created])
      setActiveEnv(created.id)
      setAddEnvOpen(false)
      setNewEnvName('')
      toast.success('Environment created')
    } catch (err) {
      toast.error('Failed to create environment')
    } finally {
      setSaving(false)
    }
  }

  const openVarModal = (v = null) => {
    if (v) {
      setEditingVar(v)
      setVarForm({
        key: v.key,
        value: v.revealedValue || v.value || '',
        secret: v.secret
      })
    } else {
      setEditingVar(null)
      setVarForm({ key: '', value: '', secret: false })
    }
    setVarModalOpen(true)
  }

  const handleSaveVar = async () => {
    if (!varForm.key.trim() || !varForm.value.trim()) return
    setSaving(true)
    try {
      if (editingVar) {
        await environmentService.updateVariable(
          currentTeam.id, activeEnv, editingVar.id, {
          key: varForm.key,
          value: varForm.value,
          secret: varForm.secret
        })
        toast.success('Variable updated')
      } else {
        await environmentService.addVariable(
          currentTeam.id, activeEnv, {
          key: varForm.key,
          value: varForm.value,
          secret: varForm.secret
        })
        toast.success('Variable added')
      }
      setVarModalOpen(false)
      fetchVariables(activeEnv)
    } catch (err) {
      toast.error('Failed to save variable')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteVar = async () => {
    try {
      await environmentService.deleteVariable(
        currentTeam.id, activeEnv, deleteVar)
      setEnvVars(envVars.filter(v => v.id !== deleteVar))
      setDeleteVar(null)
      toast.success('Variable deleted')
    } catch (err) {
      console.error('Delete variable error:', err)
      toast.error('Failed to delete variable')
    }
  }

  const handleDeleteEnv = async () => {
    try {
      await environmentService.deleteEnvironment(
        currentTeam.id, deleteEnv)
      const remaining = envs.filter(e => e.id !== deleteEnv)
      setEnvs(remaining)
      if (activeEnv === deleteEnv) {
        setActiveEnv(remaining.length > 0 ? remaining[0].id : null)
        setEnvVars([])
      }
      setDeleteEnv(null)
      toast.success('Environment deleted')
    } catch (err) {
      console.error('Delete environment error:', err)
      toast.error('Failed to delete environment')
    }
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

  return (
    <div className="space-y-5 max-w-4xl">
      {isViewer && (
        <div className="flex items-center gap-2 bg-blue-50
                        border border-blue-200 rounded-lg
                        px-4 py-2.5 text-sm text-blue-700">
          <Info size={16} />
          You have read-only access to environments
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-white rounded-lg
                        border border-gray-200 p-1 overflow-x-auto">
          {envs.map(env => (
            <button
              key={env.id}
              onClick={() => setActiveEnv(env.id)}
              className={`px-4 py-2 rounded-md text-sm
                font-medium whitespace-nowrap transition-colors
                ${activeEnv === env.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'}`}>
              {env.name}
            </button>
          ))}
        </div>
        {canManage && (
          <button
            onClick={() => setAddEnvOpen(true)}
            className="btn-secondary flex items-center
                       gap-1.5 text-sm">
            <Plus size={16} /> Add Environment
          </button>
        )}
      </div>

      <div className="card p-0">
        <div className="flex items-center justify-between
                        px-5 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-gray-900">
              {envs.find(e => e.id === activeEnv)?.name}
            </h3>
            {canManage && activeEnv && (
              <button
                onClick={() => setDeleteEnv(activeEnv)}
                className="p-1.5 rounded hover:bg-red-50
                           text-gray-400 hover:text-red-500"
                title="Delete environment">
                <Trash2 size={14} />
              </button>
            )}
          </div>
          {canEdit && (
            <button
              onClick={() => openVarModal()}
              className="btn-primary flex items-center
                         gap-1.5 text-sm">
              <Plus size={16} /> Add Variable
            </button>
          )}
        </div>
        {envVars.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">
            No variables in this environment yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-5 py-3
                                 font-medium text-gray-500">
                    Key
                  </th>
                  <th className="text-left px-5 py-3
                                 font-medium text-gray-500">
                    Value
                  </th>
                  <th className="text-left px-5 py-3
                                 font-medium text-gray-500 w-20">
                    Type
                  </th>
                  {canEdit && (
                    <th className="text-right px-5 py-3
                                   font-medium text-gray-500 w-24">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {envVars.map((v, i) => (
                  <tr key={v.id}
                    className={i % 2 === 1 ? 'bg-gray-50/50' : ''}>
                    <td className="px-5 py-3 font-mono
                                   font-semibold text-gray-900">
                      {v.key}
                    </td>
                    <td className="px-5 py-3 font-mono text-gray-600">
                      <div className="flex items-center gap-2">
                        <span>
                          {v.secret && !revealed[v.id]
                            ? '••••••••'
                            : (v.revealedValue || v.value)}
                        </span>
                        {v.secret && (
                          <button
                            onClick={() => toggleReveal(v.id)}
                            disabled={isViewer}
                            className={`p-1 rounded ${isViewer
                              ? 'text-gray-300 cursor-not-allowed'
                              : 'text-gray-400 hover:text-gray-600'
                              }`}>
                            {revealed[v.id]
                              ? <EyeOff size={14} />
                              : <Eye size={14} />}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {v.secret ? (
                        <span className="px-2 py-0.5 rounded-full
                                         text-xs font-medium
                                         bg-amber-100 text-amber-700">
                          Secret
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full
                                         text-xs font-medium
                                         bg-gray-100 text-gray-600">
                          Plain
                        </span>
                      )}
                    </td>
                    {canEdit && (
                      <td className="px-5 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openVarModal(v)}
                            className="p-1.5 rounded
                                       hover:bg-gray-200
                                       text-gray-400">
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteVar(v.id)}
                            className="p-1.5 rounded
                                       hover:bg-red-50
                                       text-gray-400
                                       hover:text-red-500">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Environment Modal */}
      <Modal isOpen={addEnvOpen}
        onClose={() => setAddEnvOpen(false)}
        title="Add Environment">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Environment Name
            </label>
            <input
              className="input-field"
              placeholder="e.g. QA, Preview"
              value={newEnvName}
              onChange={e => setNewEnvName(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setAddEnvOpen(false)}
              className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleAddEnv}
              disabled={saving}
              className="btn-primary">
              {saving ? 'Creating...' : 'Create Environment'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add/Edit Variable Modal */}
      <Modal isOpen={varModalOpen}
        onClose={() => setVarModalOpen(false)}
        title={editingVar ? 'Edit Variable' : 'Add Variable'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Key
            </label>
            <input
              className="input-field font-mono"
              placeholder="VARIABLE_NAME"
              value={varForm.key}
              onChange={e => setVarForm({
                ...varForm, key: e.target.value
              })}
              readOnly={!!editingVar}
            />
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Value
            </label>
            <input
              type={varForm.secret ? 'password' : 'text'}
              className="input-field font-mono"
              placeholder="variable_value"
              value={varForm.value}
              onChange={e => setVarForm({
                ...varForm, value: e.target.value
              })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm
                            text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={varForm.secret}
              onChange={e => setVarForm({
                ...varForm, secret: e.target.checked
              })}
              className="w-4 h-4 rounded border-gray-300
                         text-indigo-600 focus:ring-indigo-500"
            />
            Mark as secret
          </label>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setVarModalOpen(false)}
              className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleSaveVar}
              disabled={saving}
              className="btn-primary">
              {saving ? 'Saving...'
                : editingVar ? 'Save' : 'Add Variable'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteVar}
        onClose={() => setDeleteVar(null)}
        onConfirm={handleDeleteVar}
        title="Delete Variable"
        message="Are you sure you want to delete this variable?" />
      <ConfirmDialog
        isOpen={!!deleteEnv}
        onClose={() => setDeleteEnv(null)}
        onConfirm={handleDeleteEnv}
        title="Delete Environment"
        message="This will permanently delete this environment and all its variables. This action cannot be undone." />
    </div>
  )
}
