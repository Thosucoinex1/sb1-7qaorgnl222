import { useState, useEffect } from 'react'
import { Loader, Check, AlertCircle, Clock } from 'lucide-react'
import axios from 'axios'
import { formatDistanceToNow } from 'date-fns'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

export default function AutomationRuns() {
  const [runs, setRuns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchRuns()
    const interval = setInterval(fetchRuns, 5000)
    return () => clearInterval(interval)
  }, [])

  async function fetchRuns() {
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {}
      const response = await axios.get(`${API_BASE}/api/automation/runs`, { params })
      setRuns(response.data || [])
    } catch (error) {
      console.error('Failed to fetch runs:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Check className="w-5 h-5 text-green-600" />
      case 'running':
        return <Loader className="w-5 h-5 animate-spin text-blue-600" />
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      default:
        return <Clock className="w-5 h-5 text-gray-600" />
    }
  }

  const formatDuration = (start: string, end?: string) => {
    if (!end) return 'In progress...'
    const duration = new Date(end).getTime() - new Date(start).getTime()
    const seconds = Math.floor(duration / 1000)
    if (seconds < 60) return `${seconds}s`
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Automation Runs</h2>
        <p className="text-gray-600">Track all automation runs and their results</p>
      </div>

      <div className="flex gap-2">
        {['all', 'running', 'completed', 'failed'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              statusFilter === status
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center">
          <Loader className="w-6 h-6 animate-spin text-indigo-600" />
        </div>
      ) : runs.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center">
          <p className="text-gray-600">No runs found. Start automation to see results here!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {runs.map((run) => (
            <div key={run.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  {getStatusIcon(run.status)}
                  <div>
                    <p className="font-semibold text-gray-900">
                      Run ID: {run.id.slice(0, 12)}...
                    </p>
                    <p className="text-sm text-gray-500">
                      Started {formatDistanceToNow(new Date(run.start_time), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  run.status === 'completed'
                    ? 'bg-green-100 text-green-700'
                    : run.status === 'running'
                    ? 'bg-blue-100 text-blue-700'
                    : run.status === 'failed'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {run.status.charAt(0).toUpperCase() + run.status.slice(1)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-gray-200">
                <div>
                  <p className="text-xs text-gray-600 mb-1">Templates Generated</p>
                  <p className="text-lg font-semibold text-gray-900">{run.templates_generated}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Listings Created</p>
                  <p className="text-lg font-semibold text-gray-900">{run.listings_created}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Duration</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatDuration(run.start_time, run.end_time)}
                  </p>
                </div>
              </div>

              {run.errors && run.errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <p className="text-sm font-medium text-red-900 mb-2">Errors:</p>
                  <ul className="text-sm text-red-700 space-y-1">
                    {run.errors.map((error, i) => (
                      <li key={i}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
