export const LOCATION_LOOKUP = {
  hyderabad: { latitude: 17.385, longitude: 78.4867, label: 'Hyderabad' },
  secunderabad: { latitude: 17.4399, longitude: 78.4983, label: 'Secunderabad' },
  bangalore: { latitude: 12.9716, longitude: 77.5946, label: 'Bangalore' },
  chennai: { latitude: 13.0827, longitude: 80.2707, label: 'Chennai' },
  mumbai: { latitude: 19.076, longitude: 72.8777, label: 'Mumbai' },
  delhi: { latitude: 28.6139, longitude: 77.209, label: 'Delhi' },
  pune: { latitude: 18.5204, longitude: 73.8567, label: 'Pune' },
  kolkata: { latitude: 22.5726, longitude: 88.3639, label: 'Kolkata' },
  jaipur: { latitude: 26.9124, longitude: 75.7873, label: 'Jaipur' },
  lucknow: { latitude: 26.8467, longitude: 80.9462, label: 'Lucknow' },
  ahmedabad: { latitude: 23.0225, longitude: 72.5714, label: 'Ahmedabad' },
  surat: { latitude: 21.1702, longitude: 72.5714, label: 'Surat' },
  vizag: { latitude: 17.6868, longitude: 83.2185, label: 'Visakhapatnam' },
  vijayawada: { latitude: 16.5062, longitude: 80.648, label: 'Vijayawada' },
  warangal: { latitude: 17.9689, longitude: 79.5941, label: 'Warangal' },
  coimbatore: { latitude: 11.0168, longitude: 76.9558, label: 'Coimbatore' },
  madurai: { latitude: 9.9252, longitude: 78.1198, label: 'Madurai' },
  trichy: { latitude: 10.7905, longitude: 78.7047, label: 'Trichy' },
  salem: { latitude: 11.6643, longitude: 78.146, label: 'Salem' },
  hubli: { latitude: 15.3647, longitude: 75.124, label: 'Hubli' },
  mysore: { latitude: 12.2958, longitude: 76.6394, label: 'Mysore' },
  kochi: { latitude: 9.9312, longitude: 76.2673, label: 'Kochi' },
  thiruvananthapuram: { latitude: 8.5241, longitude: 76.9366, label: 'Thiruvananthapuram' },
  bala: { latitude: 22.7196, longitude: 71.6503, label: 'Bala, Surendranagar' },
  surendranagar: { latitude: 22.7201, longitude: 71.6542, label: 'Surendranagar, Gujarat' },
  gujarat: { latitude: 22.2587, longitude: 71.1924, label: 'Gujarat' },
}

export function resolveLocationFromText(text, lookup = LOCATION_LOOKUP) {
  const normalized = (text || '').trim().toLowerCase()
  if (!normalized) return null

  const entries = Object.entries(lookup)
  const directMatch = entries.find(([key]) => normalized.includes(key))
  if (directMatch) {
    return {
      latitude: directMatch[1].latitude,
      longitude: directMatch[1].longitude,
      label: directMatch[1].label,
    }
  }

  const tokens = normalized.split(/[^a-z]+/).filter(Boolean)
  const tokenMatch = entries.find(([key]) => tokens.includes(key))
  if (tokenMatch) {
    return {
      latitude: tokenMatch[1].latitude,
      longitude: tokenMatch[1].longitude,
      label: tokenMatch[1].label,
    }
  }

  return null
}
