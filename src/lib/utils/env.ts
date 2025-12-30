import { env } from '$env/dynamic/private';

/**
 * Typed environment variable access with validation
 */
export const config = {
	get appBaseUrl(): string {
		return env.APP_BASE_URL || 'http://localhost:5173';
	},

	get sessionSecret(): string {
		const secret = env.SESSION_SECRET;
		if (!secret || secret === 'change_me_to_a_secure_random_string_at_least_32_chars') {
			if (this.isProduction) {
				throw new Error('SESSION_SECRET must be set in production');
			}
			return 'dev-session-secret-not-for-production';
		}
		return secret;
	},

	get databaseUrl(): string | undefined {
		return env.DATABASE_URL;
	},

	get isProduction(): boolean {
		return env.NODE_ENV === 'production';
	},

	get isDevelopment(): boolean {
		return env.NODE_ENV !== 'production';
	},

	// Feature Flags
	get featurePostgres(): boolean {
		// Auto-enable if DATABASE_URL exists unless explicitly disabled
		if (env.FEATURE_POSTGRES === 'false') return false;
		if (env.FEATURE_POSTGRES === 'true') return true;
		return !!env.DATABASE_URL;
	},

	get featureEpic(): boolean {
		return env.FEATURE_EPIC === 'true' && !!env.EPIC_CLIENT_ID;
	},

	get featurePatientRegistration(): boolean {
		return env.FEATURE_PATIENT_REGISTRATION === 'true';
	},

	// Epic Configuration
	epic: {
		get clientId(): string {
			return env.EPIC_CLIENT_ID || '';
		},
		get redirectUri(): string {
			return env.EPIC_REDIRECT_URI || 'http://localhost:5173/auth/epic/callback';
		},
		get issuer(): string {
			return env.EPIC_ISSUER || '';
		},
		get scopes(): string {
			return env.EPIC_SCOPES || 'launch/patient openid fhirUser patient/*.read';
		},
		get privateJwksJson(): string | undefined {
			return env.EPIC_PRIVATE_JWKS_JSON;
		}
	}
};

export type Config = typeof config;

