import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import pino from 'pino';
import pinoHttp from 'pino-http';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;

const logger = pino({
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
    },
  },
});

// Middleware
app.use(pinoHttp({ logger }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Supabase Client
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  logger.error('Supabase credentials missing');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes (to be implemented)
app.use('/api/auth', require('./api/auth').default);
app.use('/api/scanner', require('./api/scanner').default);
app.use('/api/generator', require('./api/generator').default);
app.use('/api/publisher', require('./api/publisher').default);
app.use('/api/automation', require('./api/automation').default);
app.use('/api/marketplace', require('./api/marketplace').default);

app.listen(port, () => {
  logger.info(`Server running on port ${port}`);
});

export { supabase, logger };
