// Feature: tradie-quote-ai-mvp, Property 14: Any OpenAI SDK error maps to 502 AI generation failed

import * as fc from 'fast-check';
import { Request, Response, NextFunction } from 'express';
import { OpenAIError } from 'openai';

// Mock the OpenAI config so the SDK doesn't throw at module load time (no real API key needed)
jest.mock('../config/openai', () => ({ openai: {} }));
// Mock the Quote model and AI service before importing the controller
jest.mock('../models/Quote');
jest.mock('../services/ai');

import { generateEmail } from '../controllers/quote';
import { Quote } from '../models/Quote';
import { generateEmailContent } from '../services/ai';

const mockFindById = Quote.findById as jest.Mock;
const mockGenerateEmailContent = generateEmailContent as jest.Mock;

/**
 * Feature: tradie-quote-ai-mvp
 * Property-based tests — see design.md Correctness Properties section
 */

/** Helper to build a minimal mock res object */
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

/** Helper to build mock req with params.id */
function buildMockReq(id: string): Request {
  return { params: { id } } as unknown as Request;
}

/** Minimal valid quote stub that satisfies Quote.findById */
const validQuoteStub = {
  _id: 'test-quote-id',
  customerName: 'Jane Smith',
  customerEmail: 'jane@example.com',
  customerPhone: '0400000000',
  customerAddress: '1 Test St',
  tradeType: 'plumber',
  jobDescription: 'Fix pipes',
  scope: 'Replace main pipe',
  pricing: '$500',
  exclusions: '',
  warranty: '',
  status: 'draft',
};

describe('generateEmail controller — OpenAI error → 502 mapping', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Always return a valid quote so we reach the AI service call
    mockFindById.mockResolvedValue(validQuoteStub);
  });

  /**
   * Property 14: Any OpenAI SDK error maps to 502 AI generation failed
   * Validates: Requirements 9.4
   */
  it('Property 14: responds with 502 and AI generation failed for any OpenAIError message', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate arbitrary non-empty error messages
        fc.string({ minLength: 1 }),
        async (errorMessage) => {
          const req = buildMockReq(validQuoteStub._id);
          const res = buildMockRes();
          const next = jest.fn() as unknown as NextFunction;

          // Make the AI service throw an OpenAIError with the generated message
          mockGenerateEmailContent.mockRejectedValueOnce(new OpenAIError(errorMessage));

          await generateEmail(req, res, next);

          expect(res.statusCode).toBe(502);
          expect(res.body).toEqual({ error: 'AI generation failed' });
          // next() must NOT be called — the error is handled, not forwarded
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );
  });

  /**
   * Property 14 (extended): OpenAIError subclass instances also map to 502
   * Validates: Requirements 9.4
   *
   * OpenAI SDK throws subclasses of OpenAIError (e.g. APIError, AuthenticationError).
   * All of them are instanceof OpenAIError, so the catch branch must fire for any subclass.
   */
  it('Property 14: responds with 502 for OpenAIError instances with varied name and message', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          message: fc.string({ minLength: 1 }),
          name: fc.string({ minLength: 1 }),
        }),
        async ({ message, name }) => {
          const req = buildMockReq(validQuoteStub._id);
          const res = buildMockRes();
          const next = jest.fn() as unknown as NextFunction;

          const openAiErr = new OpenAIError(message);
          openAiErr.name = name;

          mockGenerateEmailContent.mockRejectedValueOnce(openAiErr);

          await generateEmail(req, res, next);

          expect(res.statusCode).toBe(502);
          expect(res.body).toEqual({ error: 'AI generation failed' });
          expect(next).not.toHaveBeenCalled();
        },
      ),
    );
  });

  /**
   * Negative example: a plain Error (not OpenAIError) is forwarded via next()
   * This confirms the catch branch is type-discriminating, not a catch-all.
   */
  it('forwards a plain Error to next() rather than responding with 502', async () => {
    const req = buildMockReq(validQuoteStub._id);
    const res = buildMockRes();
    const next = jest.fn() as unknown as NextFunction;

    const plainErr = new Error('unexpected failure');
    mockGenerateEmailContent.mockRejectedValueOnce(plainErr);

    await generateEmail(req, res, next);

    expect(next).toHaveBeenCalledWith(plainErr);
    expect(res.statusCode).toBe(0); // status() was never called
  });
});
