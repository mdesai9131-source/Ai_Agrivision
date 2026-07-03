import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveLocationFromText } from '../utils/locationUtils'

const DEFAULT_LOCATION = {
  latitude: 20.5937,
  longitude: 78.9629,
  label: 'Reference location',
}

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const toRad = (value) => (value * Math.PI) / 180
  const earthRadiusKm = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return earthRadiusKm * c
}

const buildOverpassQuery = (latitude, longitude, radiusMeters = 8000) => {
  const lat = latitude.toFixed(6)
  const lon = longitude.toFixed(6)

  return `[out:json][timeout:20];(
    node["name"]["shop"~"^(agri|agricultural|fertilizer|seed|seeds|farm|garden|hardware|input)$"](around:${radiusMeters},${lat},${lon});
    node["name"]["amenity"~"^(marketplace|agricultural|farm)$"](around:${radiusMeters},${lat},${lon});
    way["name"]["shop"~"^(agri|agricultural|fertilizer|seed|seeds|farm|garden|hardware|input)$"](around:${radiusMeters},${lat},${lon});
    way["name"]["amenity"~"^(marketplace|agricultural|farm)$"](around:${radiusMeters},${lat},${lon});
  );out center tags;`
}

const fetchNearbyShops = async (selectedCrop, latitude = DEFAULT_LOCATION.latitude, longitude = DEFAULT_LOCATION.longitude) => {
  const query = buildOverpassQuery(latitude, longitude)
  const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`)

  if (!response.ok) {
    throw new Error('Unable to load live nearby support right now.')
  }

  const data = await response.json()
  const terms = `${selectedCrop} agri farm seed fertilizer input market`.toLowerCase()

  return (data.elements || [])
    .map((element) => {
      const tags = element.tags || {}
      const name = tags.name || tags.brand || 'Nearby agri support'
      const type = tags.shop || tags.amenity || 'support point'
      const lat = element.lat ?? element.center?.lat
      const lon = element.lon ?? element.center?.lon

      if (!lat || !lon) return null

      const distanceKm = Math.round(calculateDistanceKm(latitude, longitude, lat, lon) * 10) / 10
      const combinedText = `${name} ${type}`.toLowerCase()
      const matchesCrop = combinedText.includes(selectedCrop.toLowerCase()) || terms.split(' ').some((term) => combinedText.includes(term))

      return matchesCrop
        ? {
            name,
            type: type.replace(/_/g, ' '),
            distanceKm,
            latitude: lat,
            longitude: lon,
          }
        : null
    })
    .filter(Boolean)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 4)
}

const PredictPage = () => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [crop, setCrop] = useState('Wheat')
  const [result, setResult] = useState('')
  const [treatment, setTreatment] = useState('')
  const [action, setAction] = useState('')
  const [whatToCheck, setWhatToCheck] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [locationHint, setLocationHint] = useState('Upload an image to auto-detect the crop and view nearby agri support.')
  const [locationText, setLocationText] = useState('')
  const [location, setLocation] = useState(null)
  const [locationStatus, setLocationStatus] = useState('Use your location to see nearby shops and extension centers.')
  const [nearbyShops, setNearbyShops] = useState([])
  const [shopsLoading, setShopsLoading] = useState(false)
  const [shopsError, setShopsError] = useState('')

  useEffect(() => {
    let isMounted = true

    const activeCrop = crop || 'Wheat'
    const activeLocation = location || DEFAULT_LOCATION

    const loadShops = async () => {
      setShopsLoading(true)
      setShopsError('')

      try {
        const shops = await fetchNearbyShops(activeCrop, activeLocation.latitude, activeLocation.longitude)
        if (!isMounted) return

        setNearbyShops(shops)

        if (shops.length > 0) {
          setLocationHint(`Live nearby agri support for ${activeCrop} is ready around ${activeLocation.label}.`)
        } else {
          setLocationHint(`No live nearby support was found for ${activeCrop}. Try another location or allow GPS.`)
        }
      } catch (error) {
        if (!isMounted) return

        setNearbyShops([])
        setShopsError(error.message || 'Unable to load nearby support.')
        setLocationHint('Live support lookup is temporarily unavailable. Please try again in a moment.')
      } finally {
        if (isMounted) {
          setShopsLoading(false)
        }
      }
    }

    loadShops()

    return () => {
      isMounted = false
    }
  }, [crop, location])

  const detectCropFromFileName = (fileName) => {
    const lower = fileName?.toLowerCase() || ''
    if (lower.includes('rice')) return 'Rice'
    if (lower.includes('wheat')) return 'Wheat'
    if (lower.includes('corn') || lower.includes('maize')) return 'Maize'
    if (lower.includes('tomato')) return 'Tomato'
    if (lower.includes('potato')) return 'Potato'
    if (lower.includes('cotton')) return 'Cotton'
    if (lower.includes('sugar')) return 'Sugarcane'
    if (lower.includes('chick')) return 'Chickpea'
    if (lower.includes('ground')) return 'Groundnut'
    if (lower.includes('soy')) return 'Soybean'
    if (lower.includes('banana')) return 'Banana'
    if (lower.includes('mango')) return 'Mango'
    return null
  }

  const handleFileSelection = (file) => {
    if (!file) return

    const detectedCrop = detectCropFromFileName(file.name)
    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))

    if (detectedCrop) {
      setCrop(detectedCrop)
      setLocationHint(`Crop detected as ${detectedCrop}. Nearby agri support is ready for you.`)
    } else {
      setCrop((currentCrop) => currentCrop || 'Wheat')
      setLocationHint('Image uploaded, but the crop could not be detected. Nearby support will use the current crop selection.')
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    handleFileSelection(file)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    handleFileSelection(file)
  }

  const handleUseLocation = () => {
    const typedLocation = resolveLocationFromText(locationText)

    if (typedLocation) {
      setLocation(typedLocation)
      setLocationStatus(`Using ${typedLocation.label} for nearby agri support.`)
      return
    }

    if (!navigator.geolocation) {
      setLocation(DEFAULT_LOCATION)
      setLocationStatus('Location access is not available in this browser. Enter your district or city for better nearby support.')
      return
    }

    setLocationStatus('Finding your location...')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          label: locationText || 'Current location',
        }
        setLocation(nextLocation)
        setLocationStatus(`Using ${nextLocation.label} for nearby agri support.`)
      },
      () => {
        setLocation(DEFAULT_LOCATION)
        setLocationStatus(
          locationText
            ? `GPS is unavailable right now for ${locationText}. Please allow location permission in your browser or enter a nearby city/district to continue.`
            : 'GPS is unavailable right now. Please allow location permission in your browser or enter a nearby city/district to continue.'
        )
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const handlePredict = async () => {
    if (!selectedFile) {
      setResult('Please choose an image first.')
      setTreatment('')
      setAction('')
      setWhatToCheck('')
      return
    }

    if (!crop) {
      setResult('Please choose a crop before running the analysis.')
      setTreatment('')
      setAction('')
      setWhatToCheck('')
      return
    }

    setLoading(true)
    setResult('')
    setTreatment('')
    setAction('')
    setWhatToCheck('')

    try {
      const formData = new FormData()
      formData.append('image', selectedFile)
      formData.append('crop', crop)
      formData.append('location', JSON.stringify(location || resolveLocationFromText(locationText) || DEFAULT_LOCATION))

      const token = localStorage.getItem('aiAgrivisionToken')
      const response = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Prediction failed')
      }

      setResult(`${data.result} (${data.confidence} confidence)`)
      setTreatment(data.treatment || 'Follow local agronomy guidance.')
      setAction(data.action || data.treatment || 'Follow local agronomy guidance.')
      setWhatToCheck(data.whatToCheck || 'Inspect the crop closely and compare with local disease references before applying treatment.')
      if (data.support?.length) {
        setNearbyShops(data.support)
        setLocationHint(`Nearby support for ${crop} is ready around ${location?.label || locationText || 'your area'}.`)
      }
    } catch (err) {
      setResult(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-icon">🌾</div>
          <div>
            <h2>AI Agrivision</h2>
            <p>Smart Farming</p>
          </div>
        </div>
        <nav className="sidebar-nav">
          <Link className="nav-item" to="/dashboard">🏡 Home</Link>
          <Link className="nav-item active" to="/predict">🔍 Predict</Link>
          <Link className="nav-item" to="/history">📜 History</Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <h1>Disease Detection</h1>
        <div className="workflow-steps">
          <div className="workflow-step"><span>1</span> Upload image</div>
          <div className="workflow-step"><span>2</span> Auto-detect crop</div>
          <div className="workflow-step"><span>3</span> Share location</div>
          <div className="workflow-step"><span>4</span> View nearby agri support</div>
        </div>
        <div className="predict-card">
          <div className="input-group">
            <label htmlFor="crop">Detected crop</label>
            <div className="crop-pill">{crop || 'Upload image to detect crop'}</div>
          </div>

          <label
            className={`upload-box ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={(event) => {
              event.preventDefault()
              setDragActive(true)
            }}
            onDragOver={(event) => {
              event.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={(event) => {
              event.preventDefault()
              setDragActive(false)
            }}
            onDrop={handleDrop}
          >
            <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} />
            <span>Drag & drop a crop image, or tap to upload from your phone camera/gallery</span>
          </label>

          {preview && <img src={preview} alt="Preview" className="preview-image" />}

          <div className="location-actions">
            <input
              type="text"
              value={locationText}
              onChange={(event) => setLocationText(event.target.value)}
              placeholder="Enter village, district or city"
            />
            <button type="button" className="secondary-btn" onClick={handleUseLocation}>
              Use location
            </button>
          </div>
          <p className="helper-text">{locationStatus}</p>
          <div className="location-steps">
            <p className="helper-text">Steps to allow location:</p>
            <ol>
              <li>Tap the lock icon in the browser address bar.</li>
              <li>Set Location to Allow.</li>
              <li>Refresh the page.</li>
              <li>Tap Use location again.</li>
            </ol>
          </div>

          <button type="button" className="submit-btn" onClick={handlePredict} disabled={loading}>
            {loading ? 'Analyzing...' : 'Run Prediction'}
          </button>

          {result && (
            <div className="result-box">
              <p className="result-label">Prediction saved to your history</p>
              <h3>{result}</h3>
              {treatment && <p><strong>Advice:</strong> {treatment}</p>}
              {action && <p><strong>What to do:</strong> {action}</p>}
              {whatToCheck && <p><strong>What to inspect:</strong> {whatToCheck}</p>}
            </div>
          )}

          <div className="location-card">
            <h4>Nearby agri support</h4>
            <p>{locationHint}</p>
            <div className="location-tags">
              {shopsLoading && <p className="helper-text">Searching live nearby agri support...</p>}
              {shopsError && <p className="helper-text">{shopsError}</p>}
              {!shopsLoading && nearbyShops.map((shop) => (
                <div className="location-item" key={`${shop.name}-${shop.latitude}-${shop.longitude}`}>
                  <strong>{shop.name}</strong>
                  <span>{shop.type}</span>
                  <small>{shop.distanceKm} km away</small>
                </div>
              ))}
            </div>
          </div>
          {!result && !loading && <p className="helper-text">Upload a crop image to auto-detect the crop and connect with nearby agri support.</p>}
        </div>
      </main>
    </div>
  )
}

export default PredictPage
