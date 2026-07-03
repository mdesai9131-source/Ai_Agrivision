import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyCropHealth } from './predictionLogic.js'

test('classifies healthy-looking uploads as a healthy assessment', () => {
  const result = classifyCropHealth('healthy-cotton-leaf.jpg', 'Cotton')
  assert.equal(result.result, 'Healthy Crop')
  assert.match(result.confidence, /%$/)
})

test('detects disease-like filenames as a possible disorder', () => {
  const result = classifyCropHealth('rust-spots-on-wheat.jpg', 'Wheat')
  assert.match(result.result, /Rust|Disease|Possible/i)
})

test('returns a bilingual, farmer-friendly disease label for blight', () => {
  const result = classifyCropHealth('blight-on-tomato-leaf.jpg', 'Tomato')
  assert.match(result.result, /Blight|બ્લાઇટ/i)
  assert.match(result.displayResult, /Blight|બ્લાઇટ/i)
})
