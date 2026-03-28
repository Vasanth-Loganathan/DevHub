import { useState, useEffect } from 'react'
import { testerService } from '../api/services/testerService'
import { MethodBadge } from '../components/Badge'
import {
  History, ChevronDown, ChevronRight, Copy,
  Clock, Zap, RefreshCw, Loader2, Inbox
} from 'lucide-react'
import { toast } from 'sonner'

export default function RequestLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [detailTab, setDetailTab] = useState('response')

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)
      const data = await testerService.getMyLogs()
      setLogs(data)
    } catch (err) {
      toast.error('Failed to load request logs')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const toggleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id)
    setDetailTab('response')
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now - date
    const diffMin = Math.floor(diffMs / 60000)
    const diffHr = Math.floor(diffMs / 3600000)

    if (diffMin < 1) return 'Just now'
    if (diffMin < 60) return `${diffMin}m ago`
    if (diffHr < 24) return `${diffHr}h ago`
    return date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  const statusColor = (s) => {
    if (s >= 200 && s < 300)
      return 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200'
    if (s >= 300 && s < 400)
      return 'bg-blue-100 text-blue-700 ring-1 ring-blue-200'
    if (s >= 400 && s < 500)
      return 'bg-amber-100 text-amber-700 ring-1 ring-amber-200'
    return 'bg-red-100 text-red-700 ring-1 ring-red-200'
  }

  const formatBody = (body) => {
    if (!body) return null
    try {
      return JSON.stringify(JSON.parse(body), null, 2)
    } catch {
      return body
    }
  }

  const parseHeaders = (headers) => {
    if (!headers) return {}
    if (typeof headers === 'object') return headers
    try {
      return JSON.parse(headers)
    } catch {
      return {}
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
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row
                      sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl
                          flex items-center justify-center">
            <History size={20} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Request Logs
            </h2>
            <p className="text-sm text-gray-500">
              {logs.length} recent request{logs.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <button
          onClick={() => fetchLogs(true)}
          disabled={refreshing}
          className="btn-secondary flex items-center gap-2 text-sm">
          {refreshing
            ? <Loader2 size={16} className="animate-spin" />
            : <RefreshCw size={16} />}
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Logs Table */}
      {logs.length === 0 ? (
        <div className="card flex flex-col items-center
                        justify-center py-16 gap-4">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl
                          flex items-center justify-center">
            <Inbox size={32} className="text-gray-400" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-700 mb-1">
              No request logs yet
            </h3>
            <p className="text-sm text-gray-400 max-w-sm">
              Send some API requests from the Tester page and
              they'll show up here automatically.
            </p>
          </div>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          {/* Table Header */}
          <div className="hidden sm:grid grid-cols-12 gap-3 px-5 py-3
                          bg-gray-50 border-b border-gray-200
                          text-xs font-semibold text-gray-500 uppercase
                          tracking-wider">
            <div className="col-span-1">Method</div>
            <div className="col-span-5">URL</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Time</div>
            <div className="col-span-2">When</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-100">
            {logs.map((log, index) => {
              const isExpanded = expandedId === log.id
              return (
                <div key={log.id}
                  className="transition-colors duration-150">
                  {/* Row */}
                  <button
                    onClick={() => toggleExpand(log.id)}
                    className={`w-full grid grid-cols-1 sm:grid-cols-12
                      gap-2 sm:gap-3 px-5 py-3.5 text-left
                      hover:bg-indigo-50/50 transition-all duration-200
                      ${isExpanded
                        ? 'bg-indigo-50/70'
                        : index % 2 === 1
                          ? 'bg-gray-50/30'
                          : ''}`}>

                    {/* Method */}
                    <div className="sm:col-span-1 flex items-center
                                    gap-2">
                      {isExpanded
                        ? <ChevronDown size={14}
                          className="text-gray-400
                                       flex-shrink-0 hidden sm:block" />
                        : <ChevronRight size={14}
                          className="text-gray-400
                                       flex-shrink-0 hidden sm:block" />}
                      <MethodBadge method={log.method} />
                    </div>

                    {/* URL */}
                    <div className="sm:col-span-5 flex items-center
                                    min-w-0">
                      <span className="font-mono text-sm text-gray-700
                                       truncate">
                        {log.url}
                      </span>
                    </div>

                    {/* Status */}
                    <div className="sm:col-span-2 flex items-center">
                      <span className={`px-2.5 py-0.5 rounded-full
                        text-xs font-bold
                        ${statusColor(log.statusCode)}`}>
                        {log.statusCode}
                      </span>
                    </div>

                    {/* Response Time */}
                    <div className="sm:col-span-2 flex items-center
                                    gap-1.5">
                      <Zap size={12}
                        className="text-amber-500 flex-shrink-0" />
                      <span className="text-sm text-gray-600
                                       font-medium">
                        {log.responseTimeMs}ms
                      </span>
                    </div>

                    {/* When */}
                    <div className="sm:col-span-2 flex items-center
                                    gap-1.5">
                      <Clock size={12}
                        className="text-gray-400 flex-shrink-0" />
                      <span className="text-sm text-gray-500">
                        {formatDate(log.executedAt)}
                      </span>
                    </div>
                  </button>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div className="bg-gray-50/80 border-t
                                    border-gray-100 animate-in
                                    slide-in-from-top-2">
                      {/* Detail Tabs */}
                      <div className="border-b border-gray-200
                                      px-5 flex gap-0">
                        {['response', 'request'].map(t => (
                          <button
                            key={t}
                            onClick={() => setDetailTab(t)}
                            className={`px-4 py-2.5 text-sm
                              font-medium capitalize
                              transition-colors
                              ${detailTab === t
                                ? `text-indigo-600 border-b-2
                                   border-indigo-600`
                                : 'text-gray-500 hover:text-gray-700'
                              }`}>
                            {t === 'response'
                              ? 'Response Body'
                              : 'Request Body'
                            }
                          </button>
                        ))}
                      </div>

                      <div className="p-5">
                        {detailTab === 'response' && (
                          <div>
                            <div className="flex items-center
                                            justify-between mb-2">
                              <span className="text-xs font-semibold
                                               text-gray-500 uppercase
                                               tracking-wider">
                                Response Body
                              </span>
                              {log.responseBody && (
                                <button
                                  onClick={() =>
                                    copyToClipboard(
                                      formatBody(log.responseBody)
                                      || '')}
                                  className="p-1.5 rounded-lg
                                    hover:bg-gray-200
                                    text-gray-400
                                    hover:text-gray-600
                                    transition-colors">
                                  <Copy size={14} />
                                </button>
                              )}
                            </div>
                            {log.responseBody ? (
                              <pre className="bg-gray-900
                                text-green-400 rounded-lg p-4
                                text-xs font-mono overflow-x-auto
                                max-h-64 scrollbar-thin">
                                {formatBody(log.responseBody)}
                              </pre>
                            ) : (
                              <p className="text-sm text-gray-400
                                            italic">
                                No response body
                              </p>
                            )}
                          </div>
                        )}

                        {detailTab === 'request' && (
                          <div>
                            <div className="flex items-center
                                            justify-between mb-2">
                              <span className="text-xs font-semibold
                                               text-gray-500 uppercase
                                               tracking-wider">
                                Request Body
                              </span>
                              {log.requestBody && (
                                <button
                                  onClick={() =>
                                    copyToClipboard(
                                      formatBody(log.requestBody)
                                      || '')}
                                  className="p-1.5 rounded-lg
                                    hover:bg-gray-200
                                    text-gray-400
                                    hover:text-gray-600
                                    transition-colors">
                                  <Copy size={14} />
                                </button>
                              )}
                            </div>
                            {log.requestBody ? (
                              <pre className="bg-gray-900
                                text-blue-400 rounded-lg p-4
                                text-xs font-mono overflow-x-auto
                                max-h-64 scrollbar-thin">
                                {formatBody(log.requestBody)}
                              </pre>
                            ) : (
                              <p className="text-sm text-gray-400
                                            italic">
                                No request body
                              </p>
                            )}
                          </div>
                        )}

                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
