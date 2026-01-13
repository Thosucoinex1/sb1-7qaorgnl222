# The Factory - Quick Start (5 Minutes)

## TL;DR - Get Running in 5 Minutes

### 1. Install Dependencies (2 minutes)
```bash
npm install -g pnpm@9.0.0
pnpm install
```

### 2. Copy Environment Files (30 seconds)
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 3. Quick Setup (Minimal Config)
Edit `backend/.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
OPENAI_API_KEY=sk-your_key
```

Edit `frontend/.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_API_BASE_URL=http://localhost:3000
```

### 4. Start Services (1.5 minutes)

**Terminal 1 - Backend:**
```bash
cd backend
pnpm dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
pnpm dev
```

### 5. Access Dashboard (30 seconds)
Open browser: http://localhost:5173

## Create Account & Test

1. Sign up with email/password
2. Go to "Marketplaces" → Connect Gumroad
3. Go to "Automation" → Click "Run Now"
4. Check "Runs" page for progress
5. Generated templates in "Templates" section

## Production Deploy

### Backend
```bash
# Build
cd backend && pnpm build

# Deploy to your platform (Heroku, Railway, etc.)
# Set environment variables in production
```

### Frontend
```bash
# Build
cd frontend && pnpm build

# Deploy to Vercel/Netlify (drag & drop dist/ folder)
# Or set as static site on any hosting
```

## Useful Commands

```bash
# Check types
pnpm type-check

# Lint code
pnpm lint

# Format code
pnpm format

# Full build
pnpm build

# Development
pnpm dev
```

## Troubleshooting

**pnpm not found?**
```bash
npm install -g pnpm@9.0.0
```

**Database connection failed?**
- Check Supabase URL and keys in .env

**API not responding?**
- Ensure backend is running on port 3000
- Check terminal for error messages

**Marketplace connection not working?**
- Verify OAuth app is registered
- Check callback URLs match your domain

## Marketplace Setup Checklist

- [ ] Gumroad: Register OAuth app
- [ ] Etsy: Get API key
- [ ] Shopify: Register custom app
- [ ] LemonSqueezy: Create OAuth app (optional)
- [ ] OpenAI: Get API key with credits
- [ ] Supabase: Create project and get credentials

## Key URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Supabase Console | https://app.supabase.com |
| Gumroad App | https://app.gumroad.com |
| Etsy Developers | https://developers.etsy.com |
| OpenAI API | https://platform.openai.com |

## File Structure

```
the-factory/
├── backend/           # Express API
├── frontend/          # React Dashboard
├── shared/            # Shared types
├── README.md          # Full documentation
├── SETUP_GUIDE.md     # Detailed setup
├── QUICKSTART.md      # This file
└── IMPLEMENTATION_SUMMARY.md
```

## Next Steps

1. **Full Setup**: Follow SETUP_GUIDE.md for complete configuration
2. **API Keys**: Get keys from OpenAI and Gumroad
3. **OAuth Apps**: Register apps on each marketplace
4. **Configure**: Update .env files with your credentials
5. **Test**: Run automation manually and check results
6. **Schedule**: Enable automatic scheduling in Automation settings
7. **Deploy**: Deploy to production when satisfied

## Support

- 📖 Read: README.md (overview)
- 🔧 Setup: SETUP_GUIDE.md (detailed)
- ✅ Status: IMPLEMENTATION_SUMMARY.md (what's done)

---

**Ready to automate? Let's go! 🚀**
