import { Request, Response, NextFunction } from 'express';

// Four-argument Express error-handling middleware (Requirements 9.1, 9.2, 9.3)
const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // If headers have already been sent, delegate to the default Express error handler
  if (res.headersSent) {
    next(err);
    return;
  }

  // Log the full stack trace to stderr (Requirement 9.3)
  process.stderr.write((err.stack ?? String(err)) + '\n');

  // Respond with a generic 500 (Requirement 9.2)
  res.status(500).json({ error: 'Internal server error' });
};

export default errorMiddleware;
