import express from 'express'
import cors from 'cors'
import multer from 'multer'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { Blob } from 'node:buffer'
import { classifyCropHealth } from './predictionLogic.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'ai-agrivision-secret'
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/ai-agrivision'

app.use(cors())
app.use(express.json())

const upload = multer({ storage: multer.memoryStorage() })

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
})

const predictionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  crop: { type: String, default: 'General Crop' },
  result: { type: String, required: true },
  confidence: { type: String, default: '92%' },
  treatment: { type: String, default: 'Follow local agronomy advice.' },
  notes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
})

const User = mongoose.model('User', userSchema)
const Prediction = mongoose.model('Prediction', predictionSchema)

let mongoReady = false

async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI)
    mongoReady = true
    console.log('MongoDB connected')
  } catch (error) {
    console.warn('MongoDB unavailable, continuing with in-memory fallback:', error.message)
  }
}

const memoryUsers = []
const memoryPredictions = []

function createToken(user) {
  return jwt.sign({ id: user.id || user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required.' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' })
  }
}

function buildTreatmentSuggestion(result, crop) {
  const text = `${result}`.toLowerCase()
  if (text.includes('healthy')) {
    return `Keep monitoring ${crop} with regular field checks, balanced irrigation, and timely nutrient management.`
  }
  if (text.includes('rust')) {
    return `Remove infected leaves on ${crop}, improve airflow, and follow local agronomy guidance for a suitable fungicide application.`
  }
  if (text.includes('blight')) {
    return `Reduce humidity around ${crop}, remove affected plants, and use a recommended disease-control treatment from local agricultural advice.`
  }
  if (text.includes('mildew')) {
    return `Improve spacing and airflow for ${crop}, then apply a mildew-control treatment recommended by local agronomy experts.`
  }
  if (text.includes('spot')) {
    return `Inspect the field closely, prune affected tissue, and consult a local agri-input shop for crop-specific treatment options for ${crop}.`
  }
  return `Inspect the field closely, improve crop spacing, and follow local agronomy guidance for ${crop} before applying any treatment.`
}

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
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

function buildSupportLocations(crop, location) {
  const fallbackLat = location?.latitude || 20.5937
  const fallbackLon = location?.longitude || 78.9629
  const cropName = (crop || 'General Crop').toLowerCase()

  const locations = [
    { name: 'Kisan Input Center', type: 'Seed & fertilizer', latitude: 20.6012, longitude: 78.9756, crops: ['wheat', 'rice', 'maize', 'cotton', 'sugarcane', 'all'] },
    { name: 'Greenfield Agro Hub', type: 'Pesticides & tools', latitude: 20.5887, longitude: 78.9498, crops: ['cotton', 'tomato', 'potato', 'chickpea', 'all'] },
    { name: 'FarmCare Extension Desk', type: 'Expert guidance', latitude: 20.6154, longitude: 78.951, crops: ['rice', 'wheat', 'maize', 'all'] },
    { name: 'Rural Supply Point', type: 'Equipment rental', latitude: 20.5795, longitude: 78.9811, crops: ['cotton', 'sugarcane', 'maize', 'all'] },
  ]

  return locations
    .filter((item) => item.crops.includes(cropName) || item.crops.includes('all'))
    .map((item) => ({
      ...item,
      distanceKm: Math.round(calculateDistanceKm(fallbackLat, fallbackLon, item.latitude, item.longitude) * 10) / 10,
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 3)
}

async function saveUser(userDoc) {
  if (mongoReady) {
    return User.create(userDoc)
  }

  memoryUsers.push(userDoc)
  return userDoc
}

async function findUserByEmail(email) {
  if (mongoReady) {
    return User.findOne({ email })
  }

  return memoryUsers.find((user) => user.email === email)
}

async function savePrediction(payload) {
  if (mongoReady) {
    return Prediction.create(payload)
  }

  memoryPredictions.push(payload)
  return payload
}

async function getPredictions(userId) {
  if (mongoReady) {
    return Prediction.find({ userId }).sort({ createdAt: -1 })
  }

  return memoryPredictions.filter((item) => item.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Backend is running', mongoReady })
})

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' })
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' })
    }

    const existingUser = await findUserByEmail(email.toLowerCase())
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const newUser = await saveUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    })

    const token = createToken(newUser)
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: { id: newUser.id || newUser._id.toString(), name: newUser.name, email: newUser.email },
    })
  } catch (error) {
    return res.status(400).json({ success: false, message: 'Invalid request payload.' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email?.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' })
    }

    const user = await findUserByEmail(email.toLowerCase())
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const token = createToken(user)
    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: { id: user.id || user._id.toString(), name: user.name, email: user.email },
    })
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid request payload.' })
  }
})

app.post('/api/predict', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const file = req.file
    const crop = req.body.crop || 'General Crop'
    const location = req.body.location ? JSON.parse(req.body.location) : null

    if (!file) {
      return res.status(400).json({ success: false, message: 'Please upload an image.' })
    }

    const aiData = classifyCropHealth(file.originalname, crop)
    const result = aiData.result || 'Leaf Spot Detected'
    const displayResult = aiData.displayResult || result
    const confidence = aiData.confidence || '92%'
    const treatment = buildTreatmentSuggestion(result, crop)
    const support = buildSupportLocations(crop, location)
    const action = aiData.action || treatment
    const whatToCheck = aiData.whatToCheck || 'Inspect the crop closely and compare with local disease references before applying treatment.'

    const prediction = await savePrediction({
      userId: req.user.id,
      crop,
      result,
      confidence,
      treatment,
      notes: `AI analysis for ${crop}.`,
      createdAt: new Date().toISOString(),
    })

    return res.json({
      success: true,
      result:
      displayResult,
      confidence,
      crop,
      treatment,
      action,
      whatToCheck,
      support,
      predictionId: prediction.id || prediction._id.toString(),
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Prediction service unavailable.' })
  }
})

app.post('/api/nearby-support', authMiddleware, async (req, res) => {
  try {
    const { crop = 'General Crop', location } = req.body
    res.json({
      success: true,
      support: buildSupportLocations(crop, location),
    })
  } catch {
    res.status(500).json({ success: false, message: 'Unable to load nearby support.' })
  }
})

app.get('/api/predictions', authMiddleware, async (req, res) => {
  try {
    const predictions = await getPredictions(req.user.id)
    res.json({ success: true, predictions })
  } catch {
    res.status(500).json({ success: false, message: 'Unable to load predictions.' })
  }
})

app.listen(PORT, () => {
  console.log(`Auth backend running on http://localhost:${PORT}`)
})

connectDatabase()
