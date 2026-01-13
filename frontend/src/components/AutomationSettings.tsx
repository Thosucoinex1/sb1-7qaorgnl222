import { useState, useEffect } from 'react'
import { Save, PlayCircle, Loader } from 'lucide-react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

const frequencies = [
  { value: 'manual', label: 'Manual Only' },
  { value: 'hourly', label: 'Every Hour' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'every_3_days', label: 'Every 3 Days' },
]

const strategies = [
  { value: 'fixed_discount', label: 'Fixed 10% Below Average' },
  { value: 'variable', label: 'Variable Pricing' },
  { value: 'manual', label: 'Manual Pricing' },
]

export default function AutomationSettings() {
  const [settings, setSettings] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [])

  async function fetchSettings() {
    try {
      const response = await axios.get(`${API_BASE}/api/automation/settings`)
      setSettings(response.data || {
        frequency: 'daily',
        pricing_strategy: 'fixed_discount',
        discount_percentage: 10,
        max_runs_per_day: 5,
        enabled: false,
        generate_per_run: 2,
      })
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      await axios.post(`${API_BASE}/api/automation/settings`, settings)
      alert('Settings saved successfully!')
    } catch (error) {
      setError('Failed to save settings')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  async function handleRunAutomation() {
    setRunning(true)
    setError('')
    try {
      await axios.post(`${API_BASE}/api/automation/run`)
      alert('Automation started! Check the Runs page for progress.')
    } catch (error) {
      setError('Failed to start automation')
      console.error(error)
    } finally {
      setRunning(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center"><Loader className="w-6 h-6 animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Automation Settings</h2>
        <p className="text-gray-600">Configure your template generation and publishing automation</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Automation Frequency
            </label>
            <select
              value={settings?.frequency || 'daily'}
              onChange={(e) => setSettings({ ...settings, frequency: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              {frequencies.map((freq) => (
                <option key={freq.value} value={freq.value}>
                  {freq.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pricing Strategy
            </label>
            <select
              value={settings?.pricing_strategy || 'fixed_discount'}
              onChange={(e) => setSettings({ ...settings, pricing_strategy: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              {strategies.map((strat) => (
                <option key={strat.value} value={strat.value}>
                  {strat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount Percentage
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={settings?.discount_percentage || 10}
              onChange={(e) => setSettings({ ...settings, discount_percentage: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Templates per Run
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={settings?.generate_per_run || 2}
              onChange={(e) => setSettings({ ...settings, generate_per_run: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Runs per Day
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={settings?.max_runs_per_day || 5}
              onChange={(e) => setSettings({ ...settings, max_runs_per_day: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings?.enabled || false}
              onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
              className="w-5 h-5 rounded text-indigo-600"
            />
            <span className="text-sm font-medium text-gray-700">Enable Automated Scheduling</span>
          </label>
        </div>

        {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="flex gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>

          <button
            onClick={handleRunAutomation}
            disabled={running}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {running ? <Loader className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />}
            {running ? 'Running...' : 'Run Now'}
          </button>
        </div>
      </div>
    </div>
  )
}
