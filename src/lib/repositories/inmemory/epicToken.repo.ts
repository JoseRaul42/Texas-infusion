import { generateId } from '$lib/utils/crypto';
import type { EpicToken } from '$lib/models/types';
import type { EpicTokenRepository, CreateEpicTokenInput } from '../interfaces';

// In-memory storage
const tokens: Map<string, EpicToken> = new Map();

export const epicTokenRepo: EpicTokenRepository = {
	async findById(id: string): Promise<EpicToken | null> {
		return tokens.get(id) || null;
	},

	async findByOrgKey(orgKey: string): Promise<EpicToken | null> {
		for (const token of tokens.values()) {
			if (token.orgKey === orgKey) {
				return token;
			}
		}
		return null;
	},

	async create(data: CreateEpicTokenInput): Promise<EpicToken> {
		const now = new Date();
		const token: EpicToken = {
			id: generateId(),
			orgKey: data.orgKey,
			issuer: data.issuer,
			patientId: data.patientId,
			accessToken: data.accessToken,
			refreshToken: data.refreshToken,
			tokenType: data.tokenType,
			scope: data.scope,
			expiresAt: data.expiresAt,
			createdAt: now,
			updatedAt: now
		};
		tokens.set(token.id, token);
		return token;
	},

	async update(id: string, data: Partial<EpicToken>): Promise<EpicToken | null> {
		const token = tokens.get(id);
		if (!token) return null;

		const updated: EpicToken = {
			...token,
			...data,
			id: token.id,
			updatedAt: new Date()
		};
		tokens.set(id, updated);
		return updated;
	},

	async delete(id: string): Promise<boolean> {
		return tokens.delete(id);
	}
};

export function resetEpicTokens(): void {
	tokens.clear();
}

