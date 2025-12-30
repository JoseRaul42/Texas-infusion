/**
 * Epic SMART on FHIR Authentication Service
 * Handles OAuth flow with Epic's authorization server
 */

import { config } from '$lib/utils/env';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { generateSecureToken } from '$lib/utils/crypto';
import { logAuditEvent, type AuditContext } from '../audit.service';
import type { EpicToken } from '$lib/models/types';

const repos = getInMemoryRepositories();

// Cache for discovery endpoints
let discoveryCache: {
	authorizationEndpoint?: string;
	tokenEndpoint?: string;
	cachedAt?: number;
} = {};

const DISCOVERY_CACHE_TTL = 3600000; // 1 hour

/**
 * Get the SMART discovery endpoints from the issuer
 */
export async function getSmartConfiguration(): Promise<{
	authorizationEndpoint: string;
	tokenEndpoint: string;
}> {
	// Return cached values if still valid
	if (
		discoveryCache.authorizationEndpoint &&
		discoveryCache.tokenEndpoint &&
		discoveryCache.cachedAt &&
		Date.now() - discoveryCache.cachedAt < DISCOVERY_CACHE_TTL
	) {
		return {
			authorizationEndpoint: discoveryCache.authorizationEndpoint,
			tokenEndpoint: discoveryCache.tokenEndpoint
		};
	}

	if (!config.epic.issuer) {
		throw new Error('EPIC_ISSUER is not configured');
	}

	// Fetch SMART configuration from .well-known endpoint
	const wellKnownUrl = `${config.epic.issuer}/.well-known/smart-configuration`;

	try {
		const response = await fetch(wellKnownUrl);
		if (!response.ok) {
			throw new Error(`Failed to fetch SMART configuration: ${response.status}`);
		}

		const data = await response.json();

		discoveryCache = {
			authorizationEndpoint: data.authorization_endpoint,
			tokenEndpoint: data.token_endpoint,
			cachedAt: Date.now()
		};

		return {
			authorizationEndpoint: data.authorization_endpoint,
			tokenEndpoint: data.token_endpoint
		};
	} catch (error) {
		console.error('Error fetching SMART configuration:', error);
		// Fallback to standard OAuth endpoints if discovery fails
		return {
			authorizationEndpoint: `${config.epic.issuer}/authorize`,
			tokenEndpoint: `${config.epic.issuer}/token`
		};
	}
}

/**
 * Generate authorization URL for SMART on FHIR flow
 */
export async function getAuthorizationUrl(orgKey: string): Promise<{
	url: string;
	state: string;
}> {
	const { authorizationEndpoint } = await getSmartConfiguration();

	const state = generateSecureToken(32);

	const params = new URLSearchParams({
		response_type: 'code',
		client_id: config.epic.clientId,
		redirect_uri: config.epic.redirectUri,
		scope: config.epic.scopes,
		state,
		aud: config.epic.issuer
	});

	return {
		url: `${authorizationEndpoint}?${params.toString()}`,
		state
	};
}

/**
 * Exchange authorization code for tokens
 */
export async function exchangeCodeForTokens(
	code: string,
	orgKey: string,
	context?: AuditContext
): Promise<EpicToken> {
	const { tokenEndpoint } = await getSmartConfiguration();

	const response = await fetch(tokenEndpoint, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		body: new URLSearchParams({
			grant_type: 'authorization_code',
			code,
			redirect_uri: config.epic.redirectUri,
			client_id: config.epic.clientId
		})
	});

	if (!response.ok) {
		const error = await response.text();
		throw new Error(`Token exchange failed: ${error}`);
	}

	const data = await response.json();

	// Calculate expiration time
	const expiresAt = new Date(Date.now() + (data.expires_in || 3600) * 1000);

	// Store token
	const token = await repos.epicToken.create({
		orgKey,
		issuer: config.epic.issuer,
		patientId: data.patient,
		accessToken: data.access_token,
		refreshToken: data.refresh_token,
		tokenType: data.token_type || 'Bearer',
		scope: data.scope || config.epic.scopes,
		expiresAt
	});

	await logAuditEvent('epic_connect', 'epicToken', token.id, { orgKey }, context);

	return token;
}

/**
 * Refresh an expired token
 */
export async function refreshToken(tokenId: string): Promise<EpicToken | null> {
	const token = await repos.epicToken.findById(tokenId);
	if (!token || !token.refreshToken) {
		return null;
	}

	const { tokenEndpoint } = await getSmartConfiguration();

	const response = await fetch(tokenEndpoint, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		body: new URLSearchParams({
			grant_type: 'refresh_token',
			refresh_token: token.refreshToken,
			client_id: config.epic.clientId
		})
	});

	if (!response.ok) {
		console.error('Token refresh failed:', await response.text());
		return null;
	}

	const data = await response.json();
	const expiresAt = new Date(Date.now() + (data.expires_in || 3600) * 1000);

	const updated = await repos.epicToken.update(tokenId, {
		accessToken: data.access_token,
		refreshToken: data.refresh_token || token.refreshToken,
		expiresAt
	});

	return updated;
}

/**
 * Get a valid access token (refreshing if needed)
 */
export async function getValidAccessToken(orgKey: string): Promise<string | null> {
	const token = await repos.epicToken.findByOrgKey(orgKey);
	if (!token) {
		return null;
	}

	// Check if token is expired or about to expire (5 minute buffer)
	const bufferTime = 5 * 60 * 1000;
	if (token.expiresAt.getTime() - Date.now() < bufferTime) {
		const refreshed = await refreshToken(token.id);
		if (!refreshed) {
			return null;
		}
		return refreshed.accessToken;
	}

	return token.accessToken;
}

/**
 * Check if Epic is connected for an org
 */
export async function isEpicConnected(orgKey: string): Promise<boolean> {
	const token = await repos.epicToken.findByOrgKey(orgKey);
	if (!token) return false;

	// Check if token is still valid
	return token.expiresAt > new Date();
}

/**
 * Disconnect Epic (revoke tokens)
 */
export async function disconnectEpic(
	orgKey: string,
	context?: AuditContext
): Promise<boolean> {
	const token = await repos.epicToken.findByOrgKey(orgKey);
	if (!token) return false;

	await repos.epicToken.delete(token.id);
	await logAuditEvent('epic_disconnect', 'epicToken', token.id, { orgKey }, context);

	return true;
}

/**
 * Check if Epic integration is enabled
 */
export function isEpicEnabled(): boolean {
	return config.featureEpic;
}

