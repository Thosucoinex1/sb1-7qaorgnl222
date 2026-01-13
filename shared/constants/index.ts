export const MARKETPLACES = {
  GUMROAD: 'gumroad',
  ETSY: 'etsy',
  SHOPIFY: 'shopify',
  LEMONSQUEEZY: 'lemonsqueezy',
} as const;

export const CMS_PLATFORMS = {
  WORDPRESS: 'wordpress',
  HTML_TAILWIND: 'html-tailwind',
  SHOPIFY: 'shopify',
  FRAMER: 'framer',
} as const;

export const AUTOMATION_FREQUENCIES = {
  MANUAL: 'manual',
  HOURLY: 'hourly',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  EVERY_3_DAYS: 'every_3_days',
} as const;

export const CRON_EXPRESSIONS = {
  hourly: '0 * * * *',
  daily: '0 0 * * *',
  weekly: '0 0 * * 0',
  every_3_days: '0 0 */3 * *',
} as const;

export const PRICING_STRATEGIES = {
  FIXED_DISCOUNT: 'fixed_discount',
  VARIABLE: 'variable',
  MANUAL: 'manual',
} as const;

export const DEFAULT_AUTOMATION_SETTINGS = {
  frequency: AUTOMATION_FREQUENCIES.DAILY,
  pricing_strategy: PRICING_STRATEGIES.FIXED_DISCOUNT,
  discount_percentage: 10,
  max_runs_per_day: 5,
  enabled: false,
  generate_per_run: 2,
  niche_focus: 'trending',
} as const;

export const AI_MODELS = {
  GPT4: 'gpt-4',
  CLAUDE_OPUS: 'claude-3-opus',
} as const;
