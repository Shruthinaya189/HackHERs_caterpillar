'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function DealerPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/dealer/dashboard')
  }, [router])

  return (
    <div className="flex justify-center items-center h-full text-zinc-500 font-mono text-3xs">
      REDIRECTING TO ENTERPRISE DASHBOARD...
    </div>
  )
}
