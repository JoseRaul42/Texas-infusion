import { generateId } from '$lib/utils/crypto';
import type { AuditEvent } from '$lib/models/types';
import type { AuditRepository, CreateAuditEventInput } from '../interfaces';

// In-memory storage
const auditEvents: AuditEvent[] = [];

export const auditRepo: AuditRepository = {
	async create(data: CreateAuditEventInput): Promise<AuditEvent> {
		const event: AuditEvent = {
			id: generateId(),
			actorUserId: data.actorUserId,
			actorRole: data.actorRole,
			action: data.action,
			entityType: data.entityType,
			entityId: data.entityId,
			metadata: data.metadata,
			ipAddress: data.ipAddress,
			userAgent: data.userAgent,
			createdAt: new Date()
		};
		auditEvents.unshift(event); // Add to beginning for chronological order
		return event;
	},

	async findAll(limit = 100, offset = 0): Promise<AuditEvent[]> {
		return auditEvents.slice(offset, offset + limit);
	},

	async findByUserId(userId: string, limit = 100): Promise<AuditEvent[]> {
		return auditEvents.filter((e) => e.actorUserId === userId).slice(0, limit);
	},

	async findByEntityType(entityType: string, limit = 100): Promise<AuditEvent[]> {
		return auditEvents.filter((e) => e.entityType === entityType).slice(0, limit);
	},

	async findByAction(action: AuditEvent['action'], limit = 100): Promise<AuditEvent[]> {
		return auditEvents.filter((e) => e.action === action).slice(0, limit);
	},

	async count(): Promise<number> {
		return auditEvents.length;
	}
};

export function resetAuditEvents(): void {
	auditEvents.length = 0;
}

