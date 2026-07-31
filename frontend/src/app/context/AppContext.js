'use client'

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { equipmentApi, rentalsApi, authApi } from '../../services/api'
import Cookies from 'js-cookie'

const AppContext = createContext()

export function AppProvider({ children }) {
  const [equipment, setEquipment] = useState([])
  const [rentals, setRentals] = useState([])
  const [alerts, setAlerts] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [trustScore, setTrustScore] = useState(88)
  const [loading, setLoading] = useState(true)

  const isMockToken = () => {
    const token = Cookies.get('token')
    return !token || token.startsWith('mock-')
  }

  // ─── Fetch current user from /api/auth/me ───────────────────────────────────
  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await authApi.getMe()
      setCurrentUser(res.data)
      if (res.data?.trust_score != null) setTrustScore(res.data.trust_score)
    } catch {
      // Use cookie role as fallback
      const role = Cookies.get('role')
      if (role) setCurrentUser({ role, name: role === 'dealer' ? 'Dealer' : 'Consumer' })
    }
  }, [])

  // ─── Fetch equipment from real API ──────────────────────────────────────────
  const fetchEquipment = useCallback(async () => {
    if (isMockToken()) {
      // Use local mock data when demo bypass is active
      setEquipment(MOCK_EQUIPMENT)
      return
    }
    try {
      const res = await equipmentApi.getAll()
      const normalized = res.data.map(eq => ({
        ...eq,
        id: eq._id || eq.id,
        engineHoursPerDay: eq.engine_hours_per_day ?? 0,
        idleHoursPerDay: eq.idle_hours_per_day ?? 0,
        fuelLevel: eq.fuel_level ?? 80,
        temperature: eq.engine_temp_c ?? eq.temperature ?? 25,
        healthScore: eq.health_score ?? 85,
        dailyRate: eq.daily_rate ?? 450,
        lat: eq.lat ?? 11.02,
        lng: eq.lng ?? 77.01,
      }))
      setEquipment(normalized)
    } catch {
      setEquipment(MOCK_EQUIPMENT)
    }
  }, [])

  // ─── Fetch rentals from real API ─────────────────────────────────────────────
  const fetchRentals = useCallback(async () => {
    if (isMockToken()) {
      setRentals(MOCK_RENTALS)
      return
    }
    try {
      const res = await rentalsApi.getAll()
      const normalized = res.data.map(r => ({
        ...r,
        id: r._id || r.id,
        equipmentId: r.equipment_id,
        consumerName: r.consumer_name,
        consumerId: r.consumer_id,
        siteId: r.site_id,
        startDate: r.start_date,
        endDate: r.end_date,
        dailyRate: r.daily_rate,
        totalCost: r.total_cost,
        penaltyPaid: r.penalty_paid ?? 0,
        trustScoreImpact: r.trust_score_impact ?? 0,
      }))
      setRentals(normalized)
    } catch {
      setRentals(MOCK_RENTALS)
    }
  }, [])

  // ─── Initial data load ───────────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await Promise.all([fetchCurrentUser(), fetchEquipment(), fetchRentals()])
      setLoading(false)
    }
    init()
  }, [fetchCurrentUser, fetchEquipment, fetchRentals])

  // ─── Add booking (calls real API) ─────────────────────────────────────────────
  const addBooking = async (bookingData) => {
    if (isMockToken()) {
      // Local state only for demo bypass
      const newRental = {
        id: `RNT-${Math.floor(1000 + Math.random() * 9000)}`,
        equipmentId: bookingData.equipmentId,
        consumerName: currentUser?.name || 'Demo Consumer',
        consumerId: currentUser?.id || 'CONS-DEMO',
        siteId: bookingData.siteId,
        startDate: bookingData.startDate,
        endDate: bookingData.endDate,
        status: 'Pending',
        dailyRate: bookingData.dailyRate,
        totalCost: bookingData.totalDays * bookingData.dailyRate,
        penaltyPaid: 0,
        trustScoreImpact: 0,
      }
      setRentals(prev => [newRental, ...prev])
      setEquipment(prev => prev.map(e => e.id === bookingData.equipmentId ? { ...e, status: 'Reserved' } : e))
      return newRental
    }
    try {
      const payload = {
        equipment_id: bookingData.equipmentId,
        site_id: bookingData.siteId,
        start_date: bookingData.startDate,
        end_date: bookingData.endDate,
        daily_rate: bookingData.dailyRate,
        total_days: bookingData.totalDays,
      }
      await rentalsApi.create(payload)
      await Promise.all([fetchRentals(), fetchEquipment()])
    } catch (err) {
      throw new Error(err.response?.data?.detail || 'Booking failed')
    }
  }

  // ─── Approve booking (dealer) ─────────────────────────────────────────────────
  const approveBooking = async (rentalId) => {
    if (isMockToken()) {
      setRentals(prev => prev.map(r => r.id === rentalId ? { ...r, status: 'Approved' } : r))
      return
    }
    await rentalsApi.approve(rentalId)
    await Promise.all([fetchRentals(), fetchEquipment()])
  }

  // ─── Decline booking (dealer) ─────────────────────────────────────────────────
  const declineBooking = async (rentalId) => {
    if (isMockToken()) {
      setRentals(prev => prev.filter(r => r.id !== rentalId))
      return
    }
    await rentalsApi.decline(rentalId)
    await Promise.all([fetchRentals(), fetchEquipment()])
  }

  // ─── Return equipment (dealer check-in) ──────────────────────────────────────
  const returnEquipment = async (rentalId, damageSeverity = 'none') => {
    if (isMockToken()) {
      const rental = rentals.find(r => r.id === rentalId)
      let penalty = 0, scoreImpact = 0
      if (damageSeverity === 'minor') { penalty = 1500; scoreImpact = -10 }
      else if (damageSeverity === 'major') { penalty = 5000; scoreImpact = -25 }
      setRentals(prev => prev.map(r => r.id === rentalId ? { ...r, status: 'Returned', penaltyPaid: penalty, trustScoreImpact: scoreImpact } : r))
      setEquipment(prev => prev.map(e => e.id === rental?.equipmentId ? { ...e, status: 'Available' } : e))
      setTrustScore(prev => Math.max(Math.min(prev + (scoreImpact === 0 ? 2 : scoreImpact), 100), 20))
      return
    }
    await rentalsApi.return(rentalId, damageSeverity)
    await Promise.all([fetchRentals(), fetchEquipment(), fetchCurrentUser()])
  }

  // ─── Trigger anomaly (Isolation Forest call via aiService) ───────────────────
  const triggerAnomaly = (equipmentId, type) => {
    const eq = equipment.find(e => e.id === equipmentId)
    if (!eq) return
    let alertMsg = '', severity = 'warning', updatedFuel = eq.fuelLevel, updatedTemp = eq.temperature, updatedLat = eq.lat, updatedLng = eq.lng
    if (type === 'fuel_theft') { updatedFuel = Math.max(eq.fuelLevel - 22, 5); alertMsg = `CRITICAL: ${equipmentId} (${eq.type}) fuel dropped ${eq.fuelLevel}% → ${updatedFuel}% (Suspected Theft).`; severity = 'danger' }
    else if (type === 'overheating') { updatedTemp = 108; alertMsg = `CRITICAL: ${equipmentId} (${eq.type}) engine temp spiked to ${updatedTemp}°C. Cooling failure.`; severity = 'danger' }
    else if (type === 'geofence') { updatedLat = (eq.lat || 11.02) + 0.05; updatedLng = (eq.lng || 77.01) - 0.05; alertMsg = `GEOFENCE BREACH: ${equipmentId} (${eq.type}) moved out of permitted boundary.`; severity = 'warning' }
    else if (type === 'excessive_idle') { alertMsg = `IDLE ALERT: ${equipmentId} (${eq.type}) idling 11+ hrs/day at <10% utilization.`; severity = 'warning' }
    setEquipment(prev => prev.map(e => e.id === equipmentId ? { ...e, fuelLevel: updatedFuel, temperature: updatedTemp, lat: updatedLat, lng: updatedLng } : e))
    setAlerts(prev => [{
      id: `ALT-${Date.now()}`, equipmentId, type: type.replace('_', ' ').toUpperCase(),
      message: alertMsg, severity, timestamp: new Date().toISOString()
    }, ...prev])
  }

  const checkOutEquipment = (equipmentId, operatorId, siteId) => {
    setEquipment(prev => prev.map(e => e.id === equipmentId ? { ...e, status: 'In-Use', lastOperatorId: operatorId, siteId } : e))
  }

  const resetSimulator = () => {
    setEquipment(MOCK_EQUIPMENT)
    setRentals(MOCK_RENTALS)
    setAlerts([])
    setTrustScore(88)
  }

  const refreshData = async () => {
    await Promise.all([fetchEquipment(), fetchRentals(), fetchCurrentUser()])
  }

  return (
    <AppContext.Provider value={{
      equipment, rentals, alerts, currentUser, trustScore, loading,
      addBooking, approveBooking, declineBooking, returnEquipment,
      triggerAnomaly, checkOutEquipment, resetSimulator, refreshData,
      setAlerts,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}

// ─── MOCK DATA (fallback when using demo bypass or backend offline) ─────────────
const MOCK_EQUIPMENT = [
  { id: 'EQX1001', type: 'Excavator', status: 'Available', fuelLevel: 68, temperature: 82, engineHoursPerDay: 1.5, idleHoursPerDay: 10, healthScore: 87, engine_hours_per_day: 1.5, idle_hours_per_day: 10, engine_temp_c: 82, health_score: 87, capacity_tons: 25, fuel_consumed_l_day: 45, hydraulic_pressure_psi: 3500, vibration_level_hz: 10.5, total_engine_hours: 3200, dailyRate: 450, lat: 11.02, lng: 77.01, description: 'CAT 320 Medium Hydraulic Excavator. Perfect for bulk earthmoving, heavy trenching, and general construction excavations.', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60' },
  { id: 'EQX1002', type: 'Crane', status: 'Available', fuelLevel: 100, temperature: 20, engineHoursPerDay: 0, idleHoursPerDay: 11, healthScore: 95, engine_hours_per_day: 0, idle_hours_per_day: 11, engine_temp_c: 20, health_score: 95, capacity_tons: 50, fuel_consumed_l_day: 20, hydraulic_pressure_psi: 0, vibration_level_hz: 2, total_engine_hours: 1200, dailyRate: 950, lat: 11.04, lng: 77.03, description: 'CAT TL1255 Telehandler/Crane hybrid. Outstanding lift capacity and reach height for placing heavy structures.', image: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60' },
  { id: 'EQX1003', type: 'Bulldozer', status: 'Available', fuelLevel: 42, temperature: 91, engineHoursPerDay: 7.5, idleHoursPerDay: 0.5, healthScore: 64, engine_hours_per_day: 7.5, idle_hours_per_day: 0.5, engine_temp_c: 91, health_score: 64, capacity_tons: 40, fuel_consumed_l_day: 78, hydraulic_pressure_psi: 4200, vibration_level_hz: 18, total_engine_hours: 5800, dailyRate: 600, lat: 11.00, lng: 77.00, description: 'CAT D6 Track-Type Tractor / Dozer. Engineered for heavy-duty earth grading, leveling, and site clearing operations.', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60' },
  { id: 'EQX1004', type: 'Excavator', status: 'Available', fuelLevel: 95, temperature: 25, engineHoursPerDay: 2, idleHoursPerDay: 9, healthScore: 94, engine_hours_per_day: 2, idle_hours_per_day: 9, engine_temp_c: 25, health_score: 94, capacity_tons: 15, fuel_consumed_l_day: 35, hydraulic_pressure_psi: 3200, vibration_level_hz: 7, total_engine_hours: 1800, dailyRate: 450, lat: 11.06, lng: 77.05, description: 'CAT 313 Small Crawler Excavator. Excellent agility for residential digs, utilities work, and tight sites.', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60' },
  { id: 'EQX1005', type: 'Bulldozer', status: 'Available', fuelLevel: 100, temperature: 22, engineHoursPerDay: 8, idleHoursPerDay: 0, healthScore: 58, engine_hours_per_day: 8, idle_hours_per_day: 0, engine_temp_c: 88, health_score: 58, capacity_tons: 55, fuel_consumed_l_day: 90, hydraulic_pressure_psi: 4500, vibration_level_hz: 22, total_engine_hours: 6200, dailyRate: 600, lat: 10.98, lng: 76.99, description: 'CAT D8 Large Crawler Dozer. High horsepower for mining operations, heavy highway work, and massive earth grading.', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60' },
  { id: 'EQX1006', type: 'Grader', status: 'Available', fuelLevel: 51, temperature: 85, engineHoursPerDay: 3, idleHoursPerDay: 6, healthScore: 75, engine_hours_per_day: 3, idle_hours_per_day: 6, engine_temp_c: 85, health_score: 75, capacity_tons: 18, fuel_consumed_l_day: 42, hydraulic_pressure_psi: 3800, vibration_level_hz: 12, total_engine_hours: 2600, dailyRate: 520, lat: 11.03, lng: 77.02, description: 'CAT 140 Motor Grader. High-precision grading, road build-out leveling, ditch cutting, and fine-finish modeling.', image: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60' },
  { id: 'EQX1007', type: 'Excavator', status: 'Available', fuelLevel: 80, temperature: 24, engineHoursPerDay: 0, idleHoursPerDay: 12, healthScore: 82, engine_hours_per_day: 0, idle_hours_per_day: 12, engine_temp_c: 24, health_score: 82, capacity_tons: 35, fuel_consumed_l_day: 15, hydraulic_pressure_psi: 0, vibration_level_hz: 2.5, total_engine_hours: 4400, dailyRate: 450, lat: 11.01, lng: 77.00, description: 'CAT 336 Heavy Crawler Excavator. Maximum productivity and fuel efficiency for mining, mass excavations, and heavy infrastructure.', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60' },
]

const MOCK_RENTALS = [
  { id: 'RNT-9901', equipmentId: 'EQX1001', consumerName: 'LA Builders Group', consumerId: 'CONS-001', siteId: 'S003', startDate: '2025-04-01', endDate: '2025-04-16', status: 'Pending', dailyRate: 450, totalCost: 6750, penaltyPaid: 0, trustScoreImpact: 0 },
  { id: 'RNT-9903', equipmentId: 'EQX1003', consumerName: 'Metro Grading Inc', consumerId: 'CONS-002', siteId: 'S002', startDate: '2025-02-15', endDate: '2025-02-11', status: 'In-Use', dailyRate: 600, totalCost: 15000, penaltyPaid: 0, trustScoreImpact: -5 },
]
