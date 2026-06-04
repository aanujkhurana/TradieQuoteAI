// Feature: tradie-quote-ai-mvp, Property 13: Any unhandled error produces 500 with standard body

import * as fc from 'fast-check';
import { Request, Response, NextFunction } from 'express';
import errorMiddleware from '../middleware/error';

/**
 * Feature: tradie-quote-ai-mvp
 * Property-based tests — see design.md Correctness Properties section
 */

// Helper to build a minimal mock res object
function buildMockRes(headersSent = false) {
  const res = {
    headersSent,
    statusCode: 0,
    body: null as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(data: unknown) {
      this.body = data;
      return this;
    },
  };
  return res as unknown as Response & { statusCode: number; body: unknown };
}

describe('errorMiddleware', () => {
  /**
   * Property 13: Any unhandled error produces 500 with standard body
   * Validates: Requirements 9.2, 9.3
   */
  it('Property 13: responds with 500 and standard body for any Error object', () => {
    const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true);

    fc.assert(
      fc.property(
        // Generate arbitrary Error objects with varying messages
        fc.string().map((msg) => new Error(msg)),
        (err) => {
          const req = {} as Request;
          const res = buildMockRes(false);
          const next = jest.fn() as unknown as NextFunction;

          errorMiddleware(err, req, res, next);

          expect(res.statusCode).toBe(500);
          expect(res.body).toEqual({ error: 'Internal server error' });
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );

    stderrSpy.mockRestore();
  });

  /**
   * Property 13 (extended): Works for arbitrary Error subclass instances
   * Validates: Requirements 9.2, 9.3
   */
  it('Property 13: responds with 500 and standard body for Error objects with arbitrary name and message', () => {
    const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true);

    fc.assert(
      fc.property(
        // Generate arbitrary strings for message and name
        fc.record({
          message: fc.string(),
          name: fc.string({ minLength: 1 }),
        }),
        ({ message, name }) => {
          const err = new Error(message);
          err.name = name;

          const req = {} as Request;
          const res = buildMockRes(false);
          const next = jest.fn() as unknown as NextFunction;

          errorMiddleware(err, req, res, next);

          expect(res.statusCode).toBe(500);
          expect(res.body).toEqual({ error: 'Internal server error' });
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );

    stderrSpy.mockRestore();
  });

  /**
   * Property 13 (stderr): error stack is written to stderr for any Error
   * Validates: Requirements 9.3
   */
  it('Property 13: writes error stack to stderr for any Error object', () => {
    fc.assert(
      fc.property(
        fc.string().map((msg) => new Error(msg)),
        (err) => {
          const writtenLines: string[] = [];
          const stderrSpy = jest
            .spyOn(process.stderr, 'write')
            .mockImplementation((chunk) => {
              writtenLines.push(String(chunk));
              return true;
            });

          const req = {} as Request;
          const res = buildMockRes(false);
          const next = jest.fn() as unknown as NextFunction;

          errorMiddleware(err, req, res, next);

          expect(writtenLines.length).toBeGreaterThan(0);

          stderrSpy.mockRestore();
          writtenLines.length = 0;
        },
      ),
    );
  });

  /**
   * Example: when headers already sent, calls next(err) and does not respond
   */
  it('delegates to next when headers are already sent', () => {
    const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true);

    const err = new Error('headers already sent');
    const req = {} as Request;
    const res = buildMockRes(true); // headersSent = true
    const next = jest.fn() as unknown as NextFunction;

    errorMiddleware(err, req, res, next);

    expect(next).toHaveBeenCalledWith(err);
    expect(res.statusCode).toBe(0); // status() was never called

    stderrSpy.mockRestore();
  });
});
