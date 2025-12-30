import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	schema: './src/lib/repositories/postgres/drizzle.schema.ts',
	out: './drizzle',
	dialect: 'postgresql',
	dbCredentials: {
		url: process.env.DATABASE_URL || 'postgres://user:pass@localhost:5432/infusion'
	}
});

