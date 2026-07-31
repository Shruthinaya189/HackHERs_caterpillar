'use client'
import { useEffect, useRef } from 'react'
import { useApp } from '../../context/AppContext'
import { MapPin, Fuel, Thermometer, Clock } from 'lucide-react'

export default function TrackingPage() {
  const { equipment, rentals } = useApp()
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const offsetRef = useRef(0)

  const active = rentals.filter(r => r.status === 'In-Use' || r.status === 'Approved')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Grid
      ctx.strokeStyle = '#18181B'
      ctx.lineWidth = 1
      for (let x = 0; x < canvas.width; x += 30) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke() }
      for (let y = 0; y < canvas.height; y += 30) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke() }

      // Site zones
      const zones = [
        { x:40, y:40, w:110, h:90, label:'ZONE S001', color:'rgba(255,205,0,' },
        { x:240, y:60, w:120, h:90, label:'ZONE S003', color:'rgba(56,189,248,' },
        { x:420, y:130, w:100, h:80, label:'ZONE S002', color:'rgba(167,139,250,' },
      ]
      zones.forEach(z => {
        ctx.fillStyle = z.color + '0.04)'
        ctx.strokeStyle = z.color + '0.25)'
        ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 4); ctx.fill(); ctx.stroke()
        ctx.fillStyle = z.color + '0.7)'
        ctx.font = 'bold 9px monospace'
        ctx.fillText(z.label, z.x+8, z.y+16)
      })

      // Draw paths and animated dots for each active rental
      const colors = ['#FFCD00','#38BDF8','#A78BFA','#34D399']
      active.forEach((r, i) => {
        const color = colors[i % colors.length]
        const sx = 80 + i*60, sy = 80 + i*20
        const ex = 300 + i*40, ey = 130 + i*30
        const mx = (sx+ex)/2, my = Math.min(sy,ey) - 40

        ctx.strokeStyle = color + '60'
        ctx.setLineDash([5,5])
        ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.moveTo(sx,sy); ctx.quadraticCurveTo(mx,my,ex,ey); ctx.stroke()
        ctx.setLineDash([])

        const t = ((offsetRef.current + i*25) % 100) / 100
        const cx2 = (1-t)*(1-t)*sx + 2*(1-t)*t*mx + t*t*ex
        const cy2 = (1-t)*(1-t)*sy + 2*(1-t)*t*my + t*t*ey

        ctx.fillStyle = color + '18'
        ctx.beginPath(); ctx.arc(cx2, cy2, 14, 0, Math.PI*2); ctx.fill()
        ctx.fillStyle = color
        ctx.beginPath(); ctx.arc(cx2, cy2, 5, 0, Math.PI*2); ctx.fill()
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 7px monospace'
        ctx.fillText(r.equipmentId, cx2+9, cy2+3)
      })

      offsetRef.current = (offsetRef.current + 0.18) % 100
      animRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(animRef.current)
  }, [active])

  return (
    <div className="space-y-5 max-w-7xl">
      <div>
        <h2 className="text-sm font-bold text-white">Live GPS Tracking</h2>
        <p className="text-2xs text-zinc-500 mt-0.5">Real-time equipment position simulation � Los Angeles Metro operations area</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Canvas Map */}
        <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-2xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
              <MapPin size={12} className="text-[#FFCD00]" /> Live Equipment Coordinates
            </p>
            <span className="flex items-center gap-1.5 text-3xs text-emerald-400 font-mono">
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping"></span> RADAR ACTIVE
            </span>
          </div>
          <div className="rounded border border-zinc-900 overflow-hidden">
            <canvas ref={canvasRef} width={580} height={280} className="w-full bg-[#060608]" />
          </div>
          <p className="text-4xs text-zinc-600 font-mono text-center">GPS simulation � 34.0�N 118.2�W � Site zones S001 / S002 / S003</p>
        </div>

        {/* Telemetry cards */}
        <div className="space-y-3">
          <p className="text-2xs font-bold text-white uppercase tracking-wide">Live Telemetry Feed</p>
          {active.length === 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800 rounded p-5 text-center">
              <p className="text-3xs text-zinc-600">No equipment in field. Submit a booking from the catalog.</p>
            </div>
          ) : (
            active.map(r => {
              const eq = equipment.find(e => e.id === r.equipmentId)
              if (!eq) return null
              return (
                <div key={r.id} className="bg-zinc-900/40 border border-zinc-800 rounded p-4 space-y-3 font-mono text-2xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[#FFCD00] font-bold">{eq.id}</span>
                    <span className="text-3xs text-zinc-600">{eq.type} � {r.siteId}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ['Fuel', `${eq.fuelLevel}%`, eq.fuelLevel<30, Fuel],
                      ['Temp', `${eq.temperature}�C`, eq.temperature>100, Thermometer],
                      ['Engine hrs', `${eq.engineHoursPerDay}/day`, false, Clock],
                      ['Idle hrs', `${eq.idleHoursPerDay}/day`, eq.idleHoursPerDay>10, Clock],
                    ].map(([k, v, alert, Icon]) => (
                      <div key={k} className="p-2 bg-zinc-950/60 border border-zinc-900 rounded">
                        <p className="text-4xs text-zinc-600 flex items-center gap-1"><Icon size={9} />{k}</p>
                        <p className={`font-bold mt-0.5 text-3xs ${alert ? 'text-red-400 animate-pulse' : 'text-zinc-200'}`}>{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="text-4xs text-zinc-600 font-mono">{eq.lat?.toFixed(4)}�N, {Math.abs(eq.lng)?.toFixed(4)}�W</div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
