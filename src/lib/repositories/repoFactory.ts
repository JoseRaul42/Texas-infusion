/**
 * Repository Factory
 * Chooses between InMemory and Postgres adapters based on environment configuration
 */

import type { Repositories } from './interfaces';
import { inmemoryRepositories } from './inmemory';

// Lazy-loaded postgres repositories (only imported when needed)
let postgresRepositories: Repositories | null = null;

/**
 * Get the repository instance based on feature flags and environment
 * Uses InMemory by default, switches to Postgres when DATABASE_URL is set
 */
export async function getRepositories(): Promise<Repositories> {
	// Dynamic import to avoid importing env at module load time
	const { config } = await import('$lib/utils/env');

	if (config.featurePostgres && config.databaseUrl) {
		if (!postgresRepositories) {
			// Dynamically import postgres repositories only when needed
			const postgresModule = await import('./postgres');
			postgresRepositories = postgresModule.postgresRepositories;
		}
		return postgresRepositories;
	}

	return inmemoryRepositories;
}

/**
 * Synchronous version that returns InMemory repositories
 * Use when you can't use async/await
 */
export function getInMemoryRepositories(): Repositories {
	return inmemoryRepositories;
}

// Re-export for convenience
export { inmemoryRepositories };

