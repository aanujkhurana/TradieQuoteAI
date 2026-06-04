// Feature: tradie-quote-ai-mvp, Property 16: validateEnv detects any subset of missing required variables

/**
 * Validates: Requirements 10.1, 10.2
 *
 * Property 16: validateEnv detects any subset of missing required variables
 *
 * For every non-empty subset of the six required variable names, when those
 * variables are absent from process.env, validateEnv() must:
 *   - write "Missing required environment variable: <NAME>" to process.stderr
 *     for each missing name
 *   - call process.exit(1)
 */

import * as fc from 'fast-check';
import { validateEnv } from '../config/validateEnv';

const REQUIRED_VARS = [
  'MONGODB_URI',
  'OPENAI_API_KEY',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_REGION',
  'AWS_S3_BUCKET',
] as const;

type RequiredVar = (typeof REQUIRED_VARS)[number];

// ---------------------------------------------------------------------------
// Arbitrary: non-empty subsets of the six required variable names
// ---------------------------------------------------------------------------
const nonEmptySubsetArb = fc
  .subarray(REQUIRED_VARS as unknown as RequiredVar[], { minLength: 1 })
  .map((arr) => arr as RequiredVar[]);

describe('validateEnv – Property 16', () => {
  let originalEnv: NodeJS.ProcessEnv;
  let stderrSpy: jest.SpyInstance;
  let exitSpy: jest.SpyInstance;

  beforeEach(() => {
    // Snapshot the real environment so we can restore it after each run
    originalEnv = { ...process.env };

    // Stub process.stderr.write so we can inspect calls without printing
    stderrSpy = jest
      .spyOn(process.stderr, 'write')
      .mockImplementation(() => true);

    // Stub process.exit so validateEnv doesn't actually terminate the process
    exitSpy = jest
      .spyOn(process, 'exit')
      .mockImplementation((_code?: string | number | null | undefined) => {
        // do nothing – just capture the call
        return undefined as never;
      });
  });

  afterEach(() => {
    // Restore the real environment and undo all spies
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it('Property 16: logs each missing variable and calls process.exit(1) for any non-empty subset of absent vars', () => {
    fc.assert(
      fc.property(nonEmptySubsetArb, (missingVars) => {
        // Reset spy call counts between property runs
        stderrSpy.mockClear();
        exitSpy.mockClear();

        // Provide all six required variables, then delete the ones in missingVars
        const presentVars = REQUIRED_VARS.filter(
          (v) => !(missingVars as string[]).includes(v),
        );
        for (const v of REQUIRED_VARS) {
          delete process.env[v];
        }
        for (const v of presentVars) {
          process.env[v] = 'test-value';
        }

        validateEnv();

        // Each missing variable must produce exactly one stderr line
        for (const name of missingVars) {
          const expectedMessage = `Missing required environment variable: ${name}\n`;
          const wasLogged = stderrSpy.mock.calls.some(
            (args) => args[0] === expectedMessage,
          );
          expect(wasLogged).toBe(true);
        }

        // process.stderr must NOT have been called for present variables
        for (const name of presentVars) {
          const unexpectedMessage = `Missing required environment variable: ${name}\n`;
          const wasLogged = stderrSpy.mock.calls.some(
            (args) => args[0] === unexpectedMessage,
          );
          expect(wasLogged).toBe(false);
        }

        // process.exit(1) must have been called exactly once
        expect(exitSpy).toHaveBeenCalledWith(1);
        expect(exitSpy).toHaveBeenCalledTimes(1);
      }),
    );
  });

  it('does NOT call process.exit when all required variables are present', () => {
    for (const v of REQUIRED_VARS) {
      process.env[v] = 'test-value';
    }

    validateEnv();

    expect(exitSpy).not.toHaveBeenCalled();
    expect(stderrSpy).not.toHaveBeenCalled();
  });
});
