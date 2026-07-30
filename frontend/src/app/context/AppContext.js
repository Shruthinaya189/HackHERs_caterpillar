'use client'

import { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext()

// Pre-seeded equipment data directly from the problem statement
const INITIAL_EQUIPMENT = [
  {
    id: "EQX1001",
    type: "Excavator",
    siteId: "S003",
    checkInDate: "2025-04-01",
    checkOutDate: "2025-04-16",
    engineHoursPerDay: 1.5,
    idleHoursPerDay: 10,
    rentalDays: 15,
    lastOperatorId: "OP101",
    status: "In-Use",
    fuelLevel: 68,
    temperature: 82,
    lat: 34.0522,
    lng: -118.2437,
    dailyRate: 450,
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
    description: "CAT 320 Medium Hydraulic Excavator. Perfect for bulk earthmoving, heavy trenching, and general construction excavations."
  },
  {
    id: "EQX1002",
    type: "Crane",
    siteId: "NULL",
    checkInDate: "2025-03-10",
    checkOutDate: "2025-03-30",
    engineHoursPerDay: 0,
    idleHoursPerDay: 11,
    rentalDays: 20,
    lastOperatorId: "NULL",
    status: "Available",
    fuelLevel: 100,
    temperature: 20,
    lat: 34.0722,
    lng: -118.2637,
    dailyRate: 950,
    image: "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60",
    description: "CAT TL1255 Telehandler/Crane hybrid. Outstanding lift capacity and reach height for placing heavy structures and materials."
  },
  {
    id: "EQX1003",
    type: "Bulldozer",
    siteId: "S002",
    checkInDate: "2025-02-15",
    checkOutDate: "2025-02-11", // Overdue / Return mismatch
    engineHoursPerDay: 7.5,
    idleHoursPerDay: 0.5,
    rentalDays: 25,
    lastOperatorId: "OP203",
    status: "In-Use",
    fuelLevel: 42,
    temperature: 91,
    lat: 34.0322,
    lng: -118.2237,
    dailyRate: 600,
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
    description: "CAT D6 Track-Type Tractor / Dozer. Engineered for heavy-duty earth grading, leveling, and site clearing operations."
  },
  {
    id: "EQX1004",
    type: "Excavator",
    siteId: "S004",
    checkInDate: "2025-05-05",
    checkOutDate: "2025-05-15",
    engineHoursPerDay: 2,
    idleHoursPerDay: 9,
    rentalDays: 10,
    lastOperatorId: "OP106",
    status: "Available",
    fuelLevel: 95,
    temperature: 25,
    lat: 34.0922,
    lng: -118.2937,
    dailyRate: 450,
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
    description: "CAT 313 Small Crawler Excavator. Excellent agility and hydraulic power for residential digs, utilities work, and tight sites."
  },
  {
    id: "EQX1005",
    type: "Bulldozer",
    siteId: "S006",
    checkInDate: "2025-01-01",
    checkOutDate: "2025-01-31",
    engineHoursPerDay: 8,
    idleHoursPerDay: 0,
    rentalDays: 30,
    lastOperatorId: "OP301",
    status: "Available",
    fuelLevel: 100,
    temperature: 22,
    lat: 34.0122,
    lng: -118.2037,
    dailyRate: 600,
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
    description: "CAT D8 Large Crawler Dozer. High horse-power bulk dozer, ideal for mining operations, heavy highway work, and massive earth grading."
  },
  {
    id: "EQX1006",
    type: "Grader",
    siteId: "S001",
    checkInDate: "2025-04-05",
    checkOutDate: "2025-04-23",
    engineHoursPerDay: 3,
    idleHoursPerDay: 6,
    rentalDays: 18,
    lastOperatorId: "OP114",
    status: "In-Use",
    fuelLevel: 51,
    temperature: 85,
    lat: 34.0822,
    lng: -118.2837,
    dailyRate: 520,
    image: "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60",
    description: "CAT 140 Motor Grader. Delivers high-precision grading, road build-out leveling, ditch cutting, and fine-finish modeling."
  },
  {
    id: "EQX1007",
    type: "Excavator",
    siteId: "NULL",
    checkInDate: "2025-03-20",
    checkOutDate: "2025-04-01",
    engineHoursPerDay: 0,
    idleHoursPerDay: 12,
    rentalDays: 12,
    lastOperatorId: "NULL",
    status: "Available",
    fuelLevel: 80,
    temperature: 24,
    lat: 34.0422,
    lng: -118.2337,
    dailyRate: 450,
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
    description: "CAT 336 Heavy Crawler Excavator. Delivers maximum productivity and fuel efficiency for mining, mass excavations, and heavy infrastructure projects."
  }
]

const INITIAL_RENTALS = [
  {
    id: "RNT-9901",
    equipmentId: "EQX1001",
    consumerName: "LA Builders Group",
    consumerId: "CONS-001",
    siteId: "S003",
    startDate: "2025-04-01",
    endDate: "2025-04-16",
    status: "In-Use",
    dailyRate: 450,
    totalCost: 6750,
    penaltyPaid: 0,
    trustScoreImpact: 0
  },
  {
    id: "RNT-9903",
    equipmentId: "EQX1003",
    consumerName: "Metro Grading Inc",
    consumerId: "CONS-002",
    siteId: "S002",
    startDate: "2025-02-15",
    endDate: "2025-02-11", // Overdue return
    status: "In-Use",
    dailyRate: 600,
    totalCost: 15000,
    penaltyPaid: 0,
    trustScoreImpact: -5
  },
  {
    id: "RNT-9906",
    equipmentId: "EQX1006",
    consumerName: "Pacific Paving Ltd",
    consumerId: "CONS-003",
    siteId: "S001",
    startDate: "2025-04-05",
    endDate: "2025-04-23",
    status: "In-Use",
    dailyRate: 520,
    totalCost: 9360,
    penaltyPaid: 0,
    trustScoreImpact: 0
  }
]

const INITIAL_ALERTS = [
  {
    id: "ALT-001",
    equipmentId: "EQX1003",
    type: "Overdue Alert",
    message: "Equipment EQX1003 (Bulldozer) is overdue. Expected return date was 2025-02-11.",
    severity: "danger",
    timestamp: "2026-07-30T10:15:00Z"
  },
  {
    id: "ALT-002",
    equipmentId: "EQX1001",
    type: "Excessive Idle Alert",
    message: "Equipment EQX1001 (Excavator) is recording 10 idle hours per day, exceeding typical limits.",
    severity: "warning",
    timestamp: "2026-07-30T14:30:00Z"
  }
]

export function AppProvider({ children }) {
  const [equipment, setEquipment] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('cat_equipment')
      return stored ? JSON.parse(stored) : INITIAL_EQUIPMENT
    }
    return INITIAL_EQUIPMENT
  })

  const [rentals, setRentals] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('cat_rentals')
      return stored ? JSON.parse(stored) : INITIAL_RENTALS
    }
    return INITIAL_RENTALS
  })

  const [alerts, setAlerts] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('cat_alerts')
      return stored ? JSON.parse(stored) : INITIAL_ALERTS
    }
    return INITIAL_ALERTS
  })

  const [trustScore, setTrustScore] = useState(88)

  useEffect(() => {
    localStorage.setItem('cat_equipment', JSON.stringify(equipment))
  }, [equipment])

  useEffect(() => {
    localStorage.setItem('cat_rentals', JSON.stringify(rentals))
  }, [rentals])

  useEffect(() => {
    localStorage.setItem('cat_alerts', JSON.stringify(alerts))
  }, [alerts])

  // Custom simulator action
  const triggerAnomaly = (equipmentId, type) => {
    const eq = equipment.find(e => e.id === equipmentId)
    if (!eq) return

    let alertMsg = ''
    let severity = 'warning'
    let updatedFuel = eq.fuelLevel
    let updatedTemp = eq.temperature
    let updatedLat = eq.lat
    let updatedLng = eq.lng

    if (type === 'fuel_theft') {
      updatedFuel = Math.max(eq.fuelLevel - 22, 5) // sudden fuel drop
      alertMsg = `CRITICAL anomaly on ${equipmentId} (${eq.type}): Fuel level dropped suddenly from ${eq.fuelLevel}% to ${updatedFuel}% (Suspected Fuel Theft).`
      severity = 'danger'
    } else if (type === 'overheating') {
      updatedTemp = 108 // excessive engine temp
      alertMsg = `CRITICAL alert: ${equipmentId} (${eq.type}) engine temperature spiked to ${updatedTemp}°C. Cooling failure predicted.`
      severity = 'danger'
    } else if (type === 'geofence') {
      updatedLat = eq.lat + 0.05
      updatedLng = eq.lng - 0.05
      alertMsg = `Warning: Geofence breach detected. Equipment ${equipmentId} (${eq.type}) moved out of permitted boundary Zone S003.`
      severity = 'warning'
    } else if (type === 'excessive_idle') {
      alertMsg = `Alert: Equipment ${equipmentId} is idling at 11 hours/day, operating at <10% utilization efficiency.`
      severity = 'warning'
    }

    // Update equipment stats
    setEquipment(prev => prev.map(e => {
      if (e.id === equipmentId) {
        return {
          ...e,
          fuelLevel: updatedFuel,
          temperature: updatedTemp,
          lat: updatedLat,
          lng: updatedLng
        }
      }
      return e
    }))

    // Add alert
    const newAlert = {
      id: `ALT-${Date.now()}`,
      equipmentId,
      type: type.replace('_', ' ').toUpperCase(),
      message: alertMsg,
      severity,
      timestamp: new Date().toISOString()
    }
    setAlerts(prev => [newAlert, ...prev])
  }

  // Create booking request
  const addBooking = (bookingData) => {
    const newRental = {
      id: `RNT-${Math.floor(1000 + Math.random() * 9000)}`,
      equipmentId: bookingData.equipmentId,
      consumerName: "Metro Grading Inc",
      consumerId: "CONS-002",
      siteId: bookingData.siteId,
      startDate: bookingData.startDate,
      endDate: bookingData.endDate,
      status: "Pending",
      dailyRate: bookingData.dailyRate,
      totalCost: bookingData.totalDays * bookingData.dailyRate,
      penaltyPaid: 0,
      trustScoreImpact: 0
    }

    setRentals(prev => [newRental, ...prev])

    // Set equipment status to Reserved
    setEquipment(prev => prev.map(e => {
      if (e.id === bookingData.equipmentId) {
        return { ...e, status: "Reserved" }
      }
      return e
    }))
  }

  // Approve booking
  const approveBooking = (rentalId) => {
    const rental = rentals.find(r => r.id === rentalId)
    if (!rental) return

    setRentals(prev => prev.map(r => {
      if (r.id === rentalId) {
        return { ...r, status: "Approved" }
      }
      return r
    }))

    setEquipment(prev => prev.map(e => {
      if (e.id === rental.equipmentId) {
        return { ...e, status: "In-Use" }
      }
      return e
    }))
  }

  // Decline booking
  const declineBooking = (rentalId) => {
    const rental = rentals.find(r => r.id === rentalId)
    if (!rental) return

    setRentals(prev => prev.filter(r => r.id !== rentalId))
    setEquipment(prev => prev.map(e => {
      if (e.id === rental.equipmentId) {
        return { ...e, status: "Available" }
      }
      return e
    }))
  }

  // Check out / Check in simulator
  const checkOutEquipment = (equipmentId, operatorId, siteId) => {
    setEquipment(prev => prev.map(e => {
      if (e.id === equipmentId) {
        return {
          ...e,
          status: "In-Use",
          lastOperatorId: operatorId,
          siteId: siteId,
          checkOutDate: new Date().toISOString().split('T')[0]
        }
      }
      return e
    }))
  }

  // Return equipment (Penalty Engine & Trust score logic)
  const returnEquipment = (rentalId, damageSeverity = 'none') => {
    const rental = rentals.find(r => r.id === rentalId)
    if (!rental) return

    // Calculate penalties
    let penalty = 0
    let scoreImpact = 0
    const today = new Date("2025-04-20") // Simulator reference date
    const expectedEnd = new Date(rental.endDate)

    // Late penalty calculation (e.g. $100/day + double daily rate)
    if (today > expectedEnd) {
      const lateDays = Math.ceil((today - expectedEnd) / (1000 * 60 * 60 * 24))
      penalty += lateDays * (rental.dailyRate * 1.5)
      scoreImpact -= lateDays * 2
    }

    if (damageSeverity === 'minor') {
      penalty += 1500
      scoreImpact -= 10
    } else if (damageSeverity === 'major') {
      penalty += 5000
      scoreImpact -= 25
    }

    // Set rental status
    setRentals(prev => prev.map(r => {
      if (r.id === rentalId) {
        return {
          ...r,
          status: "Returned",
          penaltyPaid: penalty,
          trustScoreImpact: scoreImpact,
          actualEndDate: today.toISOString().split('T')[0]
        }
      }
      return r
    }))

    // Reset equipment status to Available
    setEquipment(prev => prev.map(e => {
      if (e.id === rental.equipmentId) {
        return {
          ...e,
          status: "Available",
          siteId: "NULL",
          lastOperatorId: "NULL",
          checkInDate: today.toISOString().split('T')[0]
        }
      }
      return e
    }))

    // Update Consumer Trust Score
    setTrustScore(prev => Math.max(Math.min(prev + (scoreImpact === 0 ? 2 : scoreImpact), 100), 20))

    if (penalty > 0) {
      const penaltyAlert = {
        id: `ALT-${Date.now()}`,
        equipmentId: rental.equipmentId,
        type: "PENALTY CHARGED",
        message: `Equipment ${rental.equipmentId} returned with $${penalty} penalties. Customer Trust Score updated to ${Math.max(trustScore + scoreImpact, 20)}.`,
        severity: "warning",
        timestamp: new Date().toISOString()
      }
      setAlerts(prev => [penaltyAlert, ...prev])
    }
  }

  // Clear all data back to initials (Reset button)
  const resetSimulator = () => {
    localStorage.removeItem('cat_equipment')
    localStorage.removeItem('cat_rentals')
    localStorage.removeItem('cat_alerts')
    setEquipment(INITIAL_EQUIPMENT)
    setRentals(INITIAL_RENTALS)
    setAlerts(INITIAL_ALERTS)
    setTrustScore(88)
  }

  return (
    <AppContext.Provider value={{
      equipment,
      rentals,
      alerts,
      trustScore,
      triggerAnomaly,
      addBooking,
      approveBooking,
      declineBooking,
      returnEquipment,
      checkOutEquipment,
      resetSimulator
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
