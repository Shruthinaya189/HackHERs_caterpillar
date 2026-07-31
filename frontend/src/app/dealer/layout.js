'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useApp } from '../context/AppContext'
import {
  Gauge,
  Layers,
  FileText,
  Wrench,
  RefreshCw,
  ChevronRight,
  User,
  LogOut,
  Bell,
  Search,
  Sliders,
  TrendingUp
} from 'lucide-react'
import Link from 'next/link'
import Cookies from 'js-cookie'

export default function DealerLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { alerts, rentals, resetSimulator, currentUser } = useApp()

  const pendingAlertsCount = alerts.filter(a => a.severity === 'danger').length
  const pendingRentalsCount = rentals.filter(r => ['Pending', 'pending'].includes(r.status)).length
  const totalBadge = pendingAlertsCount + pendingRentalsCount

  const handleSwitch = () => {
    Cookies.set('role', 'consumer')
    router.push('/consumer/browse')
  }

  const handleLogout = () => {
    Cookies.remove('token')
    Cookies.remove('role')
    router.push('/login')
  }

  const navigationItems = [
    { name: 'Overview Dashboard', href: '/dealer/dashboard', icon: Gauge },
    { name: 'Fleet Inventory', href: '/dealer/fleet', icon: Layers },
    { name: 'Rental Requests', href: '/dealer/rentals', icon: FileText },
    { name: 'Demand Forecast', href: '/dealer/demand', icon: TrendingUp },
    { name: 'Health & Simulator', href: '/dealer/maintenance', icon: Sliders },
  ]

  // Breadcrumb generator
  const getBreadcrumbs = () => {
    const paths = pathname.split('/').filter(p => p)
    return (
      <div className="flex items-center space-x-1 text-3xs font-mono text-zinc-500 uppercase tracking-wider">
        <Link href="/" className="hover:text-zinc-300">CAT</Link>
        {paths.map((p, idx) => {
          const href = '/' + paths.slice(0, idx + 1).join('/')
          const isLast = idx === paths.length - 1
          return (
            <div key={href} className="flex items-center space-x-1">
              <ChevronRight size={10} className="text-zinc-650" />
              {isLast ? (
                <span className="text-[#FFCD00] font-bold">{p}</span>
              ) : (
                <Link href={href} className="hover:text-zinc-300">{p}</Link>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-200 flex flex-col font-sans overflow-hidden">
      
      {/* 1. FIXED TOP NAVBAR */}
      <header className="h-14 bg-zinc-950 border-b border-zinc-900 px-6 flex justify-between items-center z-40 shrink-0">
        <div className="flex items-center space-x-6">
          <div className="bg-[#FFCD00] text-black font-black text-sm px-3.5 py-1 rounded tracking-wider shadow-md shadow-yellow-500/5">
            CAT
          </div>
          <span className="text-zinc-700 font-medium">|</span>
          <div className="hidden sm:block">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 text-zinc-600" size={14} />
              <input
                type="text"
                placeholder="Search fleet, rentals, operator codes..."
                className="w-64 pl-8 pr-4 py-1.5 bg-zinc-900 border border-zinc-850 rounded text-2xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FFCD00] transition-all"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={resetSimulator}
            className="flex items-center space-x-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-3xs font-semibold text-zinc-400 hover:text-white rounded transition-all"
            title="Reset simulation data to initial state"
          >
            <RefreshCw size={11} className="text-cat-yellow" />
            <span>Reset Demo</span>
          </button>
          
          <button className="p-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-400 hover:text-white rounded relative">
            <Bell size={13} />
            {totalBadge > 0 && (
              <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-red-600 text-white text-3xs font-bold rounded-full flex items-center justify-center">
                {totalBadge}
              </span>
            )}
          </button>

          <button
            onClick={handleSwitch}
            className="px-2.5 py-1 bg-[#FFCD00]/10 border border-[#FFCD00]/20 text-[#FFCD00] hover:bg-[#FFCD00]/20 text-3xs font-bold rounded transition-all"
          >
            Consumer View →
          </button>
          
          <div className="flex items-center space-x-2 border-l border-zinc-850 pl-3">
            <div className="h-7 w-7 rounded-full bg-zinc-850 border border-zinc-800 flex items-center justify-center text-zinc-400">
              <User size={13} />
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-3xs font-bold text-white leading-none">{currentUser?.name || currentUser?.company || 'Dealer Portal'}</p>
              <p className="text-4xs text-zinc-500 mt-0.5">{currentUser?.email || 'dealer@caterpillar.com'}</p>
            </div>
            <button onClick={handleLogout} className="p-1 text-zinc-500 hover:text-red-400">
              <LogOut size={13} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. BODY LAYOUT: SIDEBAR + CONTENT CONTAINER */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar */}
        <aside className="w-56 bg-zinc-950/40 border-r border-zinc-900 flex flex-col justify-between p-4 shrink-0 hidden md:flex">
          <div className="space-y-4">
            <div className="px-3">
              <p className="text-4xs font-bold text-zinc-650 uppercase tracking-widest">Enterprise Menu</p>
            </div>
            <nav className="space-y-0.5">
              {navigationItems.map((item) => {
                const isActive = pathname.startsWith(item.href)
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded text-2xs font-semibold transition-all relative ${
                      isActive
                        ? 'bg-zinc-900 text-white font-bold border-l-2 border-[#FFCD00]'
                        : 'text-zinc-500 hover:bg-zinc-900/60 hover:text-zinc-300'
                    }`}
                  >
                    <Icon size={14} className={isActive ? 'text-[#FFCD00]' : 'text-zinc-500'} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="p-3 bg-zinc-900/40 border border-zinc-900 rounded space-y-1.5 text-center">
            <p className="text-4xs font-extrabold text-[#FFCD00] tracking-wider font-mono">XGBoost & IsoForest</p>
            <p className="text-4xs text-zinc-500 leading-normal">FastAPI Telemetry nodes online.</p>
          </div>
        </aside>

        {/* Right Main Content Area (Dynamic Router Viewport) */}
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Breadcrumb strip */}
          <div className="h-8 bg-zinc-950/20 border-b border-zinc-900/40 px-6 flex items-center shrink-0">
            {getBreadcrumbs()}
          </div>
          
          {/* Render target page content */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8">
            {children}
          </div>
        </div>

      </div>
      
    </div>
  )
}
