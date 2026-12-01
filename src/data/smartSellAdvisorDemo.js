const kilogramsPerUnit = { kg: 1, quintal: 100, tonne: 1000 }

const cropSynonymGroups = [
  ['rice', 'paddy'],
  ['corn', 'maize'],
  ['ragi', 'finger millet', 'nachani'],
  ['jowar', 'sorghum'],
  ['bajra', 'pearl millet'],
  ['toor', 'arhar', 'pigeon pea'],
  ['moong', 'mung', 'green gram'],
  ['urad', 'black gram'],
  ['chana', 'chickpea', 'bengal gram'],
  ['masoor', 'red lentil'],
  ['rajma', 'kidney bean'],
  ['okra', 'bhindi', 'lady finger'],
  ['brinjal', 'eggplant'],
  ['coriander', 'dhania'],
  ['turmeric', 'haldi'],
  ['chilli', 'chili', 'chillies'],
  ['groundnut', 'peanut'],
  ['soybean', 'soya'],
]

const cropCategories = [
  {
    name: 'Grains & cereals',
    crops: ['wheat', 'rice', 'paddy', 'ragi', 'millet', 'jowar', 'sorghum', 'bajra', 'maize', 'corn', 'barley'],
  },
  {
    name: 'Pulses',
    crops: ['toor', 'arhar', 'pigeon pea', 'moong', 'mung', 'green gram', 'urad', 'black gram', 'chana', 'chickpea', 'masoor', 'lentil', 'rajma', 'kidney bean', 'horse gram'],
  },
  {
    name: 'Vegetables',
    crops: ['tomato', 'potato', 'onion', 'carrot', 'cabbage', 'cauliflower', 'brinjal', 'eggplant', 'okra', 'bhindi', 'cucumber', 'spinach', 'palak', 'capsicum', 'pumpkin', 'garlic', 'ginger'],
  },
  {
    name: 'Fruits',
    crops: ['mango', 'banana', 'grape', 'papaya', 'pomegranate', 'watermelon', 'guava', 'orange', 'apple', 'jackfruit', 'lemon', 'pear', 'pineapple'],
  },
  {
    name: 'Oilseeds',
    crops: ['groundnut', 'peanut', 'sunflower', 'mustard', 'sesame', 'soybean', 'soya', 'castor'],
  },
  {
    name: 'Spices',
    crops: ['turmeric', 'haldi', 'ginger', 'garlic', 'pepper', 'cardamom', 'coriander', 'dhania', 'cumin', 'chilli', 'chili'],
  },
  {
    name: 'Commercial & plantation crops',
    crops: ['sugarcane', 'cotton', 'coffee', 'tea', 'coconut', 'arecanut', 'betel nut', 'jute'],
  },
]

const regionalMarketHubs = [
  { id: 'mysuru', name: 'Mysuru Wholesale Mandi', location: 'Mysuru, Karnataka', state: 'karnataka', tier: 'Regional Hub (~80 km)', factor: 1.035, consideration: 'Direct connectivity from south Karnataka; regular trader auctions and lower entry congestion.' },
  { id: 'bengaluru', name: 'Bengaluru Yeshwanthpur Terminal', location: 'Bengaluru, Karnataka', state: 'karnataka', tier: 'Major Metro Terminal (~110 km)', factor: 1.065, consideration: 'Consuming metro terminal with high volume turnover; requires factoring freight (~₹50–70/qtl) and APMC cess.' },
  { id: 'hubballi', name: 'Hubballi Commercial Yard', location: 'Hubballi, Karnataka', state: 'karnataka', tier: 'Regional Trade Hub (~280 km)', factor: 0.995, consideration: 'Key gateway for North Karnataka pulses and commercial crops; active processor procurement.' },
  { id: 'nashik', name: 'Nashik APMC Market', location: 'Nashik, Maharashtra', state: 'maharashtra', tier: 'Specialized Produce Mandi', factor: 1.075, consideration: 'Nationwide benchmark for vegetables and onions; volatile spot pricing and strict quality sorting.' },
  { id: 'pune', name: 'Pune Gultekdi Wholesale Market', location: 'Pune, Maharashtra', state: 'maharashtra', tier: 'Urban Wholesale Terminal', factor: 1.045, consideration: 'High retail & institutional buyer base; requires standard crate packaging and transit loss buffer.' },
  { id: 'vashi', name: 'Navi Mumbai Vashi APMC', location: 'Navi Mumbai, Maharashtra', state: 'maharashtra', tier: 'Mega Terminal Hub', factor: 1.09, consideration: 'Highest gross realization potential for premium grades; significant haulage and unloading cess apply.' },
  { id: 'hyderabad', name: 'Hyderabad Bowenpally Hub', location: 'Hyderabad, Telangana', state: 'telangana', tier: 'Metro Agricultural Terminal', factor: 1.03, consideration: 'Steady southern demand center; cold chain availability for perishables, competitive institutional bidding.' },
  { id: 'guntur', name: 'Guntur Commercial Trade Yard', location: 'Guntur, Andhra Pradesh', state: 'andhra pradesh', tier: 'Specialized Commodity Hub', factor: 1.055, consideration: 'Major national hub for chillies and commercial crops; standardized moisture and sample inspection.' },
  { id: 'ahmedabad', name: 'Ahmedabad APMC Yard', location: 'Ahmedabad, Gujarat', state: 'gujarat', tier: 'Regional Wholesale Hub', factor: 0.985, consideration: 'Active direct procurement network; competitive pricing with quick local settlement.' },
  { id: 'indore', name: 'Indore Laxmibai Nagar Mandi', location: 'Indore, Madhya Pradesh', state: 'madhya pradesh', tier: 'Central Grain & Pulse Hub', factor: 1.04, consideration: 'Major central hub for wheat, soybean, and pulses; high warehouse density and spot bidding.' },
  { id: 'jaipur', name: 'Jaipur Muhana Terminal', location: 'Jaipur, Rajasthan', state: 'rajasthan', tier: 'State Terminal Market', factor: 1.02, consideration: 'Broad buyer network across northern and western states; active seasonal procurement.' },
  { id: 'azadpur', name: 'Delhi Azadpur Terminal Market', location: 'Delhi NCR', state: 'delhi', tier: 'National Apex Terminal', factor: 1.085, consideration: 'Massive absorption capacity but distant logistics; only feasible for full truckloads or storable lots.' },
]

const cropTokenStopWords = new Set([
  'crop', 'demo', 'fresh', 'grade', 'organic', 'premium', 'sample', 'seed', 'seeds', 'the',
])

function singularize(word) {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (word.length > 4 && word.endsWith('oes')) return word.slice(0, -2)
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1)
  return word
}

function normalizePhrase(value) {
  return String(value ?? '')
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(singularize)
    .join(' ')
}

function getCropTokens(value) {
  const phrase = normalizePhrase(value)
  const tokens = new Set(phrase.split(' ').filter((token) => !cropTokenStopWords.has(token)))

  cropSynonymGroups.forEach((group) => {
    const normalizedGroup = group.map(normalizePhrase)
    if (normalizedGroup.some((term) => ` ${phrase} `.includes(` ${term} `))) {
      normalizedGroup.forEach((term) => {
        term.split(' ').forEach((token) => tokens.add(token))
      })
    }
  })

  return tokens
}

function cropsMatch(cropName, listing) {
  const cropTokens = getCropTokens(cropName)
  const listingTokens = getCropTokens(`${listing.name} ${(listing.searchTerms || []).join(' ')}`)
  return [...cropTokens].some((token) => listingTokens.has(token))
}

function getCropCategory(cropName) {
  const cropTokens = getCropTokens(cropName)
  return cropCategories.find((category) => (
    category.crops.some((crop) => [...getCropTokens(crop)].some((token) => cropTokens.has(token)))
  ))?.name ?? 'Other'
}

function median(values) {
  const sorted = [...values].sort((first, second) => first - second)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle]
}

function priceInUnit(price, fromUnit, toUnit) {
  const fromKilograms = kilogramsPerUnit[fromUnit] ?? 1
  const toKilograms = kilogramsPerUnit[toUnit] ?? 1
  return (price / fromKilograms) * toKilograms
}

function getReferenceBase(crop, quantityUnit, marketListings) {
  const usableListings = marketListings.filter((listing) => (
    Number.isFinite(Number(listing.expectedPrice)) && Number(listing.expectedPrice) > 0
  ))
  const cropListings = usableListings.filter((listing) => cropsMatch(crop, listing))
  const cropPrices = cropListings.map((listing) => (
    priceInUnit(Number(listing.expectedPrice), listing.quantityUnit, quantityUnit)
  ))

  if (cropPrices.length > 0) {
    return {
      price: median(cropPrices),
      basis: 'Crop-matched sample marketplace baseline',
    }
  }

  const category = getCropCategory(crop)
  const categoryPrices = usableListings
    .filter((listing) => listing.category === category)
    .map((listing) => priceInUnit(Number(listing.expectedPrice), listing.quantityUnit, quantityUnit))

  if (categoryPrices.length > 0) {
    return {
      price: median(categoryPrices),
      basis: `${category} category sample baseline`,
    }
  }

  const genericPerKilogram = 45
  return {
    price: genericPerKilogram * (kilogramsPerUnit[quantityUnit] ?? 1),
    basis: 'Broad illustrative agricultural baseline; custom crop estimate',
  }
}

function getMarketOptions(location) {
  const trimmedLocation = location.trim()
  const normalizedLocation = normalizePhrase(trimmedLocation)
  const locationParts = trimmedLocation.split(',').map((part) => part.trim()).filter(Boolean)
  const enteredState = normalizePhrase(locationParts[locationParts.length - 1] ?? '')

  const localMarket = {
    id: 'local-mandi',
    name: trimmedLocation ? `${trimmedLocation.split(',')[0]} Local APMC Reference` : 'Local APMC Reference',
    location: trimmedLocation || 'Local District Center',
    state: enteredState,
    tier: 'Local Mandi (~15–30 km)',
    factor: 1.00,
    consideration: 'Closest selling point; minimal freight expense (~₹15–25/qtl), zero overnight transit risk, and immediate settlement.',
  }

  const stateMatches = regionalMarketHubs.filter((m) => enteredState && m.state === enteredState && !normalizePhrase(m.location).startsWith(normalizedLocation))
  const otherMatches = regionalMarketHubs.filter((m) => !enteredState || m.state !== enteredState)

  const selectedRegional = stateMatches[0] || otherMatches[0] || regionalMarketHubs[0]
  const selectedTerminal = stateMatches[1] || otherMatches.find((m) => m.id === 'vashi' || m.id === 'bengaluru' || m.id === 'azadpur') || otherMatches[1]
  const selectedProcessor = otherMatches.find((m) => m.id !== selectedRegional.id && m.id !== selectedTerminal.id) || {
    id: 'regional-processor',
    name: 'Regional Mill & Aggregator Cluster',
    location: `${trimmedLocation.split(',')[0] || 'Central'} District Processing Zone`,
    state: enteredState,
    tier: 'Processor / Aggregator Cluster',
    factor: 1.045,
    consideration: 'Direct procurement by food processing units and bulk mills; strict adherence to moisture and quality grades.',
  }

  return [
    localMarket,
    selectedRegional,
    selectedTerminal,
    selectedProcessor,
  ]
}

function roundMoney(value) {
  return Math.round(value * 100) / 100
}

function formatDifference(value) {
  const absoluteValue = Math.abs(value)
  const formatted = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(absoluteValue)
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}₹${formatted}`
}

function getPerishability(cropName) {
  const category = getCropCategory(cropName)
  const tokens = getCropTokens(cropName)

  if (category === 'Vegetables' || category === 'Fruits') {
    if (tokens.has('potato') || tokens.has('onion') || tokens.has('garlic')) {
      return {
        level: 'Semi-perishable produce',
        badge: 'Moderate shelf life',
        guidance: `${cropName} has moderate storability (several weeks in ventilated or cold storage). Compare local spot rates against holding for late-season price improvements.`,
        transitCaution: 'Ensure adequate bag ventilation and avoid wet handling during loading to prevent rotting in transit.',
      }
    }
    return {
      level: 'Highly time-sensitive (Fresh produce)',
      badge: 'Urgent shelf life (2–5 days)',
      guidance: `${cropName} is highly perishable. Moisture loss and physical bruising during long transit (>100 km) can erode up to 5–10% of gross value. Prioritize quick turnaround or verified farmgate pickup.`,
      transitCaution: 'Requires padded crates and swift transit; do not risk distant haulage without a pre-confirmed buyer agreement.',
    }
  }

  if (['Grains & cereals', 'Pulses', 'Oilseeds'].includes(category)) {
    return {
      level: 'Storable commodity',
      badge: 'Long shelf life (6–12 months)',
      guidance: `${cropName} is a storable commodity. You are not forced into distress selling during peak harvest arrival gluts. Explore warehouse receipt options if local spot prices are temporarily low.`,
      transitCaution: 'Ensure moisture content is tested (<12–14%) to avoid deductions or pest infestation during storage or long haulage.',
    }
  }

  if (category === 'Commercial & plantation crops' || category === 'Spices') {
    return {
      level: 'Commercial / Industrial produce',
      badge: 'Processing dependent',
      guidance: `${cropName} is evaluated on commercial processing specifications (moisture, staple length, or essential compound content). Commercial mills and ginners often offer steady buyback terms.`,
      transitCaution: 'Confirm the buyer’s dock weighment standards and deductions before dispatching the consignment.',
    }
  }

  return {
    level: 'Custom agricultural lot',
    badge: 'Standard agricultural handling',
    guidance: `Handling needs for ${cropName} follow standard commodity practices. Verify packaging and moisture expectations directly with potential buyers.`,
    transitCaution: 'Request a binding quote that specifies pickup terms and freight liabilities before moving produce.',
  }
}

export function createDemoSmartSellAnalysis({
  crop,
  location,
  quantity,
  quantityUnit,
  askingPrice,
  grade,
  marketListings,
}) {
  const numericQuantity = Number(quantity)
  const numericAskingPrice = Number(askingPrice)
  const askingGross = roundMoney(numericQuantity * numericAskingPrice)
  const referenceBase = getReferenceBase(crop, quantityUnit, marketListings)
  const locationParts = location.trim().split(',').map((part) => part.trim()).filter(Boolean)
  const enteredState = normalizePhrase(locationParts[locationParts.length - 1] ?? '')

  const comparisons = getMarketOptions(location).map((market) => {
    const pricePerUnit = roundMoney(referenceBase.price * market.factor)
    const grossRevenue = roundMoney(pricePerUnit * numericQuantity)
    const grossDifference = roundMoney(grossRevenue - askingGross)
    const sameState = Boolean(enteredState && market.state && enteredState === market.state)

    return {
      ...market,
      pricePerUnit,
      differencePerUnit: roundMoney(pricePerUnit - numericAskingPrice),
      differencePercent: numericAskingPrice > 0
        ? ((pricePerUnit - numericAskingPrice) / numericAskingPrice) * 100
        : 0,
      grossRevenue,
      grossDifference,
      sameState,
    }
  })

  const prices = comparisons.map((market) => market.pricePerUnit)
  const lowestPrice = Math.min(...prices)
  const highestPrice = Math.max(...prices)
  const bestAlternative = comparisons.reduce((best, market) => (
    market.pricePerUnit > best.pricePerUnit ? market : best
  ), comparisons[0])

  let marketPositioning = 'Within prevailing range'
  let priceSummary = 'Your asking price sits comfortably within the illustrative demo reference range.'

  if (numericAskingPrice < lowestPrice) {
    marketPositioning = 'Below reference floor'
    priceSummary = `Your asking price (${formatDifference(numericAskingPrice)} / ${quantityUnit}) is below all displayed illustrative references. You may have room to negotiate higher buyer bids.`
  } else if (numericAskingPrice > highestPrice) {
    marketPositioning = 'Above reference ceiling'
    priceSummary = `Your asking price (${formatDifference(numericAskingPrice)} / ${quantityUnit}) exceeds all displayed illustrative demo references. Be prepared to substantiate this premium with superior grade, sorting, or certification.`
  }

  const grossDifference = bestAlternative.grossDifference
  const reason = grossDifference > 0
    ? `${bestAlternative.name} presents the highest illustrative reference price. At your volume of ${numericQuantity.toLocaleString('en-IN')} ${quantityUnit}, that represents an estimated gross upside of ${formatDifference(grossDifference)} versus your asking price.`
    : grossDifference < 0
      ? `Even the highest illustrative benchmark yields an estimated gross that is ${formatDifference(grossDifference)} relative to your asking price. Verify whether local buyers are willing to meet your premium.`
      : `The highest illustrative reference aligns exactly with your asking price for this volume. Check competing buyer bids on AgriConnect AI to verify market depth.`

  const quantityInKilograms = numericQuantity * (kilogramsPerUnit[quantityUnit] ?? 1)
  const perishability = getPerishability(crop)

  let sellingStrategy = ''
  if (quantityInKilograms >= 5000) {
    sellingStrategy = `This is a sizeable commercial lot (${numericQuantity.toLocaleString('en-IN')} ${quantityUnit} / ${(quantityInKilograms / 1000).toFixed(1)} MT). You have strong leverage with institutional buyers and aggregators. Consider negotiating farmgate pickup to avoid transit logistics, or split deliveries across 2–3 days to hedge against daily mandi volatility.`
  } else if (quantityInKilograms >= 1000) {
    sellingStrategy = `A medium-sized lot (${numericQuantity.toLocaleString('en-IN')} ${quantityUnit}) suitable for single-vehicle transport (such as a light commercial pickup). Obtain confirmed buyer bids with fixed weighment and moisture terms before incurring transportation expenses.`
  } else {
    sellingStrategy = `A smaller lot (${numericQuantity.toLocaleString('en-IN')} ${quantityUnit}). Freight and handling costs to a distant terminal can easily cancel out a higher quoted price. Focus on local area mandis or pool with neighboring farmers through an FPO to achieve collective scale.`
  }

  const qualityNote = grade
    ? `You selected "${grade}". Premium buyers frequently pay a 5%–12% premium for verified Grade A sorting, whereas baseline APMC mandis often trade on Fair Average Quality (FAQ).`
    : 'No grade specified. Clear grading and clean photography on AgriConnect AI improve buyer trust and reduce arbitrary price cuts during physical inspection.'

  const transportReality = `Gross revenues do not account for freight (~₹35–₹85 per quintal depending on distance), APMC cess (~1.5%–2.5%), or labor charges. A higher price in a distant mandi is only profitable if the price difference comfortably exceeds these logistics costs.`

  return {
    category: getCropCategory(crop),
    basis: referenceBase.basis,
    askingGross,
    marketPositioning,
    priceSummary,
    comparisons,
    bestAlternative,
    reason,
    perishability,
    sellingStrategy,
    qualityNote,
    transportReality,
    grossDifference,
  }
}
