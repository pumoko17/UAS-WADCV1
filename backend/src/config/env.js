const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url().default('postgresql://localhost:5432/test'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters').default('test-secret-key-for-testing-only-min-32-chars-long-enough'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  PORT: z.string().default('5000'),
  CLOUDINARY_CLOUD_NAME: z.string().default('test'),
  CLOUDINARY_API_KEY: z.string().default('test'),
  CLOUDINARY_API_SECRET: z.string().default('test'),
  REDIS_HOST: z.string().optional(),
  REDIS_PORT: z.string().optional(),
  FRONTEND_URL: z.string().url().optional().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_DIR: z.string().default('./logs'),
});

const validateEnv = () => {
  try {
    const env = envSchema.parse(process.env);
    return env;
  } catch (error) {
    console.error('❌ Invalid environment variables:');
    if (error.errors && Array.isArray(error.errors)) {
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
    } else {
      console.error(`  - ${error.message}`);
    }
    // Don't exit in test mode - let tests handle the error
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  }
};

module.exports = validateEnv();
