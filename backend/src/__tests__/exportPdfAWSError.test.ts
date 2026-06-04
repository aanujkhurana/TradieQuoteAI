// Feature: tradie-quote-ai-mvp, Property 15: Any AWS SDK error during S3 upload maps to 502 PDF storage failed

import * as fc from 'fast-check';
import { Request, Response, NextFunction } from 'express';

// Mock dependencies before importing the controller
jest.mock('../config/openai', () => ({ openai: {} }));
jest.mock('../services/ai');
jest.mock('../models/Quote');
jest.mock('../services/pdf');
jest.mock('../services/storage');

import { Quote } from '../models/Quote';
import { generateQuotePdf } from '../services/pdf';
import { uploadFile } from '../services/storage';
import { exportPdf } from '../controllers/quote';

/**
 * Feature: tradie-quote-ai-mvp
 * Property 15: Any AWS SDK error during S3 upload maps to 502 PDF storage failed
 * Validates: Requirements 9.5
 */

// Helper to build a minimal mock res object
function buildMockRes() {
  const res = {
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

// A valid mock quote document with all required fields
function buildMockQuote() {
  return {
    _id: 'quote-id-123',
    customerName: 'John Smith',
    customerEmail: 'john@example.com',
    customerPhone: '0400000000',
    customerAddress: '123 Main St, Sydney NSW 2000',
    tradeType: 'plumber',
    jobDescription: 'Fix leaking tap',
    scope: 'Repair kitchen tap',
    exclusions: 'No pipe replacement',
    warranty: '12 months',
    pricing: '$250',
    companyName: 'Smith Plumbing',
    status: 'draft',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

describe('exportPdf — AWS SDK error → 502 mapping', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Quote.findById returns a valid quote
    (Quote.findById as jest.Mock).mockResolvedValue(buildMockQuote());

    // generateQuotePdf returns a valid Buffer
    (generateQuotePdf as jest.Mock).mockResolvedValue(Buffer.from('fake-pdf-content'));
  });

  /**
   * Property 15: Any AWS SDK error during S3 upload maps to 502 PDF storage failed
   * Validates: Requirements 9.5
   */
  it('Property 15: returns 502 PDF storage failed for any error thrown by uploadFile', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate arbitrary error objects with varying messages and names to simulate AWS SDK errors
        fc.record({
          message: fc.string(),
          name: fc.constantFrom(
            'S3ServiceException',
            'NoSuchBucket',
            'AccessDenied',
            'NetworkingError',
            'TimeoutError',
            'ServiceUnavailable',
            'Error',
          ),
        }),
        async ({ message, name }) => {
          const awsError = new Error(message);
          awsError.name = name;

          // uploadFile throws the generated AWS error
          (uploadFile as jest.Mock).mockRejectedValue(awsError);

          const req = { params: { id: 'quote-id-123' } } as unknown as Request;
          const res = buildMockRes();
          const next = jest.fn() as unknown as NextFunction;

          await exportPdf(req, res, next);

          expect(res.statusCode).toBe(502);
          expect(res.body).toEqual({ error: 'PDF storage failed' });
          // next should NOT be called — the AWS error is caught internally
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );
  });

  it('Property 15: returns 502 for errors with arbitrary non-empty messages', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Use any non-empty string as the error message to cover diverse AWS error messages
        fc.string({ minLength: 1 }),
        async (message) => {
          const awsError = new Error(message);
          awsError.name = 'S3ServiceException';

          (uploadFile as jest.Mock).mockRejectedValue(awsError);

          const req = { params: { id: 'quote-id-123' } } as unknown as Request;
          const res = buildMockRes();
          const next = jest.fn() as unknown as NextFunction;

          await exportPdf(req, res, next);

          expect(res.statusCode).toBe(502);
          expect(res.body).toEqual({ error: 'PDF storage failed' });
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );
  });

  it('Property 15: returns 502 even when the thrown value is a plain object (non-Error)', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Simulate unusual AWS SDK throws that aren't proper Error instances
        fc.record({
          code: fc.string(),
          message: fc.string(),
          statusCode: fc.integer({ min: 400, max: 599 }),
        }),
        async (plainError) => {
          (uploadFile as jest.Mock).mockRejectedValue(plainError);

          const req = { params: { id: 'quote-id-123' } } as unknown as Request;
          const res = buildMockRes();
          const next = jest.fn() as unknown as NextFunction;

          await exportPdf(req, res, next);

          expect(res.statusCode).toBe(502);
          expect(res.body).toEqual({ error: 'PDF storage failed' });
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );
  });
});
