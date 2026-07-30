'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'

export default function Login() {
  const router = useRouter()
  const [isRegister, setIsRegister] = useState(false)
  const [role, setRole] = useState('consumer') // 'consumer' or 'dealer'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [phone, setPhone] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login'
    const payload = isRegister 
      ? { email, password, name, role, company: company || null, phone: phone || null }
      : { email, password }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      let data
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        data = await response.json()
      } else {
        const text = await response.text()
        throw new Error(text || `Server responded with status ${response.status}`)
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Authentication operation failed')
      }

      if (isRegister) {
        setSuccess('Registration successful! Please sign in with your credentials.')
        setIsRegister(false)
      } else {
        // Sign in successful
        Cookies.set('token', data.access_token, { expires: 1 })
        Cookies.set('role', data.user.role, { expires: 1 })
        
        if (data.user.role === 'dealer') {
          router.push('/dealer/dashboard')
        } else {
          router.push('/consumer/browse')
        }
      }
    } catch (err) {
      console.error(err)
      setError(err.message || 'Could not connect to authentication services.')
    } finally {
      setLoading(false)
    }
  }

  // Fallback direct bypass link for hackathon judges
  const handleBypassDemo = () => {
    const mockToken = `mock-jwt-token-${role}`
    Cookies.set('token', mockToken, { expires: 1 })
    Cookies.set('role', role, { expires: 1 })
    if (role === 'dealer') {
      router.push('/dealer/dashboard')
    } else {
      router.push('/consumer/browse')
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-zinc-900 to-zinc-950">
      <div className="w-full max-w-md p-8 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center px-4 py-2 bg-[#FFCD00] text-black font-extrabold text-xl rounded-lg tracking-wider mb-2">
            CAT RENTAL
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {isRegister ? 'Create Account' : 'Access Portal'}
          </h2>
          <p className="text-zinc-400 text-xs">
            {isRegister ? 'Register your profile in our MongoDB registry' : 'Sign in to manage equipment or book rentals'}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 rounded-lg border border-zinc-850">
          <button
            type="button"
            onClick={() => setRole('consumer')}
            className={`py-2 text-xs font-semibold rounded-md transition-all ${
              role === 'consumer'
                ? 'bg-[#FFCD00] text-black shadow-sm font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Consumer
          </button>
          <button
            type="button"
            onClick={() => setRole('dealer')}
            className={`py-2 text-xs font-semibold rounded-md transition-all ${
              role === 'dealer'
                ? 'bg-[#FFCD00] text-black shadow-sm font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Dealer
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-[#FFCD00]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Company Name</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Metro Grading Inc"
                  className="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-[#FFCD00]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1-213-555-0142"
                  className="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-[#FFCD00]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === 'dealer' ? 'dealer@caterpillar.com' : 'contractor@gmail.com'}
              className="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-[#FFCD00]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-[#FFCD00]"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-lg text-red-400 text-xs leading-relaxed font-mono">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-900/30 rounded-lg text-emerald-400 text-xs font-medium">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#FFCD00] hover:bg-[#E5A900] text-black font-bold rounded-lg transition-all text-sm shadow-md shadow-yellow-500/5 flex items-center justify-center"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
            ) : (
              isRegister ? 'Register Account' : `Log in as ${role === 'dealer' ? 'Dealer' : 'Consumer'}`
            )}
          </button>
        </form>

        <div className="flex flex-col gap-3 pt-2 border-t border-zinc-800 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
              setSuccess('')
            }}
            className="text-xs text-[#FFCD00] hover:underline"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
          </button>

          <button
            type="button"
            onClick={handleBypassDemo}
            className="text-3xs text-zinc-500 hover:text-zinc-300 font-mono tracking-wider bg-zinc-950 py-1.5 rounded border border-zinc-850 hover:border-zinc-800 transition-all uppercase"
          >
            ⚡ Bypass & Run Offline Demo (Local State)
          </button>
        </div>
      </div>
    </div>
  )
}
