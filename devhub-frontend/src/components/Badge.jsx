const roleColors = {
  PROJECT_MANAGER: 'bg-purple-100 text-purple-700',
  DEVELOPER: 'bg-blue-100 text-blue-700',
  VIEWER: 'bg-gray-100 text-gray-600',
  // fallbacks for display strings
  'Project Manager': 'bg-purple-100 text-purple-700',
  Developer: 'bg-blue-100 text-blue-700',
  Viewer: 'bg-gray-100 text-gray-600',
}

const roleLabels = {
  PROJECT_MANAGER: 'Project Manager',
  DEVELOPER: 'Developer',
  VIEWER: 'Viewer',
}

const methodColors = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  PUT: 'bg-amber-100 text-amber-700',
  PATCH: 'bg-orange-100 text-orange-700',
  DELETE: 'bg-red-100 text-red-700',
}

const severityColors = {
  LOW: 'bg-gray-100 text-gray-600',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
  // fallbacks
  Low: 'bg-gray-100 text-gray-600',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-orange-100 text-orange-700',
  Critical: 'bg-red-100 text-red-700',
}

const severityLabels = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
}

const statusColors = {
  OPEN: 'bg-red-100 text-red-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  RESOLVED: 'bg-green-100 text-green-700',
  PENDING: 'bg-amber-100 text-amber-700',
  // fallbacks
  Open: 'bg-red-100 text-red-700',
  'In Progress': 'bg-amber-100 text-amber-700',
  Resolved: 'bg-green-100 text-green-700',
  Pending: 'bg-amber-100 text-amber-700',
}

const statusLabels = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  PENDING: 'Pending',
}

export function RoleBadge({ role }) {
  const label = roleLabels[role] || role
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5
                      rounded-full text-xs font-medium
                      ${roleColors[role] || 'bg-gray-100 text-gray-600'}`}>
      {label}
    </span>
  )
}

export function MethodBadge({ method }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5
                      rounded text-xs font-bold uppercase
                      tracking-wide
                      ${methodColors[method] || 'bg-gray-100 text-gray-600'}`}>
      {method}
    </span>
  )
}

export function SeverityBadge({ severity }) {
  const label = severityLabels[severity] || severity
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5
                      rounded-full text-xs font-medium
                      ${severityColors[severity] || 'bg-gray-100 text-gray-600'}`}>
      {label}
    </span>
  )
}

export function StatusBadge({ status }) {
  const label = statusLabels[status] || status
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5
                      rounded-full text-xs font-medium
                      ${statusColors[status] || 'bg-gray-100 text-gray-600'}`}>
      {label}
    </span>
  )
}
