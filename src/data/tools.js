// PRICING_DATA — all prices USD/month per seat
// Sources verified from official vendor pricing pages

export const TOOLS = {
  cursor: {
    id: 'cursor',
    name: 'Cursor',
    icon: '⌨️',
    category: 'coding',
    plans: [
      { id: 'hobby', name: 'Hobby', pricePerSeat: 0 },
      { id: 'pro', name: 'Pro', pricePerSeat: 20 },
      { id: 'business', name: 'Business', pricePerSeat: 40 },
    ],
    useCases: ['coding'],
    source: 'https://cursor.sh/pricing',
  },
  github_copilot: {
    id: 'github_copilot',
    name: 'GitHub Copilot',
    icon: '🐙',
    category: 'coding',
    plans: [
      { id: 'individual', name: 'Individual', pricePerSeat: 10 },
      { id: 'business', name: 'Business', pricePerSeat: 19 },
      { id: 'enterprise', name: 'Enterprise', pricePerSeat: 39 },
    ],
    useCases: ['coding'],
    source: 'https://github.com/features/copilot',
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    icon: '🔮',
    category: 'general',
    plans: [
      { id: 'free', name: 'Free', pricePerSeat: 0 },
      { id: 'pro', name: 'Pro', pricePerSeat: 20 },
      { id: 'max_100', name: 'Max ($100)', pricePerSeat: 100 },
      { id: 'max_200', name: 'Max ($200)', pricePerSeat: 200 },
      { id: 'team', name: 'Team', pricePerSeat: 30 },
    ],
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    source: 'https://claude.ai/pricing',
  },
  chatgpt: {
    id: 'chatgpt',
    name: 'ChatGPT',
    icon: '💬',
    category: 'general',
    plans: [
      { id: 'free', name: 'Free', pricePerSeat: 0 },
      { id: 'plus', name: 'Plus', pricePerSeat: 20 },
      { id: 'team', name: 'Team', pricePerSeat: 30 },
      { id: 'enterprise', name: 'Enterprise', pricePerSeat: 60 },
    ],
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    source: 'https://openai.com/chatgpt/pricing',
  },
  anthropic_api: {
    id: 'anthropic_api',
    name: 'Anthropic API',
    icon: '⚡',
    category: 'api',
    plans: [
      { id: 'payg', name: 'Pay-as-you-go', pricePerSeat: 0, variableCost: true },
    ],
    useCases: ['coding', 'data', 'mixed'],
    source: 'https://www.anthropic.com/pricing',
  },
  openai_api: {
    id: 'openai_api',
    name: 'OpenAI API',
    icon: '🤖',
    category: 'api',
    plans: [
      { id: 'payg', name: 'Pay-as-you-go', pricePerSeat: 0, variableCost: true },
    ],
    useCases: ['coding', 'data', 'mixed'],
    source: 'https://openai.com/api/pricing',
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    icon: '✨',
    category: 'general',
    plans: [
      { id: 'free', name: 'Free', pricePerSeat: 0 },
      { id: 'advanced', name: 'Advanced', pricePerSeat: 20 },
      { id: 'business', name: 'Business (Workspace)', pricePerSeat: 24 },
    ],
    useCases: ['writing', 'research', 'mixed'],
    source: 'https://one.google.com/about/plans',
  },
  windsurf: {
    id: 'windsurf',
    name: 'Windsurf',
    icon: '🏄',
    category: 'coding',
    plans: [
      { id: 'free', name: 'Free', pricePerSeat: 0 },
      { id: 'pro', name: 'Pro', pricePerSeat: 15 },
      { id: 'teams', name: 'Teams', pricePerSeat: 35 },
    ],
    useCases: ['coding'],
    source: 'https://windsurf.com/pricing',
  },
};

export const USE_CASES = [
  { id: 'coding', label: 'Coding / Engineering' },
  { id: 'writing', label: 'Writing / Content' },
  { id: 'data', label: 'Data / Analytics' },
  { id: 'research', label: 'Research / Analysis' },
  { id: 'mixed', label: 'Mixed / General' },
];
