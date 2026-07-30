'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
export default function ConsumerRoot() {
  const router = useRouter()
  useEffect(() => { router.replace('/consumer/browse') }, [router])
  return <div className="flex justify-center items-center h-full text-zinc-500 font-mono text-3xs">LOADING CONSUMER PORTAL...</div>
}
