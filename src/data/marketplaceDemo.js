
const cropIcons = {
  wheat: '🌾', rice: '🌾', paddy: '🌾', ragi: '🌾', millet: '🌾',
  tomato: '🍅', potato: '🥔', onion: '🧅', brinjal: '🍆',
  eggplant: '🍆', okra: '🫛', chilli: '🌶️', chili: '🌶️',
  mango: '🥭', banana: '🍌', apple: '🍎', orange: '🍊',
  grapes: '🍇', grape: '🍇', papaya: '🍈', guava: '🍐',
  coconut: '🥥', maize: '🌽', corn: '🌽', cotton: '☁️',
  groundnut: '🥜', chickpea: '🫘', chana: '🫘',
  turmeric: '🫚', ginger: '🫚', garlic: '🧄',
  carrot: '🥕', cabbage: '🥬', spinach: '🥬',
  sugarcane: '🎋', coffee: '☕', tea: '🍵',
}

export function getCropVisual(cropName, category) {
  const name = String(cropName || '').toLowerCase()

  const matchedKey = Object.keys(cropIcons).find(key =>
    name.includes(key)
  )

  return {
    icon: cropIcons[matchedKey] || '🌱',
    imageUrl: null,
    imageCredit: null,
    imageSourceUrl: null,
    searchTerms: matchedKey ? [matchedKey] : [],
  }
}

// No fictional marketplace listings.
export const marketplaceDemoListings = []

export function getMarketplaceListings(farmerSubmissions = []) {
  return farmerSubmissions.map(crop => {
    const visual = getCropVisual(crop.name, crop.category)

    return {
      ...crop,
      icon: crop.icon || visual.icon,
      imageUrl: crop.imageUrl || visual.imageUrl,
      expectedPrice: Number(crop.expectedPrice || crop.price || 0),
      quantityValue: Number(crop.quantityValue || crop.quantity || 0),
      quantityUnit: crop.quantityUnit || crop.unit || 'kg',
      searchTerms: visual.searchTerms,
      source: 'Farmer listing',
    }
  })
}
