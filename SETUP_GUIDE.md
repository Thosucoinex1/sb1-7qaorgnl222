# The Factory - Complete Setup Guide

## Step 1: Prerequisites Installation

### 1.1 Install Node.js v24
```bash
# Using nvm (Node Version Manager)
nvm install 24
nvm use 24

# Or download from https://nodejs.org/
```

### 1.2 Install pnpm
```bash
npm install -g pnpm@9.0.0
```

### 1.3 Verify Installations
```bash
node --version  # Should be v24.x.x
pnpm --version  # Should be 9.0.0
```

## Step 2: Project Setup

### 2.1 Clone/Download Project
```bash
cd /path/to/the-factory
```

### 2.2 Install Dependencies
```bash
pnpm install
```

### 2.3 Create Environment Files
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

## Step 3: Supabase Configuration

### 3.1 Create Supabase Project
1. Go to https://app.supabase.com
2. Click "New project"
3. Enter project name and password
4. Select region (closest to you)
5. Wait for project to initialize

### 3.2 Get Credentials
1. Go to Project Settings
2. Copy Database URL
3. Go to API section
4. Copy anon public key
5. Copy service role key

### 3.3 Configure Backend .env
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### 3.4 Apply Database Migrations
The migrations are automatically created in `/backend/src/migrations/`. They will be applied when the backend starts.

Key tables created:
- marketplace_connections
- generated_templates
- marketplace_listings
- automation_runs
- automation_settings
- scan_results
- pricing_history

## Step 4: Marketplace API Configuration

### 4.1 Gumroad Setup (Priority)

**Create OAuth Application:**
1. Go to https://app.gumroad.com/settings/api
2. Click "Create" under API keys
3. Copy API key
4. Create OAuth app:
   - Name: "The Factory"
   - Redirect URL: `http://localhost:3000/api/auth/gumroad/callback`

**Update .env:**
```bash
GUMROAD_CLIENT_ID=your_gumroad_client_id
GUMROAD_CALLBACK_URL=http://localhost:3000/api/auth/gumroad/callback
```

### 4.2 Etsy API Setup

**Create OAuth Application:**
1. Go to https://developer.etsy.com
2. Click "Create App"
3. Fill in app details
4. Accept terms
5. Copy Client ID

**Update .env:**
```bash
ETSY_CLIENT_ID=your_etsy_client_id
ETSY_CALLBACK_URL=http://localhost:3000/api/auth/etsy/callback
ETSY_API_KEY=your_api_key (optional for scanning)
```

### 4.3 Shopify Setup

**Create OAuth Application:**
1. Go to https://shopify.dev/app/dashboard
2. Create new app
3. Set redirect URLs:
   - `http://localhost:3000/api/auth/shopify/callback`
4. Copy Client ID

**Update .env:**
```bash
SHOPIFY_CLIENT_ID=your_shopify_client_id
SHOPIFY_CALLBACK_URL=http://localhost:3000/api/auth/shopify/callback
SHOPIFY_SHOP_NAME=your-store.myshopify.com
```

### 4.4 LemonSqueezy Setup

**Create OAuth Application:**
1. Go to https://app.lemonsqueezy.com
2. Settings > API
3. Create new OAuth app
4. Set redirect: `http://localhost:3000/api/auth/lemonsqueezy/callback`

**Update .env:**
```bash
LEMONSQUEEZY_CLIENT_ID=your_lemonsqueezy_client_id
LEMONSQUEEZY_CALLBACK_URL=http://localhost:3000/api/auth/lemonsqueezy/callback
```

## Step 5: AI API Configuration

### 5.1 OpenAI Setup

1. Go to https://platform.openai.com/api-keys
2. Create new secret key
3. Copy key

**Update .env:**
```bash
OPENAI_API_KEY=sk-your_openai_key_here
```

**Verify Credit:**
- Go to https://platform.openai.com/account/billing/overview
- Ensure you have credits or active subscription

### 5.2 Anthropic (Claude) Setup (Optional)

1. Go to https://console.anthropic.com
2. Create new API key
3. Copy key

**Update .env:**
```bash
ANTHROPIC_API_KEY=your_anthropic_key_here
```

## Step 6: Frontend Configuration

### 6.1 Update Frontend .env
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_API_BASE_URL=http://localhost:3000
```

## Step 7: Running the Project

### 7.1 Start Backend
```bash
cd backend
pnpm dev
```

Backend runs on: http://localhost:3000

### 7.2 Start Frontend (New Terminal)
```bash
cd frontend
pnpm dev
```

Frontend runs on: http://localhost:5173

### 7.3 Access Dashboard
Open browser to: http://localhost:5173

## Step 8: First-Time Usage

### 8.1 Create Account
1. Click "Create Account" on login page
2. Enter email and password
3. Account is created in Supabase

### 8.2 Connect Marketplace
1. Go to "Marketplaces" section
2. Click "Connect" on Gumroad
3. Login to Gumroad
4. Grant permissions
5. Return to app - connection is saved

### 8.3 Configure Automation
1. Go to "Automation" section
2. Set frequency (e.g., "Daily")
3. Set templates per run (e.g., 2)
4. Enable automation if desired
5. Click "Save Settings"

### 8.4 Run Automation
1. Click "Run Now" button
2. Watch progress on "Runs" page
3. Generated templates appear in "Templates"
4. Published listings appear on connected marketplaces

## Step 9: Production Deployment

### 9.1 Build Projects
```bash
pnpm build
```

### 9.2 Deploy Backend
- Deploy to: Heroku, Railway, Vercel, AWS, GCP, etc.
- Environment variables must be set in production
- Database must be accessible

### 9.3 Deploy Frontend
- Build output: `frontend/dist`
- Deploy to: Vercel, Netlify, AWS S3, Cloudflare Pages, etc.
- Update API base URL to production backend

### 9.4 Production Environment Variables
```bash
# Update all API callback URLs to production domain
GUMROAD_CALLBACK_URL=https://your-domain.com/api/auth/gumroad/callback
ETSY_CALLBACK_URL=https://your-domain.com/api/auth/etsy/callback
# ... etc for all marketplaces
```

## Step 10: Monitoring & Maintenance

### 10.1 Check Logs
```bash
# Backend logs are printed to console
# Frontend errors appear in browser console

# Production: Set up proper logging service
```

### 10.2 Monitor Database
1. Go to Supabase dashboard
2. Check "Database" section
3. Monitor storage usage
4. Check RLS policies are active

### 10.3 Update API Keys Periodically
- Regenerate OAuth tokens annually
- Rotate API keys
- Monitor API usage and quotas

## Troubleshooting

### "pnpm not found"
```bash
npm install -g pnpm@9.0.0
# Then use: /usr/local/bin/pnpm or add to PATH
```

### "Supabase connection failed"
- Check credentials in .env
- Verify database is online
- Check firewall/network

### "AI generation failed"
- Verify API keys are correct
- Check API credits/quotas
- Review API rate limits

### "Marketplace connection failed"
- Verify OAuth credentials
- Check callback URLs match configuration
- Ensure marketplace account is active

### "Build errors"
```bash
# Clean and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Type check
pnpm type-check

# Lint
pnpm lint
```

## Quick Reference

### Commands
```bash
pnpm dev              # Start development
pnpm build            # Build for production
pnpm type-check       # Check TypeScript
pnpm lint             # Lint code
pnpm install          # Install dependencies
```

### URLs
- Dashboard: http://localhost:5173
- Backend: http://localhost:3000
- Supabase: https://app.supabase.com

### Key Directories
- Backend API: `/backend/src/api/`
- Services: `/backend/src/services/`
- React Components: `/frontend/src/components/`
- Database Types: `/shared/types/`

## Support

If you encounter issues:
1. Check this guide first
2. Review error messages carefully
3. Check component-specific documentation
4. Create GitHub issue with details

---

**Happy automating! 🏭**
