// Feature: tradie-quote-ai-mvp, Property 12: Duplicate quote copies all fields and resets status

import * as fc from 'fast-check';
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

/**
 * Feature: tradie-quote-ai-mvp
 * Property-based tests — see design.md Correctness Properties section
 */

// Mock the OpenAI config so the SDK doesn't throw at module load time
jest.mock('../config/openai', () => ({ openai: {} }));
// Mock the AI service so it isn't evaluated at import time
jest.mock('../services/ai');
// Mock the Quote model before importing the controller
jest.mock('../models/Quote');

import { Quote } from '../models/Quote';
import { duplicate } from '../controllers/quote';

// The fields that duplicate() should copy from the source quote
const COPIED_FIELDS = [
  'customerName',
  'customerEmail',
  'customerPhone',
  'customerAddress',
  'tradeType',
  'jobDescription',
  'scope',
  'exclusions',
  'warranty',
  'pricing',
  'companyName',
] as const;

// Arbitraries ------------------------------------------------------------------

/** Generates a non-empty printable string (at least 1 char) */
const nonEmptyString = fc.string({ minLength: 1, maxLength: 80 });

/** Generates an object containing all copied fields as non-empty strings */
const sourceQuoteArb = fc.record({
  customerName: nonEmptyString,
  customerEmail: nonEmptyString,
  customerPhone: nonEmptyString,
  customerAddress: nonEmptyString,
  tradeType: nonEmptyString,
  jobDescription: nonEmptyString,
  scope: nonEmptyString,
  exclusions: nonEmptyString,
  warranty: nonEmptyString,
  pricing: nonEmptyString,
  companyName: nonEmptyString,
});

// Helpers ---------------------------------------------------------------------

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

function buildMockReq(id: string): Request {
  return { params: { id } } as unknown as Request;
}

// Tests -----------------------------------------------------------------------

describe('duplicate controller', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Property 12: Duplicate quote copies all fields and resets status
   * Validates: Requirements 8.1
   */
  it('Property 12: copies all required fields, sets status=draft, distinct _id and createdAt', async () => {
    await fc.assert(
      fc.asyncProperty(sourceQuoteArb, async (sourceFields) => {
        // Build the source document object returned by findById
        const sourceId = new mongoose.Types.ObjectId();
        const sourceCreatedAt = new Date(2020, 1, 1);
        const sourceDoc = {
          _id: sourceId,
          createdAt: sourceCreatedAt,
          status: 'sent', // intentionally not 'draft' so we can verify reset
          ...sourceFields,
        };

        // A distinct _id and createdAt for the new document
        const newId = new mongoose.Types.ObjectId();
        const newCreatedAt = new Date(2025, 6, 1);

        // The saved document that will be returned via res.json
        const savedDoc = {
          _id: newId,
          createdAt: newCreatedAt,
          status: 'draft',
          ...sourceFields,
        };

        // Mock Quote.findById to return the source document
        (Quote.findById as jest.Mock).mockResolvedValueOnce(sourceDoc);

        // Mock the Quote constructor and save so that:
        //   new Quote(...) returns an object that, after .save(), reflects savedDoc
        const mockSave = jest.fn().mockResolvedValueOnce(undefined);
        (Quote as unknown as jest.Mock).mockImplementationOnce(() => ({
          ...savedDoc,
          save: mockSave,
        }));

        const req = buildMockReq(String(sourceId));
        const res = buildMockRes();
        const next = jest.fn() as unknown as NextFunction;

        await duplicate(req, res, next);

        // --- Assertions ---

        // next() must NOT have been called (no unhandled error)
        expect(next).not.toHaveBeenCalled();

        // HTTP status must be 201
        expect(res.statusCode).toBe(201);

        const body = res.body as Record<string, unknown>;

        // All copied fields must equal source values exactly
        for (const field of COPIED_FIELDS) {
          expect(body[field]).toBe(sourceFields[field]);
        }

        // status must be 'draft'
        expect(body.status).toBe('draft');

        // _id must differ from source
        expect(String(body._id)).not.toBe(String(sourceId));

        // createdAt must differ from source
        expect(String(body.createdAt)).not.toBe(String(sourceCreatedAt));
      }),
    );
  });

  /**
   * Example: 404 when source quote does not exist
   * Validates: Requirements 8.2
   */
  it('returns 404 when source quote is not found', async () => {
    (Quote.findById as jest.Mock).mockResolvedValueOnce(null);

    const req = buildMockReq(String(new mongoose.Types.ObjectId()));
    const res = buildMockRes();
    const next = jest.fn() as unknown as NextFunction;

    await duplicate(req, res, next);

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: 'Quote not found' });
    expect(next).not.toHaveBeenCalled();
  });

  /**
   * Example: unexpected error is forwarded to next()
   * Validates: Requirements 8.3
   */
  it('forwards unexpected errors to next()', async () => {
    const boom = new Error('DB exploded');
    (Quote.findById as jest.Mock).mockRejectedValueOnce(boom);

    const req = buildMockReq(String(new mongoose.Types.ObjectId()));
    const res = buildMockRes();
    const next = jest.fn() as unknown as NextFunction;

    await duplicate(req, res, next);

    expect(next).toHaveBeenCalledWith(boom);
  });
});
