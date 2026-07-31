'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useApp } from '../context/AppContext'
import { Search, Calendar, MapPin, MessageSquare, ChevronRight, User, LogOut, Shield } from 'lucide-react'
import Link from 'next/link'
import Cookies from 'js-cookie'

export default function ConsumerLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { trustScore, currentUser } = useApp()

  const handleSwitch = () => {
    Cookies.set('role', 'dealer')
    router.push('/dealer/dashboard')
  }

  const handleLogout = () => {
    Cookies.remove('token')
    Cookies.remove('role')
    router.push('/login')
  }

  const nav = [
    { name: 'Equipment Catalog', href: '/consumer/browse', icon: Search },
    { name: 'My Rentals', href: '/consumer/rentals', icon: Calendar },
    { name: 'GPS Tracking', href: '/consumer/tracking', icon: MapPin },
    { name: 'AI Assistant', href: '/consumer/assistant', icon: MessageSquare },
  ]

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
              <ChevronRight size={10} />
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
      {/* Top Navbar */}
      <header className="h-14 bg-zinc-950 border-b border-zinc-900 px-6 flex justify-between items-center z-40 shrink-0">
        <div className="flex items-center space-x-6">
          <div className="bg-[#FFCD00] text-black font-black text-sm px-3.5 py-1 rounded tracking-wider">CAT</div>
          <span className="text-zinc-700">|</span>
          <span className="text-2xs font-bold text-zinc-400 hidden sm:block uppercase tracking-wider">Consumer Portal</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded">
            <Shield size={11} className="text-emerald-400" />
            <span className="text-3xs font-semibold text-zinc-500">Trust:</span>
            <span className="text-2xs font-black text-emerald-400">{trustScore}/100</span>
          </div>
          <button onClick={handleSwitch} className="px-2.5 py-1 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-3xs font-bold rounded transition-all">← Dealer View</button>
          <div className="flex items-center gap-2 border-l border-zinc-850 pl-3">
            <div className="h-7 w-7 rounded-full bg-zinc-850 border border-zinc-800 flex items-center justify-center text-zinc-400"><User size={13} /></div>
            <div className="hidden lg:block text-left">
              <p className="text-3xs font-bold text-white leading-none">{currentUser?.name || currentUser?.company || 'Consumer Portal'}</p>
              <p className="text-4xs text-zinc-500 mt-0.5">{currentUser?.email || 'consumer@gmail.com'}</p>
            </div>
            <button onClick={handleLogout} className="p-1 text-zinc-500 hover:text-red-400"><LogOut size={13}/></button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-56 bg-zinc-950/40 border-r border-zinc-900 flex flex-col justify-between p-4 shrink-0 hidden md:flex">
          <div className="space-y-4">
            <div className="px-3"><p className="text-4xs font-bold text-zinc-650 uppercase tracking-widest">Marketplace</p></div>
            <nav className="space-y-0.5">
              {nav.map(item => {
                const isActive = pathname.startsWith(item.href)
                const Icon = item.icon
                return (
                  <Link key={item.href} href={item.href}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded text-2xs font-semibold transition-all ${isActive ? 'bg-zinc-900 text-white font-bold border-l-2 border-[#FFCD00]' : 'text-zinc-500 hover:bg-zinc-900/60 hover:text-zinc-300'}`}>
                    <Icon size={14} className={isActive ? 'text-[#FFCD00]' : 'text-zinc-500'} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>
          </div>
          <div className="p-3 bg-zinc-900/40 border border-zinc-900 rounded text-center space-y-1">
            <p className="text-4xs font-bold text-[#FFCD00]">Sentence Transformers</p>
            <p className="text-4xs text-zinc-600 leading-normal">Semantic search & Ollama LLM proxy active.</p>
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="h-8 bg-zinc-950/20 border-b border-zinc-900/40 px-6 flex items-center shrink-0">{getBreadcrumbs()}</div>
          <div className="flex-1 overflow-y-auto p-6 md:p-8">{children}</div>
        </div>
      </div>
    </div>
  )
}
