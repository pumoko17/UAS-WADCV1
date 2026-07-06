process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:bulan16!@localhost:5432/travel_journal?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key-for-testing-only-min-32-chars-long-enough';
process.env.CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'test-cloud-name';
process.env.CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || '123456789';
process.env.CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || 'test-secret-key-123456789';
