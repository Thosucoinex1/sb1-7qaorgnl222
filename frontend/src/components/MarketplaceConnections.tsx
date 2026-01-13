import { useState, useEffect } from 'react'
import { Plus, Check, AlertCircle, Loader } from 'lucide-react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

const marketplaces = [
  { id: 'gumroad', name: 'Gumroad', color: 'from-yellow-100 to-yellow-50', icon: '📦' },
  { id: 'etsy', name: 'Etsy', color: 'from-pink-100 to-pink-50', icon: '🎨' },
  { id: 'shopify', name: 'Shopify', color: 'from-green-100 to-green-50', icon: '🛍️' },
  { id: 'lemonsqueezy', name: 'LemonSqueezy', color: 'from-purple-100 to-purple-50', icon: '🍋' },
]

export default function MarketplaceConnections() {
  const [connections, setConnections] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState<string | null>(null)

  useEffect(() => {
    fetchConnections()
  }, [])

  async function fetchConnections() {
    try {
      const response = await axios.get(`${API_BASE}/api/marketplace/connections`)
      setConnections(response.data || [])
    } catch (error) {
      console.error('Failed to fetch connections:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleConnect(marketplaceId: string) {
    setConnecting(marketplaceId)
    try {
      const response = await axios.get(`${API_BASE}/api/auth/${marketplaceId}/init`)
      // In production, redirect to auth_url
      window.location.href = response.data.auth_url
    } catch (error) {
      console.error('Failed to initiate connection:', error)
      setConnecting(null)
    }
  }

  const getConnection = (marketplaceId: string) => {
    return connections.find((c) => c.marketplace === marketplaceId)
  }

  const isConnected = (marketplaceId: string) => {
    const connection = getConnection(marketplaceId)
    return connection?.status === 'connected'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Marketplace Connections</h2>
        <p className="text-gray-600">Connect your marketplace accounts for automatic listing publishing</p>
      </div>

      {loading ? (
        <div className="flex justify-center">
          <Loader className="w-6 h-6 animate-spin text-indigo-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {marketplaces.map((marketplace) => {
            const connected = isConnected(marketplace.id)
            const isConnecting = connecting === marketplace.id

            return (
              <div
                key={marketplace.id}
                className={`bg-gradient-to-br ${marketplace.color} rounded-lg p-6 border border-gray-200 transition hover:shadow-lg`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-3xl mb-2">{marketplace.icon}</div>
                    <h3 className="text-lg font-semibold text-gray-900">{marketplace.name}</h3>
                  </div>
                  {connected && (
                    <div className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                      <Check className="w-4 h-4" />
                      Connected
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-600 mb-4">
                  {connected ? 'Your account is connected' : 'Click to connect your account'}
                </p>

                <button
                  onClick={() => handleConnect(marketplace.id)}
                  disabled={isConnecting || connected}
                  className={`w-full py-2 rounded-lg font-medium transition flex items-center justify-center gap-2 ${
                    connected
                      ? 'bg-green-200 text-green-700 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {isConnecting ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Connecting...
                    </>
                  ) : connected ? (
                    <>
                      <Check className="w-4 h-4" />
                      Connected
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Connect
                    </>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
