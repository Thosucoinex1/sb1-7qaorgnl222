import { useState, useEffect } from 'react'
import { Download, Loader, Download as DownloadIcon } from 'lucide-react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

export default function TemplateGallery() {
  const [templates, setTemplates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchTemplates()
  }, [filter])

  async function fetchTemplates() {
    setLoading(true)
    try {
      const params = filter !== 'all' ? { status: filter } : {}
      const response = await axios.get(`${API_BASE}/api/generator/templates`, { params })
      setTemplates(response.data || [])
    } catch (error) {
      console.error('Failed to fetch templates:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Generated Templates</h2>
        <p className="text-gray-600">View and manage your generated CMS templates</p>
      </div>

      <div className="flex gap-2">
        {['all', 'generated', 'published', 'failed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === status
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
      ) : templates.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center">
          <p className="text-gray-600">No templates found. Generate one to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div key={template.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition">
              {template.preview_image_path && (
                <div className="w-full h-48 bg-gray-200 overflow-hidden">
                  <img
                    src={`data:image/jpeg;base64,${template.preview_image_path}`}
                    alt={template.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="200"%3E%3Crect fill="%23ddd" width="300" height="200"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999" font-family="sans-serif"%3ETemplate Preview%3C/text%3E%3C/svg%3E'
                    }}
                  />
                </div>
              )}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1">{template.title}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{template.description}</p>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {template.cms_platform}
                  </span>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${
                    template.status === 'published'
                      ? 'bg-green-100 text-green-700'
                      : template.status === 'failed'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {template.status}
                  </span>
                </div>
                <button className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium transition">
                  <DownloadIcon className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
