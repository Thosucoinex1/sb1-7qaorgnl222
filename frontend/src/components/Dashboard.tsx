import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { LogOut, Menu, X } from 'lucide-react'
import Sidebar from './Sidebar'
import MarketplaceConnections from './MarketplaceConnections'
import AutomationSettings from './AutomationSettings'
import TemplateGallery from './TemplateGallery'
import AutomationRuns from './AutomationRuns'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

export default function Dashboard({ session }: any) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [currentPage, setCurrentPage] = useState('overview')
  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'connections':
        return <MarketplaceConnections />
      case 'settings':
        return <AutomationSettings />
      case 'templates':
        return <TemplateGallery />
      case 'runs':
        return <AutomationRuns />
      default:
        return <Overview />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <h1 className="text-2xl font-bold text-gray-900 hidden sm:block">The Factory</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{session.user?.email}</span>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-700"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {renderPage()}
          </div>
        </div>
      </div>
    </div>
  )
}

function Overview() {
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Welcome to The Factory</h2>
        <p className="text-gray-600 mb-4">
          Automate your CMS template generation and listing across multiple marketplaces.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Connect Marketplaces</h3>
            <p className="text-sm text-blue-700">Link your Gumroad, Etsy, Shopify accounts</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-2">Configure Automation</h3>
            <p className="text-sm text-green-700">Set up smart defaults and scheduling</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
            <h3 className="font-semibold text-purple-900 mb-2">Generate & Publish</h3>
            <p className="text-sm text-purple-700">Auto-generate and list templates</p>
          </div>
        </div>
      </div>
    </div>
  )
}
