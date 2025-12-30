/**
 * PostgreSQL repository implementations using Drizzle ORM
 * This module is only loaded when FEATURE_POSTGRES=true and DATABASE_URL is set
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import type { Repositories } from '../interfaces';
import * as schema from './drizzle.schema';

// Import env dynamically to avoid issues during build
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;
let sql: ReturnType<typeof postgres> | null = null;

async function getDb() {
	if (!db) {
		const { config } = await import('$lib/utils/env');
		if (!config.databaseUrl) {
			throw new Error('DATABASE_URL is required for PostgreSQL adapter');
		}
		sql = postgres(config.databaseUrl);
		db = drizzle(sql, { schema });
	}
	return db;
}

// Placeholder implementations - these would be fully implemented for production
// For now, they throw errors to indicate Postgres mode is not fully implemented
const notImplemented = (method: string) => {
	return async () => {
		throw new Error(`PostgreSQL adapter: ${method} not yet implemented. Use InMemory adapter for development.`);
	};
};

export const postgresRepositories: Repositories = {
	authUser: {
		findById: notImplemented('authUser.findById'),
		findByEmail: notImplemented('authUser.findByEmail'),
		create: notImplemented('authUser.create'),
		update: notImplemented('authUser.update'),
		delete: notImplemented('authUser.delete')
	} as Repositories['authUser'],
	session: {
		findById: notImplemented('session.findById'),
		findByUserId: notImplemented('session.findByUserId'),
		create: notImplemented('session.create'),
		delete: notImplemented('session.delete'),
		deleteByUserId: notImplemented('session.deleteByUserId'),
		deleteExpired: notImplemented('session.deleteExpired')
	} as Repositories['session'],
	patient: {
		findById: notImplemented('patient.findById'),
		findByUserId: notImplemented('patient.findByUserId'),
		findAll: notImplemented('patient.findAll'),
		create: notImplemented('patient.create'),
		update: notImplemented('patient.update'),
		search: notImplemented('patient.search')
	} as Repositories['patient'],
	nurse: {
		findById: notImplemented('nurse.findById'),
		findByUserId: notImplemented('nurse.findByUserId'),
		findAll: notImplemented('nurse.findAll'),
		findAvailable: notImplemented('nurse.findAvailable'),
		create: notImplemented('nurse.create'),
		update: notImplemented('nurse.update')
	} as Repositories['nurse'],
	referral: {
		findById: notImplemented('referral.findById'),
		findAll: notImplemented('referral.findAll'),
		findByStatus: notImplemented('referral.findByStatus'),
		create: notImplemented('referral.create'),
		update: notImplemented('referral.update'),
		updateStatus: notImplemented('referral.updateStatus')
	} as Repositories['referral'],
	visit: {
		findById: notImplemented('visit.findById'),
		findAll: notImplemented('visit.findAll'),
		findByPatientId: notImplemented('visit.findByPatientId'),
		findByNurseId: notImplemented('visit.findByNurseId'),
		findByNurseIdAndDate: notImplemented('visit.findByNurseIdAndDate'),
		findByStatus: notImplemented('visit.findByStatus'),
		create: notImplemented('visit.create'),
		update: notImplemented('visit.update'),
		updateStatus: notImplemented('visit.updateStatus'),
		updateChecklist: notImplemented('visit.updateChecklist'),
		updateVitals: notImplemented('visit.updateVitals')
	} as Repositories['visit'],
	audit: {
		create: notImplemented('audit.create'),
		findAll: notImplemented('audit.findAll'),
		findByUserId: notImplemented('audit.findByUserId'),
		findByEntityType: notImplemented('audit.findByEntityType'),
		findByAction: notImplemented('audit.findByAction'),
		count: notImplemented('audit.count')
	} as Repositories['audit'],
	epicToken: {
		findById: notImplemented('epicToken.findById'),
		findByOrgKey: notImplemented('epicToken.findByOrgKey'),
		create: notImplemented('epicToken.create'),
		update: notImplemented('epicToken.update'),
		delete: notImplemented('epicToken.delete')
	} as Repositories['epicToken'],
	message: {
		findThreadById: notImplemented('message.findThreadById'),
		findThreadsByPatientId: notImplemented('message.findThreadsByPatientId'),
		createThread: notImplemented('message.createThread'),
		updateThreadStatus: notImplemented('message.updateThreadStatus'),
		findMessagesByThreadId: notImplemented('message.findMessagesByThreadId'),
		createMessage: notImplemented('message.createMessage'),
		markAsRead: notImplemented('message.markAsRead')
	} as Repositories['message'],
	policy: {
		findById: notImplemented('policy.findById'),
		findAll: notImplemented('policy.findAll'),
		create: notImplemented('policy.create')
	} as Repositories['policy'],
	attestation: {
		findByUserId: notImplemented('attestation.findByUserId'),
		findByPolicyId: notImplemented('attestation.findByPolicyId'),
		create: notImplemented('attestation.create'),
		hasAttested: notImplemented('attestation.hasAttested')
	} as Repositories['attestation'],
	authorization: {
		findById: notImplemented('authorization.findById'),
		findByPatientId: notImplemented('authorization.findByPatientId'),
		findAll: notImplemented('authorization.findAll'),
		create: notImplemented('authorization.create'),
		update: notImplemented('authorization.update')
	} as Repositories['authorization']
};

export { schema };
export { getDb };

