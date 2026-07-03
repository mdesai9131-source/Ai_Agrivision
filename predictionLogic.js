const DISEASE_KEYWORDS = {
  rust: {
    result: 'Rust Detected',
    displayResult: 'Rust / કણિકાની રોગ',
    confidence: '86%',
    action: 'Remove infected leaves, improve airflow, and contact a local agri-input shop for fungicide advice.',
    whatToCheck: 'Look for orange-brown pustules on the leaf surface and the spread of infection to nearby leaves.',
  },
  blight: {
    result: 'Blight Detected',
    displayResult: 'Blight / બ્લાઇટ',
    confidence: '84%',
    action: 'Isolate affected plants, reduce excess moisture, and ask an extension officer for control options.',
    whatToCheck: 'Inspect the margins and tips of leaves for dark burnt patches and sudden wilting.',
  },
  mildew: {
    result: 'Mildew Detected',
    displayResult: 'Mildew / මිલ્ડ્યુ',
    confidence: '82%',
    action: 'Improve spacing and ventilation, then apply a crop-safe fungicide advised by a local expert.',
    whatToCheck: 'Check for a white powdery coating on the upper leaf surface and leaf curling.',
  },
  spot: {
    result: 'Leaf Spot Detected',
    displayResult: 'Leaf Spot / પત્રમાં દાગ',
    confidence: '88%',
    action: 'Prune affected foliage, avoid overhead irrigation, and consult a nearby agri shop for treatment choices.',
    whatToCheck: 'Look for small round spots with dark centers and yellow halos on the leaves.',
  },
  disease: {
    result: 'Possible Disease',
    displayResult: 'Possible Disease / સંભવિત રોગ',
    confidence: '78%',
    action: 'Inspect the field closely and compare with local disease photos before applying any treatment.',
    whatToCheck: 'Check for unusual discoloration, spots, wilting, or unusual growth on the crop.',
  },
  healthy: {
    result: 'Healthy Crop',
    displayResult: 'Healthy Crop / સ્વસ્થ પાક',
    confidence: '90%',
    action: 'Continue regular monitoring, balanced irrigation, and timely nutrient management.',
    whatToCheck: 'Keep checking for new discoloration, pests, or sudden changes in leaf color.',
  },
}

const CROP_KEYWORDS = {
  cotton: ['cotton'],
  wheat: ['wheat'],
  rice: ['rice'],
  maize: ['maize', 'corn'],
  tomato: ['tomato'],
  potato: ['potato'],
  sugarcane: ['sugar', 'sugarcane'],
  chickpea: ['chick', 'chickpea'],
  groundnut: ['ground', 'groundnut'],
  soybean: ['soy', 'soybean'],
  banana: ['banana'],
  mango: ['mango'],
}

export function classifyCropHealth(fileName = '', crop = '') {
  const text = `${fileName} ${crop}`.toLowerCase()
  const normalizedCrop = crop.toLowerCase()

  if (text.includes('healthy') || text.includes('green') || text.includes('fresh')) {
    return { ...DISEASE_KEYWORDS.healthy, crop: normalizeCropName(normalizedCrop) }
  }

  for (const [keyword, prediction] of Object.entries(DISEASE_KEYWORDS)) {
    if (text.includes(keyword)) {
      return { ...prediction, crop: normalizeCropName(normalizedCrop) }
    }
  }

  if (CROP_KEYWORDS[normalizedCrop] || normalizedCrop) {
    return {
      result: `Possible disease risk for ${normalizeCropName(normalizedCrop)}`,
      displayResult: `Possible disease risk / સંભવિત રોગ જોખમ`,
      confidence: '74%',
      crop: normalizeCropName(normalizedCrop),
      action: 'Inspect the crop closely and compare with local disease references before applying treatment.',
      whatToCheck: 'Check the leaves for spots, discoloration, wilting, or unusual texture changes.',
    }
  }

  return {
    result: 'Healthy Crop',
    displayResult: 'Healthy Crop / સ્વસ્થ પાક',
    confidence: '76%',
    crop: normalizeCropName(normalizedCrop),
    action: 'Continue regular field monitoring and keep the crop well watered and nourished.',
    whatToCheck: 'Look for any sudden leaf changes, dry patches, or pest damage.',
  }
}

function normalizeCropName(crop) {
  const trimmed = (crop || '').trim()
  if (!trimmed) return 'General Crop'
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}
