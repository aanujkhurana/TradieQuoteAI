// Feature: tradie-quote-ai-mvp, Property 9: Email generation returns non-empty email for any valid quote

import * as fc from 'fast-check';
import { Request, Response, NextFunction } from 'express';

// Mock the OpenAI config so the SDK doesn't throw at module load time
jest.mock('../config/openai', () => ({ openai: {} }));
// Mock the Quote model before importing the controller
jest.mock('../models/Quote');
// Mock the AI service before importing the controller
jest.mock('../services/ai');

import { generateEmail } from '../controllers/quote';
import { Quote } from '../models/Quote';
import { generateEmailContent } from '../services/ai';

const mockFindById = Quote.findById as jest.Mock;
const mockGenerateEmailContent = generateEmailContent as jest.Mock;

/**
 * Helper to build mock res object
 */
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

/**
 * Helper to build mock req with params.id
 */
function buildMockReq(id: string): Request {
  return { params: { id } } as unknown as Request;
}

describe('generateEmail controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Property 9: Email generation returns non-empty email for any valid quote
   * Validates: Requirements 7.1
   */
  it('Property 9: returns a non-empty email string for any valid quote with non-empty scope and pricing', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate Quote-like records where scope and pricing are non-empty
        fc.record({
          _id: fc.uuid(),
          customerName: fc.string({ minLength: 1 }),
          customerEmail: fc.emailAddress(),
          customerPhone: fc.string({ minLength: 1 }),
          customerAddress: fc.string({ minLength: 1 }),
          tradeType: fc.string({ minLength: 1 }),
          jobDescription: fc.string({ minLength: 1 }),
          scope: fc.string({ minLength: 1 }),
          pricing: fc.string({ minLength: 1 }),
          exclusions: fc.string(),
          warranty: fc.string(),
          status: fc.constantFrom('draft', 'sent', 'accepted', 'rejected'),
        }),
        // Generate the email content the AI will return (must be non-empty)
        fc.string({ minLength: 1 }),
        async (quoteData, generatedEmail) => {
          const req = buildMockReq(quoteData._id);
          const res = buildMockRes();
          const next = jest.fn() as unknown as NextFunction;

          // Mock Quote.findById to return the generated quote
          mockFindById.mockResolvedValueOnce(quoteData);
          // Mock generateEmailContent to return a non-empty string
          mockGenerateEmailContent.mockResolvedValueOnce(generatedEmail);

          await generateEmail(req, res, next);

          // Assert the response has a non-empty email string
          const body = res.body as { email: string };
          expect(typeof body.email).toBe('string');
          expect(body.email.length).toBeGreaterThan(0);
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );
  });

  /**
   * Example: returns 404 when quote is not found
   */
  it('returns 404 when the quote does not exist', async () => {
    mockFindById.mockResolvedValueOnce(null);

    const req = buildMockReq('nonexistent-id');
    const res = buildMockRes();
    const next = jest.fn() as unknown as NextFunction;

    await generateEmail(req, res, next);

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: 'Quote not found' });
    expect(next).not.toHaveBeenCalled();
  });
});
