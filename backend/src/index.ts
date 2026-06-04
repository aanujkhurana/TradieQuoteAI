import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import { validateEnv } from './config/validateEnv';
import { connectDatabase } from './config/database';
import quoteRouter from './routes/quote';
import errorMiddleware from './middleware/error';

// Validate all required environment variables before doing anything else (Requirements 10.1, 10.2)
validateEnv();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Bootstrap: connect to DB, then register routes and start listening (Requirements 1.1, 1.2, 1.4, 2.1, 2.2, 2.3)
connectDatabase()
  .then(() => {
    // Mount quote router (Requirement 2.1, 2.2)
    app.use('/quotes', quoteRouter);

    // 404 catch-all for unmatched routes (Requirement 2.3)
    app.use((_req, res) => {
      res.status(404).json({ error: 'Not found' });
    });

    // Error-handling middleware must be last (Requirement 9.1)
    app.use(errorMiddleware);

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((err: unknown) => {
    // Exit with code 1 on DB connection failure (Requirement 1.4)
    process.stderr.write(`Database connection failed: ${err instanceof Error ? err.stack ?? err.message : String(err)}\n`);
    process.exit(1);
  });

export default app;
