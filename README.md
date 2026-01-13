# The Factory - Autonomous CMS Template Generation & Multi-Marketplace Publishing

An autonomous system that analyzes market trends, generates complete CMS templates using AI, packages them as ZIP files, and automatically lists them across Gumroad, Etsy, Shopify, and LemonSqueezy.

## Project Structure

```
the-factory/
├── backend/              # Express.js + Node.js backend
│   ├── src/
│   │   ├── api/         # API route handlers
│   │   ├── services/    # Core business logic
│   │   └── utils/       # Utilities and helpers
│   └── package.json
├── frontend/            # React + Vite dashboard
│   ├── src/
│   │   ├── components/  # React components
│   │   └── main.tsx     # Entry point
│   └── package.json
├── shared/              # Shared types and constants
│   ├── types/
│   └── constants/
└── package.json
```

## Tech Stack

- **Backend**: Node.js v24, Express, TypeScript
- **Frontend**: React 18, Vite 3, Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI (GPT-4) & Anthropic (Claude)
- **Package Manager**: pnpm 9.0.0
- **Template Generation**: Full CMS file generation + ZIP packaging
- **Preview Generation**: Puppeteer + Sharp for screenshots and mockups
- **Marketplace Integration**: Gumroad (priority), Etsy, Shopify, LemonSqueezy

## Key Features

### 1. Template Generation Engine
- **WordPress**: theme files (style.css, functions.php, index.php, etc.)
- **HTML/Tailwind**: responsive HTML with Tailwind CSS
- **Shopify**: Liquid templates with sections and snippets
- **Framer**: React components with Framer Motion
- **AI-Powered**: Uses OpenAI/Claude to generate production-ready code
- **Niche-Specific**: Generates content relevant to market analysis

### 2. ZIP Packaging & Preview Generation
- Complete folder structure with all files
- ZIP archive creation using adm-zip
- Screenshot generation with Puppeteer
- Multiple preview formats (main image, thumbnail, mockup)
- Device mockup overlays (laptop, mobile, tablet)
- File integrity validation

### 3. Marketplace Integration

#### Gumroad (Priority)
- Full OAuth 2.0 authentication
- Product creation and management
- File upload for digital products
- Sales statistics tracking

#### Multi-Platform Support (Framework Ready)
- **Etsy**: API v3 integration
- **Shopify**: Theme marketplace publishing
- **LemonSqueezy**: Product creation with variants

### 4. Marketplace Analysis & Scanning
- Gumroad, Etsy, Shopify scanner integration
- Trend scoring algorithm
- Competitor price analysis
- Automatic pricing (10% below average)
- Top tags extraction

### 5. Automation Orchestration
- Node-cron based scheduling
- User-configurable frequencies:
  - Manual only
  - Hourly
  - Daily
  - Weekly
  - Every 3 days
- Complete workflow: Scan → Analyze → Generate → Package → Publish
- Detailed run logging and error tracking

### 6. React Dashboard (Vite 3)
- **Marketplace Connections**: Connect/manage OAuth accounts
- **Automation Settings**: Configure frequency, pricing, generation counts
- **Template Gallery**: View generated templates with previews
- **Automation Runs**: Monitor all automation cycles
- **Real-time Status**: Live updates on running processes
- **Responsive UI**: Works on mobile and desktop

## Installation & Setup

### Prerequisites
- Node.js v24
- pnpm 9.0.0
- Supabase account
- API keys: OpenAI, Anthropic (optional)
- Marketplace accounts: Gumroad, Etsy, Shopify, LemonSqueezy

### Installation

```bash
# Install pnpm globally
npm install -g pnpm@9.0.0

# Install all dependencies
pnpm install

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Configure your environment variables
# Edit backend/.env with your Supabase and API credentials
# Edit frontend/.env with Supabase and API URL
```

### Environment Variables

**Backend (.env)**
```
NODE_ENV=development
PORT=3000
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
GUMROAD_CLIENT_ID=your_gumroad_client_id
ETSY_CLIENT_ID=your_etsy_client_id
SHOPIFY_CLIENT_ID=your_shopify_client_id
LEMONSQUEEZY_CLIENT_ID=your_lemonsqueezy_client_id
```

**Frontend (.env)**
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_BASE_URL=http://localhost:3000
```

### Running the Project

```bash
# Development
pnpm dev

# This starts:
# - Backend: http://localhost:3000
# - Frontend: http://localhost:5173

# Build for production
pnpm build

# Type checking
pnpm type-check

# Linting
pnpm lint
```

## Database Schema

### Tables

1. **marketplace_connections**: OAuth tokens and connection status
2. **generated_templates**: Metadata for generated templates
3. **marketplace_listings**: Published listings across marketplaces
4. **automation_runs**: Automation cycle logs and results
5. **automation_settings**: User automation configuration
6. **scan_results**: Marketplace scan data and analysis
7. **pricing_history**: Historical pricing data by niche

All tables have:
- Row Level Security (RLS) enabled
- User ownership enforcement
- Proper indexing for performance

## API Endpoints

### Authentication
- `GET /api/auth/{marketplace}/init` - Start OAuth flow
- `GET /api/auth/{marketplace}/callback` - OAuth callback

### Template Generation
- `POST /api/generator/generate` - Generate new template
- `GET /api/generator/templates` - List generated templates
- `POST /api/generator/validate` - Validate ZIP integrity
- `GET /api/generator/download/:template_id` - Download template

### Marketplace Publishing
- `POST /api/publisher/publish` - Publish listing
- `GET /api/publisher/listings` - Get all listings
- `GET /api/publisher/listings/:listing_id` - Get listing details
- `POST /api/publisher/unpublish/:listing_id` - Delist product

### Marketplace Scanner
- `POST /api/scanner/scan` - Start marketplace scan
- `GET /api/scanner/results` - Get scan results
- `GET /api/scanner/trends` - Get trending niches

### Automation
- `GET /api/automation/settings` - Get automation settings
- `POST /api/automation/settings` - Update settings
- `POST /api/automation/run` - Trigger manual run
- `GET /api/automation/runs` - Get automation history

### Marketplaces
- `GET /api/marketplace/connections` - List all connections
- `GET /api/marketplace/connections/:marketplace` - Get connection status
- `POST /api/marketplace/connections/:marketplace/status` - Update status

## Template Generation Workflow

1. **Input**: Niche + CMS Platform + AI Model
2. **Code Generation**: AI generates complete, production-ready code
3. **File Creation**: Creates full folder structure for platform
4. **Dynamic Content**: Injects niche-specific content
5. **ZIP Packaging**: Compresses all files into single archive
6. **Preview Generation**: Creates screenshots with Puppeteer
7. **Mockup Creation**: Adds device frames to previews
8. **Database Storage**: Saves metadata and file paths
9. **Publishing**: Uploads to selected marketplaces

## Automation Workflow

```
┌─────────────────┐
│  Trigger (Cron) │
└────────┬────────┘
         │
         ▼
    ┌────────────┐
    │   Scan     │ (Analyze market trends)
    └────┬───────┘
         │
         ▼
    ┌────────────┐
    │  Analyze   │ (Select trending niche)
    └────┬───────┘
         │
         ▼
    ┌────────────┐
    │  Generate  │ (Create templates)
    └────┬───────┘
         │
         ▼
    ┌────────────┐
    │  Package   │ (Create ZIPs)
    └────┬───────┘
         │
         ▼
    ┌────────────┐
    │  Publish   │ (List on marketplaces)
    └────┬───────┘
         │
         ▼
    ┌────────────┐
    │   Log Run  │ (Store results)
    └────────────┘
```

## Gumroad Integration (Priority)

### OAuth 2.0 Flow
1. User clicks "Connect Gumroad"
2. Redirects to Gumroad authorization
3. User grants permissions
4. Callback stores access token
5. System can now publish products

### Publishing Flow
1. Generate template ZIP
2. Create product on Gumroad
3. Upload ZIP file to product
4. Set pricing (auto-calculated based on market)
5. Add tags and description
6. Publish listing
7. Store listing ID in database

## Future Enhancements

- [x] Gumroad integration (complete)
- [ ] Etsy API v3 full integration
- [ ] Shopify theme marketplace publishing
- [ ] LemonSqueezy advanced variants
- [ ] AI-powered description generation
- [ ] A/B testing for template styles
- [ ] Performance analytics per marketplace
- [ ] Automatic relisting for expired items
- [ ] Template versioning and updates
- [ ] Customer feedback integration
- [ ] Batch template generation
- [ ] Advanced niche saturation detection

## Security

- Row Level Security (RLS) on all database tables
- OAuth 2.0 for all marketplace connections
- Encrypted token storage
- Input validation on all endpoints
- CORS configured
- Environment-based configuration

## Performance Considerations

- Template generation: ~30-60 seconds per template (depends on AI model)
- ZIP packaging: ~5-10 seconds
- Preview generation: ~10-15 seconds
- Database queries: Indexed for fast access
- Parallel processing for multiple templates

## Troubleshooting

### Templates not generating
- Check OpenAI/Anthropic API keys
- Verify rate limits aren't exceeded
- Check available credits

### Listings not publishing
- Verify marketplace connection is active
- Check file size limits
- Ensure pricing is within platform limits

### Database connection issues
- Verify Supabase credentials
- Check network connectivity
- Confirm database is online

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## License

MIT

## Support

For issues and questions, please create an issue in the repository.

---

**Built with ❤️ using Node.js, React, Supabase, and AI**
