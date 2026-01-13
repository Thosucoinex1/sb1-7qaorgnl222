export interface MarketplaceConnection {
  id: string;
  user_id: string;
  marketplace: 'gumroad' | 'etsy' | 'shopify' | 'lemonsqueezy';
  access_token: string;
  refresh_token?: string;
  token_expires_at?: string;
  status: 'connected' | 'disconnected' | 'error';
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface GeneratedTemplate {
  id: string;
  user_id: string;
  niche: string;
  cms_platform: 'wordpress' | 'html-tailwind' | 'shopify' | 'framer';
  title: string;
  description: string;
  zip_file_path: string;
  zip_file_size: number;
  preview_image_path: string;
  preview_images: string[];
  generation_prompt: string;
  ai_model: 'gpt-4' | 'claude-3-opus';
  status: 'generated' | 'published' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface MarketplaceListing {
  id: string;
  user_id: string;
  template_id: string;
  marketplace: 'gumroad' | 'etsy' | 'shopify' | 'lemonsqueezy';
  marketplace_product_id: string;
  marketplace_url: string;
  title: string;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'delisted';
  created_at: string;
  updated_at: string;
}

export interface AutomationRun {
  id: string;
  user_id: string;
  start_time: string;
  end_time?: string;
  status: 'running' | 'completed' | 'failed' | 'paused';
  templates_generated: number;
  listings_created: number;
  errors?: string[];
  log_data: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface AutomationSettings {
  id: string;
  user_id: string;
  frequency: 'manual' | 'hourly' | 'daily' | 'weekly' | 'every_3_days';
  custom_cron?: string;
  pricing_strategy: 'fixed_discount' | 'variable' | 'manual';
  discount_percentage?: number;
  max_runs_per_day: number;
  enabled: boolean;
  generate_per_run: number;
  niche_focus: 'all' | 'trending' | 'selected';
  selected_niches?: string[];
  created_at: string;
  updated_at: string;
}

export interface ScanResult {
  id: string;
  user_id: string;
  marketplace: 'gumroad' | 'etsy' | 'shopify';
  niche: string;
  products_count: number;
  avg_price: number;
  price_range: { min: number; max: number };
  trending_score: number;
  recent_sales_estimate: number;
  top_tags: string[];
  competitors: Array<{ name: string; price: number; reviews: number }>;
  created_at: string;
  updated_at: string;
}

export interface PricingHistory {
  id: string;
  niche: string;
  marketplace: string;
  avg_price: number;
  median_price: number;
  min_price: number;
  max_price: number;
  sample_size: number;
  created_at: string;
}

export interface OAuthState {
  marketplace: string;
  state: string;
  challenge?: string;
  created_at: number;
}
