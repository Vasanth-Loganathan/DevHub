import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { collectionService } from '../api/services/collectionService'
import { endpointService } from '../api/services/endpointService'
import { MethodBadge } from '../components/Badge'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  Plus, Search, Pencil, Trash2,
  ChevronDown, ChevronRight,
  MoreVertical, FolderOpen
} from 'lucide-react'
import { toast } from 'sonner'

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export default function Collections() {
  const { role, currentTeam } = useAuth()
  const canEdit = role === 'PROJECT_MANAGER' || role === 'DEVELOPER'
  const canManage = role === 'PROJECT_MANAGER'

  const [collections, setCollections] = useState([])
  const [endpoints, setEndpoints] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [searchCol, setSearchCol] = useState('')
  const [searchEp, setSearchEp] = useState('')
  const [filterMethod, setFilterMethod] = useState('')
  const [expandedEp, setExpandedEp] = useState(null)
  const [loading, setLoading] = useState(true)

  const [newColOpen, setNewColOpen] = useState(false)
  const [newColName, setNewColName] = useState('')
  const [newColDesc, setNewColDesc] = useState('')

  const [epModalOpen, setEpModalOpen] = useState(false)
  const [editingEp, setEditingEp] = useState(null)
  const [epForm, setEpForm] = useState({
    method: 'GET', url: '', description: '',
    headers: [{ key: '', value: '' }],
    requestBody: '', expectedResponse: ''
  })

  const [deleteCol, setDeleteCol] = useState(null)
  const [deleteEp, setDeleteEp] = useState(null)
  const [colMenu, setColMenu] = useState(null)
  const [saving, setSaving] = useState(false)

  const [renameCol, setRenameCol] = useState(null)
  const [renameColName, setRenameColName] = useState('')

  useEffect(() => {
    if (!currentTeam?.id) return
    fetchCollections()
  }, [currentTeam])

  useEffect(() => {
    if (!activeId) return
    fetchEndpoints(activeId)
  }, [activeId])

  const fetchCollections = async () => {
    try {
      setLoading(true)
      const data = await collectionService.getCollections(
        currentTeam.id)
      setCollections(data)
      if (data.length > 0 && !activeId) {
        setActiveId(data[0].id)
      }
    } catch (err) {
      toast.error('Failed to load collections')
    } finally {
      setLoading(false)
    }
  }

  const fetchEndpoints = async (collectionId) => {
    try {
      const data = await endpointService.getEndpoints(collectionId)
      setEndpoints(prev => {
        const filtered = prev.filter(
          e => e.collectionId !== collectionId)
        return [...filtered, ...data]
      })
    } catch (err) {
      toast.error('Failed to load endpoints')
    }
  }

  const active = collections.find(c => c.id === activeId)
  const filteredCols = collections.filter(c =>
    c.name.toLowerCase().includes(searchCol.toLowerCase()))
  const colEndpoints = endpoints.filter(
    e => e.collectionId === activeId)
  const filteredEps = colEndpoints.filter(e => {
    if (filterMethod && e.method !== filterMethod) return false
    if (searchEp && !e.url.toLowerCase().includes(
      searchEp.toLowerCase()) &&
      !e.description?.toLowerCase().includes(
        searchEp.toLowerCase())) return false
    return true
  })

  const handleCreateCol = async () => {
    if (!newColName.trim()) return
    setSaving(true)
    try {
      const data = await collectionService.createCollection(
        currentTeam.id, {
        name: newColName,
        description: newColDesc
      })
      setCollections([...collections, data])
      setNewColName('')
      setNewColDesc('')
      setNewColOpen(false)
      toast.success('Collection created')
    } catch (err) {
      toast.error('Failed to create collection')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteCol = async () => {
    try {
      await collectionService.deleteCollection(
        currentTeam.id, deleteCol)
      setCollections(collections.filter(c => c.id !== deleteCol))
      setEndpoints(endpoints.filter(
        e => e.collectionId !== deleteCol))
      if (activeId === deleteCol) setActiveId(null)
      setDeleteCol(null)
      toast.success('Collection deleted')
    } catch (err) {
      console.error('Delete collection error:', err)
      toast.error('Failed to delete collection')
    }
  }

  const handleRenameCol = async () => {
    if (!renameColName.trim() || !renameCol) return
    setSaving(true)
    try {
      const updated = await collectionService.updateCollection(
        currentTeam.id, renameCol.id, { name: renameColName })
      setCollections(collections.map(c =>
        c.id === renameCol.id
          ? { ...c, name: updated.name || renameColName }
          : c))
      setRenameCol(null)
      setRenameColName('')
      toast.success('Collection renamed')
    } catch (err) {
      console.error('Rename collection error:', err)
      toast.error('Failed to rename collection')
    } finally {
      setSaving(false)
    }
  }

  const openEpModal = (ep = null) => {
    if (ep) {
      setEditingEp(ep)
      let parsedHeaders = [{ key: '', value: '' }]
      if (ep.headers) {
        try {
          const h = JSON.parse(ep.headers)
          parsedHeaders = Object.entries(h).map(
            ([key, value]) => ({ key, value }))
        } catch {
          parsedHeaders = [{ key: '', value: '' }]
        }
      }
      setEpForm({
        method: ep.method,
        url: ep.url,
        description: ep.description || '',
        headers: parsedHeaders,
        requestBody: ep.requestBody || '',
        expectedResponse: ep.expectedResponse || ''
      })
    } else {
      setEditingEp(null)
      setEpForm({
        method: 'GET', url: '', description: '',
        headers: [{ key: '', value: '' }],
        requestBody: '', expectedResponse: ''
      })
    }
    setEpModalOpen(true)
  }

  const handleSaveEp = async () => {
    if (!epForm.url.trim()) return
    setSaving(true)

    const headersObj = {}
    epForm.headers.forEach(h => {
      if (h.key.trim()) headersObj[h.key] = h.value
    })

    const payload = {
      method: epForm.method,
      url: epForm.url,
      description: epForm.description,
      headers: JSON.stringify(headersObj),
      requestBody: epForm.requestBody,
      expectedResponse: epForm.expectedResponse
    }

    try {
      if (editingEp) {
        const updated = await endpointService.updateEndpoint(
          activeId, editingEp.id, currentTeam.id, payload)
        setEndpoints(endpoints.map(e =>
          e.id === editingEp.id ? updated : e))
        toast.success('Endpoint updated')
      } else {
        const created = await endpointService.createEndpoint(
          activeId, currentTeam.id, payload)
        setEndpoints([...endpoints, created])
        setCollections(collections.map(c =>
          c.id === activeId
            ? { ...c, endpointCount: c.endpointCount + 1 }
            : c))
        toast.success('Endpoint added')
      }
      setEpModalOpen(false)
    } catch (err) {
      toast.error('Failed to save endpoint')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEp = async () => {
    try {
      await endpointService.deleteEndpoint(
        activeId, deleteEp, currentTeam.id)
      setEndpoints(endpoints.filter(e => e.id !== deleteEp))
      setCollections(collections.map(c =>
        c.id === activeId
          ? { ...c, endpointCount: Math.max(0, c.endpointCount - 1) }
          : c))
      setDeleteEp(null)
      toast.success('Endpoint deleted')
    } catch (err) {
      console.error('Delete endpoint error:', err)
      toast.error('Failed to delete endpoint')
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
    <div className="flex gap-0 -m-4 lg:-m-6
                    h-[calc(100vh-3.5rem)]">
      {/* Left Panel */}
      <div className="w-72 flex-shrink-0 bg-white
                      border-r border-gray-200 flex flex-col">
        <div className="p-3 border-b border-gray-200">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2
                                         -translate-y-1/2
                                         text-gray-400" />
            <input
              className="input-field pl-9 text-sm"
              placeholder="Search collections..."
              value={searchCol}
              onChange={e => setSearchCol(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredCols.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-400">
              No collections found
            </div>
          ) : filteredCols.map(col => (
            <div key={col.id} className="relative">
              <div
                onClick={() => setActiveId(col.id)}
                role="button"
                tabIndex={0}
                className={`w-full flex items-center
                  justify-between px-4 py-3 text-left text-sm
                  hover:bg-gray-50 transition-colors cursor-pointer
                  ${activeId === col.id
                    ? 'bg-indigo-50 border-l-2 border-indigo-600'
                    : 'border-l-2 border-transparent'}`}>
                <div>
                  <p className={`font-medium ${activeId === col.id
                    ? 'text-indigo-700' : 'text-gray-900'}`}>
                    {col.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {col.endpointCount} endpoints
                  </p>
                </div>
                {canManage && (
                  <button
                    onClick={e => {
                      e.stopPropagation()
                      setColMenu(
                        colMenu === col.id ? null : col.id)
                    }}
                    className="p-1 rounded hover:bg-gray-200
                               text-gray-400">
                    <MoreVertical size={14} />
                  </button>
                )}
              </div>
              {colMenu === col.id && (
                <>
                  <div className="fixed inset-0 z-30"
                    onClick={() => setColMenu(null)} />
                  <div className="absolute right-3 top-10
                                  bg-white rounded-lg border
                                  shadow-lg z-40 overflow-hidden
                                  w-32">
                    <button
                      onClick={() => {
                        setColMenu(null)
                        const col = collections.find(
                          c => c.id === colMenu)
                        if (col) {
                          setRenameCol(col)
                          setRenameColName(col.name)
                        }
                      }}
                      className="w-full text-left px-3 py-2
                                 text-sm hover:bg-gray-50">
                      Rename
                    </button>
                    <button
                      onClick={() => {
                        setColMenu(null)
                        setDeleteCol(col.id)
                      }}
                      className="w-full text-left px-3 py-2
                                 text-sm text-red-600
                                 hover:bg-red-50">
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        {canEdit && (
          <div className="p-3 border-t border-gray-200">
            <button
              onClick={() => setNewColOpen(true)}
              className="btn-primary w-full flex items-center
                         justify-center gap-1.5 text-sm">
              <Plus size={16} /> New Collection
            </button>
          </div>
        )}
      </div>

      {/* Right Panel */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {!active ? (
          <div className="h-full flex flex-col items-center
                          justify-center text-gray-400">
            <FolderOpen size={48} className="mb-3 text-gray-300" />
            <p className="text-sm">
              Select a collection to view its endpoints
            </p>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex items-center
                            justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold
                               text-gray-900">
                  {active.name}
                </h2>
                <p className="text-sm text-gray-500">
                  {colEndpoints.length} endpoints
                </p>
              </div>
              {canEdit && (
                <button
                  onClick={() => openEpModal()}
                  className="btn-primary flex items-center
                             gap-1.5 text-sm">
                  <Plus size={16} /> Add Endpoint
                </button>
              )}
            </div>
            <div className="flex gap-3 mb-4">
              <div className="relative flex-1">
                <Search size={16}
                  className="absolute left-3 top-1/2
                                   -translate-y-1/2 text-gray-400" />
                <input
                  className="input-field pl-9 text-sm"
                  placeholder="Filter by URL or keyword..."
                  value={searchEp}
                  onChange={e => setSearchEp(e.target.value)}
                />
              </div>
              <select
                value={filterMethod}
                onChange={e => setFilterMethod(e.target.value)}
                className="input-field w-32 text-sm">
                <option value="">All Methods</option>
                {METHODS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            {filteredEps.length === 0 ? (
              <div className="card text-center py-12
                              text-sm text-gray-400">
                No endpoints match your filters
              </div>
            ) : (
              <div className="space-y-2">
                {filteredEps.map(ep => (
                  <div key={ep.id}
                    className="card p-0 overflow-hidden">
                    <div
                      className="flex items-center justify-between
                                 px-4 py-3 cursor-pointer
                                 hover:bg-gray-50"
                      onClick={() => setExpandedEp(
                        expandedEp === ep.id ? null : ep.id)}>
                      <div className="flex items-center gap-3">
                        {expandedEp === ep.id
                          ? <ChevronDown size={16}
                            className="text-gray-400" />
                          : <ChevronRight size={16}
                            className="text-gray-400" />}
                        <MethodBadge method={ep.method} />
                        <span className="font-mono text-sm
                                         text-gray-700">
                          {ep.url}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-400
                                         hidden sm:inline">
                          {ep.description}
                        </span>
                        {canEdit && (
                          <div className="flex gap-1 ml-2">
                            <button
                              onClick={e => {
                                e.stopPropagation()
                                openEpModal(ep)
                              }}
                              className="p-1.5 rounded
                                         hover:bg-gray-200
                                         text-gray-400">
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={e => {
                                e.stopPropagation()
                                setDeleteEp(ep.id)
                              }}
                              className="p-1.5 rounded
                                         hover:bg-red-50
                                         text-gray-400
                                         hover:text-red-500">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    {expandedEp === ep.id && (
                      <div className="px-4 pb-4 pt-1
                                      border-t border-gray-100
                                      space-y-4">
                        <p className="text-sm text-gray-600">
                          {ep.description}
                        </p>
                        {ep.headers && (
                          <div>
                            <p className="text-xs font-semibold
                                          text-gray-500 uppercase
                                          mb-2">
                              Headers
                            </p>
                            <pre className="bg-gray-50 rounded-lg
                                            p-3 text-xs font-mono
                                            text-gray-700
                                            overflow-x-auto">
                              {ep.headers}
                            </pre>
                          </div>
                        )}
                        {ep.requestBody && (
                          <div>
                            <p className="text-xs font-semibold
                                          text-gray-500 uppercase
                                          mb-2">
                              Request Body
                            </p>
                            <pre className="bg-gray-900
                                            text-green-400
                                            rounded-lg p-3 text-xs
                                            font-mono
                                            overflow-x-auto">
                              {ep.requestBody}
                            </pre>
                          </div>
                        )}
                        {ep.expectedResponse && (
                          <div>
                            <p className="text-xs font-semibold
                                          text-gray-500 uppercase
                                          mb-2">
                              Expected Response
                            </p>
                            <pre className="bg-gray-900
                                            text-green-400
                                            rounded-lg p-3 text-xs
                                            font-mono
                                            overflow-x-auto">
                              {ep.expectedResponse}
                            </pre>
                          </div>
                        )}
                        <p className="text-xs text-gray-400">
                          Created: {new Date(
                            ep.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Collection Modal */}
      <Modal isOpen={newColOpen}
        onClose={() => setNewColOpen(false)}
        title="New Collection">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Collection Name
            </label>
            <input
              className="input-field"
              placeholder="e.g. Payment APIs"
              value={newColName}
              onChange={e => setNewColName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Description (optional)
            </label>
            <textarea
              className="input-field h-20 resize-none"
              placeholder="What does this collection contain?"
              value={newColDesc}
              onChange={e => setNewColDesc(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setNewColOpen(false)}
              className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleCreateCol}
              disabled={saving}
              className="btn-primary">
              {saving ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Rename Collection Modal */}
      <Modal isOpen={!!renameCol}
        onClose={() => { setRenameCol(null); setRenameColName('') }}
        title="Rename Collection"
        maxWidth="max-w-md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Collection Name
            </label>
            <input
              className="input-field"
              placeholder="Collection name"
              value={renameColName}
              onChange={e => setRenameColName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setRenameCol(null)
                setRenameColName('')
              }}
              className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleRenameCol}
              disabled={saving || !renameColName.trim()}
              className="btn-primary">
              {saving ? 'Saving...' : 'Rename'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add/Edit Endpoint Modal */}
      <Modal isOpen={epModalOpen}
        onClose={() => setEpModalOpen(false)}
        title={editingEp ? 'Edit Endpoint' : 'Add Endpoint'}
        maxWidth="max-w-2xl">
        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="flex gap-3">
            <div className="w-32">
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                Method
              </label>
              <select
                className="input-field"
                value={epForm.method}
                onChange={e => setEpForm({
                  ...epForm, method: e.target.value
                })}>
                {METHODS.map(m => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                URL
              </label>
              <input
                className="input-field font-mono"
                placeholder="/api/resource/:id"
                value={epForm.url}
                onChange={e => setEpForm({
                  ...epForm, url: e.target.value
                })}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Description
            </label>
            <input
              className="input-field"
              placeholder="What does this endpoint do?"
              value={epForm.description}
              onChange={e => setEpForm({
                ...epForm, description: e.target.value
              })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Headers
            </label>
            {epForm.headers.map((h, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input
                  className="input-field flex-1"
                  placeholder="Key"
                  value={h.key}
                  onChange={e => {
                    const nh = [...epForm.headers]
                    nh[i] = { ...nh[i], key: e.target.value }
                    setEpForm({ ...epForm, headers: nh })
                  }}
                />
                <input
                  className="input-field flex-1"
                  placeholder="Value"
                  value={h.value}
                  onChange={e => {
                    const nh = [...epForm.headers]
                    nh[i] = { ...nh[i], value: e.target.value }
                    setEpForm({ ...epForm, headers: nh })
                  }}
                />
                <button
                  onClick={() => {
                    const nh = epForm.headers.filter(
                      (_, j) => j !== i)
                    setEpForm({
                      ...epForm,
                      headers: nh.length
                        ? nh : [{ key: '', value: '' }]
                    })
                  }}
                  className="p-2 text-gray-400 hover:text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button
              onClick={() => setEpForm({
                ...epForm,
                headers: [
                  ...epForm.headers, { key: '', value: '' }]
              })}
              className="text-sm text-indigo-600 font-medium">
              + Add Header
            </button>
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Request Body (JSON)
            </label>
            <textarea
              className="input-field font-mono text-sm
                         h-28 resize-none"
              placeholder='{ "key": "value" }'
              value={epForm.requestBody}
              onChange={e => setEpForm({
                ...epForm, requestBody: e.target.value
              })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium
                              text-gray-700 mb-1">
              Expected Response (JSON)
            </label>
            <textarea
              className="input-field font-mono text-sm
                         h-28 resize-none"
              placeholder='{ "id": 1, "name": "..." }'
              value={epForm.expectedResponse}
              onChange={e => setEpForm({
                ...epForm, expectedResponse: e.target.value
              })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setEpModalOpen(false)}
              className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleSaveEp}
              disabled={saving}
              className="btn-primary">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteCol}
        onClose={() => setDeleteCol(null)}
        onConfirm={handleDeleteCol}
        title="Delete Collection"
        message="This will delete the collection and all its endpoints." />
      <ConfirmDialog
        isOpen={!!deleteEp}
        onClose={() => setDeleteEp(null)}
        onConfirm={handleDeleteEp}
        title="Delete Endpoint"
        message="Are you sure you want to delete this endpoint?" />
    </div>
  )
}