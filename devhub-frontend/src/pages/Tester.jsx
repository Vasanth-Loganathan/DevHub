import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { collectionService } from '../api/services/collectionService'
import { endpointService } from '../api/services/endpointService'
import { environmentService } from '../api/services/environmentService'
import { testerService } from '../api/services/testerService'
import { MethodBadge } from '../components/Badge'
import { Send, Copy, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export default function Tester() {
  const { currentTeam } = useAuth()

  const [collections, setCollections] = useState([])
  const [allEndpoints, setAllEndpoints] = useState([])
  const [environments, setEnvironments] = useState([])
  const [envVariables, setEnvVariables] = useState([])

  const [selectedEpId, setSelectedEpId] = useState('')
  const [selectedEnvId, setSelectedEnvId] = useState('')
  const [method, setMethod] = useState('GET')
  const [url, setUrl] = useState('')
  const [activeTab, setActiveTab] = useState('headers')
  const [headers, setHeaders] = useState([{ key: '', value: '' }])
  const [body, setBody] = useState('')
  const [params, setParams] = useState([{ key: '', value: '' }])
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState(null)
  const [respTab, setRespTab] = useState('body')
  const [history, setHistory] = useState([])
  const [initialLoading, setInitialLoading] = useState(true)

  useEffect(() => {
    if (!currentTeam?.id) return
    fetchInitialData()
  }, [currentTeam])

  useEffect(() => {
    if (!selectedEnvId) return
    fetchEnvVariables(selectedEnvId)
  }, [selectedEnvId])

  const fetchInitialData = async () => {
    try {
      setInitialLoading(true)
      const [cols, envs] = await Promise.all([
        collectionService.getCollections(currentTeam.id),
        environmentService.getEnvironments(currentTeam.id)
      ])
      setCollections(cols)
      setEnvironments(envs)

      if (envs.length > 0) setSelectedEnvId(envs[0].id)

      const endpointPromises = cols.map(c =>
        endpointService.getEndpoints(c.id))
      const endpointArrays = await Promise.all(endpointPromises)
      setAllEndpoints(endpointArrays.flat())
    } catch (err) {
      toast.error('Failed to load data')
    } finally {
      setInitialLoading(false)
    }
  }

  const fetchEnvVariables = async (envId) => {
    try {
      const env = await environmentService.getEnvironment(
        currentTeam.id, envId, true)
      setEnvVariables(env.variables || [])
    } catch (err) {
      console.error('Failed to load env variables', err)
    }
  }

  const rawBaseUrl = envVariables.find(
    v => v.key === 'BASE_URL')?.value || ''
  // Only use base URL when a saved endpoint is selected
  const baseUrl = selectedEpId ? rawBaseUrl : ''

  const handleSelectEndpoint = (epId) => {
    setSelectedEpId(epId)
    const ep = allEndpoints.find(e => e.id === epId)
    if (ep) {
      setMethod(ep.method)
      setUrl(ep.url)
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
      setHeaders(parsedHeaders)
      setBody(ep.requestBody || '')
      setResponse(null)
    }
  }

  const handleSend = async () => {
    if (!url) return
    setLoading(true)

    const headersObj = {}
    headers.forEach(h => {
      if (h.key.trim()) headersObj[h.key] = h.value
    })

    let fullUrl = url
    if (baseUrl && !url.startsWith('http')) {
      fullUrl = baseUrl + url
    }

    const queryParams = params.filter(p => p.key.trim())
    if (queryParams.length > 0) {
      const queryString = queryParams
        .map(p => `${p.key}=${p.value}`)
        .join('&')
      fullUrl = `${fullUrl}?${queryString}`
    }

    try {
      const result = await testerService.sendRequest({
        method,
        url: fullUrl,
        headers: headersObj,
        body: body || null,
        endpointId: selectedEpId || null
      })

      const responseHeaders = result.responseHeaders || {}
      const statusCode = result.statusCode

      setResponse({
        status: statusCode,
        time: result.responseTimeMs,
        size: result.responseBody
          ? `${(result.responseBody.length / 1024).toFixed(1)} KB`
          : '0 KB',
        body: (() => {
          try {
            return JSON.stringify(
              JSON.parse(result.responseBody), null, 2)
          } catch {
            return result.responseBody || ''
          }
        })(),
        headers: responseHeaders
      })

      setHistory(prev => [{
        id: result.id,
        method,
        url: fullUrl,
        status: statusCode,
        time: result.responseTimeMs + 'ms',
        timestamp: 'just now'
      }, ...prev.slice(0, 4)])

    } catch (err) {
      toast.error('Request failed — check the URL and try again')
    } finally {
      setLoading(false)
    }
  }

  const statusColor = (s) =>
    s >= 200 && s < 300
      ? 'bg-green-100 text-green-700'
      : s >= 400
        ? 'bg-red-100 text-red-700'
        : 'bg-gray-100 text-gray-700'

  const groupedEndpoints = collections.map(c => ({
    ...c,
    endpoints: allEndpoints.filter(e => e.collectionId === c.id)
  }))

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="w-8 h-8 border-4 border-indigo-600
                         border-t-transparent rounded-full
                         animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Selectors */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium
                            text-gray-700 mb-1">
            Load from Saved Endpoints
            <span className="text-gray-400 font-normal ml-1">
              (optional)
            </span>
          </label>
          <select
            className="input-field"
            value={selectedEpId}
            onChange={e => handleSelectEndpoint(e.target.value)}>
            <option value="">Custom Request</option>
            {groupedEndpoints.map(c => (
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
        <div className="sm:w-48">
          <label className="block text-sm font-medium
                            text-gray-700 mb-1">
            Environment
          </label>
          <select
            className="input-field"
            value={selectedEnvId}
            onChange={e => setSelectedEnvId(e.target.value)}>
            {environments.map(env => (
              <option key={env.id} value={env.id}>
                {env.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Request Builder */}
      <div className="card p-0">
        <div className="flex items-center gap-2 p-3
                        border-b border-gray-200">
          <select
            className="input-field w-28 font-bold text-sm"
            value={method}
            onChange={e => setMethod(e.target.value)}>
            {METHODS.map(m => <option key={m}>{m}</option>)}
          </select>
          {baseUrl && (
            <span className="px-2 py-2.5 text-xs text-gray-400
                             whitespace-nowrap hidden sm:inline
                             bg-gray-100 rounded-l-lg border
                             border-r-0 border-gray-200">
              {baseUrl}
            </span>
          )}
          <input
            type="text"
            className="input-field flex-1 font-mono"
            placeholder="https://api.example.com/endpoint or /path"
            value={url}
            onChange={e => {
              setUrl(e.target.value)
              if (selectedEpId) setSelectedEpId('')
            }}
          />
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-0">
            {['headers', 'body', 'params'].map(t => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-4 py-2.5 text-sm font-medium
                  capitalize transition-colors
                  ${activeTab === t
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-500 hover:text-gray-700'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          {activeTab === 'headers' && (
            <div className="space-y-2">
              {headers.map((h, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className="input-field flex-1 text-sm"
                    placeholder="Key"
                    value={h.key}
                    onChange={e => {
                      const n = [...headers]
                      n[i] = { ...n[i], key: e.target.value }
                      setHeaders(n)
                    }}
                  />
                  <input
                    className="input-field flex-1 text-sm"
                    placeholder="Value"
                    value={h.value}
                    onChange={e => {
                      const n = [...headers]
                      n[i] = { ...n[i], value: e.target.value }
                      setHeaders(n)
                    }}
                  />
                </div>
              ))}
              <button
                onClick={() => setHeaders([
                  ...headers, { key: '', value: '' }])}
                className="text-sm text-indigo-600 font-medium">
                + Add Header
              </button>
            </div>
          )}
          {activeTab === 'body' && (
            <textarea
              className="input-field font-mono text-sm
                         h-40 resize-none"
              placeholder='{ "key": "value" }'
              value={body}
              onChange={e => setBody(e.target.value)}
            />
          )}
          {activeTab === 'params' && (
            <div className="space-y-2">
              {params.map((p, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className="input-field flex-1 text-sm"
                    placeholder="Key"
                    value={p.key}
                    onChange={e => {
                      const n = [...params]
                      n[i] = { ...n[i], key: e.target.value }
                      setParams(n)
                    }}
                  />
                  <input
                    className="input-field flex-1 text-sm"
                    placeholder="Value"
                    value={p.value}
                    onChange={e => {
                      const n = [...params]
                      n[i] = { ...n[i], value: e.target.value }
                      setParams(n)
                    }}
                  />
                </div>
              ))}
              <button
                onClick={() => setParams([
                  ...params, { key: '', value: '' }])}
                className="text-sm text-indigo-600 font-medium">
                + Add Param
              </button>
            </div>
          )}
        </div>

        <div className="px-4 pb-4">
          <button
            onClick={handleSend}
            disabled={loading || !url}
            className="btn-primary w-full flex items-center
                       justify-center gap-2">
            {loading
              ? <Loader2 size={18} className="animate-spin" />
              : <Send size={16} />}
            {loading ? 'Sending...' : 'Send Request'}
          </button>
        </div>
      </div>

      {/* Response */}
      <div className="card p-0">
        <div className="px-4 py-3 border-b border-gray-200
                        flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            Response
          </h3>
          {response && (
            <div className="flex items-center gap-3">
              <span className={`px-2 py-0.5 rounded text-xs
                               font-bold
                               ${statusColor(response.status)}`}>
                {response.status}
              </span>
              <span className="text-xs text-gray-500">
                {response.time}ms
              </span>
              <span className="text-xs text-gray-500">
                {response.size}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(response.body)
                  toast.success('Copied to clipboard')
                }}
                className="p-1 rounded hover:bg-gray-100
                           text-gray-400">
                <Copy size={14} />
              </button>
            </div>
          )}
        </div>
        {!response ? (
          <div className="p-12 text-center text-sm text-gray-400">
            Hit Send to see the response
          </div>
        ) : (
          <div>
            <div className="border-b border-gray-200 flex">
              {['body', 'headers'].map(t => (
                <button
                  key={t}
                  onClick={() => setRespTab(t)}
                  className={`px-4 py-2 text-sm font-medium
                    capitalize
                    ${respTab === t
                      ? 'text-indigo-600 border-b-2 border-indigo-600'
                      : 'text-gray-500'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="p-4">
              {respTab === 'body' ? (
                <pre className="bg-gray-900 text-green-400
                                rounded-lg p-4 text-xs font-mono
                                overflow-x-auto max-h-80">
                  {response.body}
                </pre>
              ) : (
                <div className="space-y-1">
                  {Object.entries(response.headers).map(
                    ([k, v]) => (
                      <div key={k} className="flex text-sm">
                        <span className="font-mono font-medium
                                         text-gray-700 w-40">
                          {k}
                        </span>
                        <span className="font-mono text-gray-500">
                          {v}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="card p-0">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900">
              Request History
            </h3>
          </div>
          <div>
            {history.map(h => (
              <button
                key={h.id}
                onClick={() => {
                  setMethod(h.method)
                  setUrl(h.url)
                  setResponse(null)
                }}
                className="w-full flex items-center gap-3 px-4
                           py-2.5 text-sm hover:bg-gray-50
                           border-b border-gray-100 last:border-0">
                <MethodBadge method={h.method} />
                <span className="font-mono text-gray-700 flex-1
                                 text-left truncate">
                  {h.url}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-xs
                                 font-bold
                                 ${statusColor(h.status)}`}>
                  {h.status}
                </span>
                <span className="text-xs text-gray-400">
                  {h.time}
                </span>
                <span className="text-xs text-gray-400
                                 hidden sm:inline">
                  {h.timestamp}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}