const REQUIRED_ENV_VARS = [
  'MONGODB_URI',
  'OPENAI_API_KEY',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_REGION',
  'AWS_S3_BUCKET',
] as const;

export function validateEnv(): void {
  let hasErrors = false;

  for (const name of REQUIRED_ENV_VARS) {
    if (!process.env[name]) {
      process.stderr.write(`Missing required environment variable: ${name}\n`);
      hasErrors = true;
    }
  }

  if (hasErrors) {
    process.exit(1);
  }
}
