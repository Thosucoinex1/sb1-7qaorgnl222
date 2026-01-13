import { Home, Link2, Settings, Zap, Gallery, BarChart3 } from 'lucide-react'

interface SidebarProps {
  open: boolean
  setOpen: (open: boolean) => void
  currentPage: string
  setCurrentPage: (page: string) => void
}

export default function Sidebar({ open, setOpen, currentPage, setCurrentPage }: SidebarProps) {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'connections', label: 'Marketplaces', icon: Link2 },
    { id: 'settings', label: 'Automation', icon: Settings },
    { id: 'templates', label: 'Templates', icon: Gallery },
    { id: 'runs', label: 'Runs', icon: Zap },
  ]

  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`${
          open ? 'translate-x-0' : '-translate-x-full'
        } fixed lg:relative w-64 h-screen bg-gray-900 text-white transition-transform duration-300 z-40 overflow-y-auto`}
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <span>🏭</span> Factory
          </h2>
        </div>

        <nav className="px-4 py-6 space-y-2">
          {menuItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setCurrentPage(id)
                setOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                currentPage === id
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </nav>

        <div className="px-4 py-6 border-t border-gray-700">
          <p className="text-xs text-gray-400">v1.0.0</p>
        </div>
      </div>
    </>
  )
}
