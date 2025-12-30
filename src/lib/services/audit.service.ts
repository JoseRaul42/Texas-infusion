/**
 * Audit Service
 * Records key actions for compliance and security tracking
 */

import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import type { AuditEvent, AuditAction, UserRole } from '$lib/models/types';
import type { CreateAuditEventInput } from '$lib/repositories/interfaces';

const repos = getInMemoryRepositories();

export interface AuditContext {
	userId?: string;
	role?: UserRole;
	ipAddress?: string;
	userAgent?: string;
}

/**
 * Log an audit event
 */
export async function logAuditEvent(
	action: AuditAction,
	entityType: string,
	entityId?: string,
	metadata?: Record<string, unknown>,
	context?: AuditContext
): Promise<AuditEvent> {
	const input: CreateAuditEventInput = {
		actorUserId: context?.userId,
		actorRole: context?.role,
		action,
		entityType,
		entityId,
		metadata,
		ipAddress: context?.ipAddress,
		userAgent: context?.userAgent
	};

	return repos.audit.create(input);
}

/**
 * Log a login event
 */
export async function logLogin(
	userId: string,
	role: UserRole,
	context?: Omit<AuditContext, 'userId' | 'role'>
): Promise<AuditEvent> {
	return logAuditEvent('login', 'session', undefined, { success: true }, {
		userId,
		role,
		...context
	});
}

/**
 * Log a failed login attempt
 */
export async function logFailedLogin(
	email: string,
	reason: string,
	context?: Omit<AuditContext, 'userId' | 'role'>
): Promise<AuditEvent> {
	return logAuditEvent('login', 'session', undefined, { success: false, email, reason }, context);
}

/**
 * Log a logout event
 */
export async function logLogout(userId: string, role: UserRole): Promise<AuditEvent> {
	return logAuditEvent('logout', 'session', undefined, undefined, { userId, role });
}

/**
 * Log an access denied event
 */
export async function logAccessDenied(
	path: string,
	requiredRole: UserRole,
	context?: AuditContext
): Promise<AuditEvent> {
	return logAuditEvent('access_denied', 'route', undefined, { path, requiredRole }, context);
}

/**
 * Log entity creation
 */
export async function logCreate(
	entityType: string,
	entityId: string,
	context?: AuditContext
): Promise<AuditEvent> {
	return logAuditEvent('create', entityType, entityId, undefined, context);
}

/**
 * Log entity update
 */
export async function logUpdate(
	entityType: string,
	entityId: string,
	changes?: Record<string, unknown>,
	context?: AuditContext
): Promise<AuditEvent> {
	return logAuditEvent('update', entityType, entityId, { changes }, context);
}

/**
 * Log entity deletion
 */
export async function logDelete(
	entityType: string,
	entityId: string,
	context?: AuditContext
): Promise<AuditEvent> {
	return logAuditEvent('delete', entityType, entityId, undefined, context);
}

/**
 * Get recent audit events
 */
export async function getRecentAuditEvents(
	limit = 100,
	offset = 0
): Promise<AuditEvent[]> {
	return repos.audit.findAll(limit, offset);
}

/**
 * Get audit events by user
 */
export async function getAuditEventsByUser(
	userId: string,
	limit = 100
): Promise<AuditEvent[]> {
	return repos.audit.findByUserId(userId, limit);
}

/**
 * Get audit events by entity type
 */
export async function getAuditEventsByEntityType(
	entityType: string,
	limit = 100
): Promise<AuditEvent[]> {
	return repos.audit.findByEntityType(entityType, limit);
}

/**
 * Get total audit event count
 */
export async function getAuditEventCount(): Promise<number> {
	return repos.audit.count();
}

