
export const farmerDashboardDemo = {
  season: 'Current season',
  farmer: {
    name: 'Farmer',
    initials: 'F',
    location: 'Select your location',
    farmName: 'My Farm',
  },
  metrics: [
    { label: 'Active listings', value: '0', detail: 'Your listed crops', icon: 'crops', tone: 'green' },
    { label: 'Bids received', value: '0', detail: 'Buyer offers', icon: 'bids', tone: 'gold' },
    { label: 'Completed sales', value: '0', detail: 'Completed transactions', icon: 'sales', tone: 'blue' },
    { label: 'Total earnings', value: '₹0', detail: 'Your sales earnings', icon: 'earnings', tone: 'green' },
  ],
  earnings: {
    amount: '₹0',
    comparison: '—',
    weekly: [
      { day: 'Mon', value: 0 },
      { day: 'Tue', value: 0 },
      { day: 'Wed', value: 0 },
      { day: 'Thu', value: 0 },
      { day: 'Fri', value: 0 },
      { day: 'Sat', value: 0 },
      { day: 'Sun', value: 0 },
    ],
  },
  crops: [],
  activity: [],
  insight: {
    label: 'Market information',
    title: 'Explore agricultural markets',
    description: 'Explore market information and list your crops to get started.',
    marketChange: '—',
  },
}

export const farmerDashboardNavigation = [
  { id: 'overview', label: 'Overview', icon: 'overview', description: 'Your farm activity at a glance.' },
  { id: 'crops', label: 'My Crops', icon: 'crops', description: 'Manage your crop listings.' },
  { id: 'marketplace', label: 'Marketplace', icon: 'marketplace', description: 'Explore produce and buyer demand.' },
  { id: 'market-insights', label: 'Market Insights', icon: '📈', description: 'Explore market prices and trends.' },
  { id: 'crop-recommendation', label: 'Crop Recommendation', icon: '🌱', description: 'Explore crop suitability.' },
  { id: 'bids', label: 'My Bids', icon: 'bids', description: 'Review buyer offers.' },
  { id: 'transactions', label: 'Transactions', icon: 'transactions', description: 'Track sales and payments.' },
  { id: 'advisor', label: 'AI Advisor', icon: 'advisor', description: 'Get farming guidance.' },
  { id: 'rewards', label: 'Rewards', icon: 'rewards', description: 'Explore farmer benefits.' },
  { id: 'profile', label: 'Profile', icon: 'profile', description: 'Manage your farmer profile.' },
]
