import { generateSessionId } from '$lib/utils/crypto';
import type { Session } from '$lib/models/types';
import type { SessionRepository } from '../interfaces';

// In-memory storage
const sessions: Map<string, Session> = new Map();

export const sessionRepo: SessionRepository = {
	async findById(id: string): Promise<Session | null> {
		const session = sessions.get(id);
		if (!session) return null;

		// Check if session is expired
		if (session.expiresAt < new Date()) {
			sessions.delete(id);
			return null;
		}

		return session;
	},

	async findByUserId(userId: string): Promise<Session[]> {
		const now = new Date();
		const result: Session[] = [];

		for (const session of sessions.values()) {
			if (session.userId === userId && session.expiresAt > now) {
				result.push(session);
			}
		}

		return result;
	},

	async create(userId: string, expiresAt: Date): Promise<Session> {
		const session: Session = {
			id: generateSessionId(),
			userId,
			expiresAt,
			createdAt: new Date()
		};
		sessions.set(session.id, session);
		return session;
	},

	async delete(id: string): Promise<boolean> {
		return sessions.delete(id);
	},

	async deleteByUserId(userId: string): Promise<boolean> {
		let deleted = false;
		for (const [id, session] of sessions.entries()) {
			if (session.userId === userId) {
				sessions.delete(id);
				deleted = true;
			}
		}
		return deleted;
	},

	async deleteExpired(): Promise<number> {
		const now = new Date();
		let count = 0;

		for (const [id, session] of sessions.entries()) {
			if (session.expiresAt < now) {
				sessions.delete(id);
				count++;
			}
		}

		return count;
	}
};

// Export for testing
export function resetSessions(): void {
	sessions.clear();
}

