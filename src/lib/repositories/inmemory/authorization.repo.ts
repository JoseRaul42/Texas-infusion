import { generateId } from '$lib/utils/crypto';
import type { Authorization } from '$lib/models/types';
import type { AuthorizationRepository } from '../interfaces';

// In-memory storage
const authorizations: Map<string, Authorization> = new Map();

export const authorizationRepo: AuthorizationRepository = {
	async findById(id: string): Promise<Authorization | null> {
		return authorizations.get(id) || null;
	},

	async findByPatientId(patientId: string): Promise<Authorization[]> {
		return Array.from(authorizations.values())
			.filter((a) => a.patientId === patientId)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	},

	async findAll(): Promise<Authorization[]> {
		return Array.from(authorizations.values()).sort(
			(a, b) => b.createdAt.getTime() - a.createdAt.getTime()
		);
	},

	async create(
		data: Omit<Authorization, 'id' | 'createdAt' | 'updatedAt'>
	): Promise<Authorization> {
		const now = new Date();
		const authorization: Authorization = {
			id: generateId(),
			...data,
			createdAt: now,
			updatedAt: now
		};
		authorizations.set(authorization.id, authorization);
		return authorization;
	},

	async update(id: string, data: Partial<Authorization>): Promise<Authorization | null> {
		const authorization = authorizations.get(id);
		if (!authorization) return null;

		const updated: Authorization = {
			...authorization,
			...data,
			id: authorization.id,
			updatedAt: new Date()
		};
		authorizations.set(id, updated);
		return updated;
	}
};

export function resetAuthorizations(): void {
	authorizations.clear();
}

