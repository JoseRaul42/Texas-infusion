/**
 * Drizzle ORM Schema for PostgreSQL
 * Defines all database tables for the home infusion therapy platform
 */

import { pgTable, text, timestamp, boolean, integer, jsonb, uuid, varchar } from 'drizzle-orm/pg-core';

// Auth Users
export const authUsers = pgTable('auth_users', {
	id: uuid('id').primaryKey().defaultRandom(),
	email: varchar('email', { length: 255 }).notNull().unique(),
	passwordHash: text('password_hash').notNull(),
	role: varchar('role', { length: 50 }).notNull().$type<'patient' | 'nurse' | 'admin' | 'referrer'>(),
	isActive: boolean('is_active').notNull().default(true),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Sessions
export const sessions = pgTable('sessions', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: uuid('user_id')
		.notNull()
		.references(() => authUsers.id, { onDelete: 'cascade' }),
	expiresAt: timestamp('expires_at').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow()
});

// Patients
export const patients = pgTable('patients', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: uuid('user_id')
		.notNull()
		.references(() => authUsers.id, { onDelete: 'cascade' }),
	fullName: varchar('full_name', { length: 255 }).notNull(),
	dob: varchar('dob', { length: 10 }).notNull(), // YYYY-MM-DD
	phone: varchar('phone', { length: 20 }).notNull(),
	email: varchar('email', { length: 255 }).notNull(),
	address: jsonb('address').notNull().$type<{
		street: string;
		city: string;
		state: string;
		zipCode: string;
	}>(),
	preferredLanguage: varchar('preferred_language', { length: 50 }).notNull().default('English'),
	consentStatus: varchar('consent_status', { length: 20 })
		.notNull()
		.default('pending')
		.$type<'pending' | 'signed' | 'declined'>(),
	accessibilityNeeds: text('accessibility_needs'),
	emergencyContact: jsonb('emergency_contact').$type<{
		name: string;
		phone: string;
		relationship: string;
	}>(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Nurses
export const nurses = pgTable('nurses', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: uuid('user_id')
		.notNull()
		.references(() => authUsers.id, { onDelete: 'cascade' }),
	fullName: varchar('full_name', { length: 255 }).notNull(),
	email: varchar('email', { length: 255 }).notNull(),
	phone: varchar('phone', { length: 20 }).notNull(),
	rnLicenseNumber: varchar('rn_license_number', { length: 50 }).notNull(),
	licenseState: varchar('license_state', { length: 2 }).notNull().default('TX'),
	licenseExpiresAt: timestamp('license_expires_at').notNull(),
	specialties: jsonb('specialties').notNull().default([]).$type<string[]>(),
	serviceAreas: jsonb('service_areas').notNull().default([]).$type<string[]>(),
	isAvailable: boolean('is_available').notNull().default(true),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Referrals
export const referrals = pgTable('referrals', {
	id: uuid('id').primaryKey().defaultRandom(),
	sourceType: varchar('source_type', { length: 20 }).notNull().$type<'provider' | 'patient'>(),
	providerOrg: varchar('provider_org', { length: 255 }),
	providerContactName: varchar('provider_contact_name', { length: 255 }),
	providerContactEmail: varchar('provider_contact_email', { length: 255 }),
	providerContactPhone: varchar('provider_contact_phone', { length: 20 }),
	patientName: varchar('patient_name', { length: 255 }).notNull(),
	patientDob: varchar('patient_dob', { length: 10 }).notNull(),
	patientPhone: varchar('patient_phone', { length: 20 }),
	patientEmail: varchar('patient_email', { length: 255 }),
	payerName: varchar('payer_name', { length: 255 }),
	therapyType: varchar('therapy_type', { length: 255 }),
	notes: text('notes'),
	status: varchar('status', { length: 20 })
		.notNull()
		.default('new')
		.$type<'new' | 'triaged' | 'scheduled' | 'closed'>(),
	assignedNurseId: uuid('assigned_nurse_id').references(() => nurses.id),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Visits
export const visits = pgTable('visits', {
	id: uuid('id').primaryKey().defaultRandom(),
	patientId: uuid('patient_id')
		.notNull()
		.references(() => patients.id),
	nurseId: uuid('nurse_id')
		.notNull()
		.references(() => nurses.id),
	referralId: uuid('referral_id').references(() => referrals.id),
	scheduledStart: timestamp('scheduled_start').notNull(),
	scheduledEnd: timestamp('scheduled_end').notNull(),
	actualStart: timestamp('actual_start'),
	actualEnd: timestamp('actual_end'),
	status: varchar('status', { length: 20 })
		.notNull()
		.default('scheduled')
		.$type<'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'no_show'>(),
	checklist: jsonb('checklist').notNull().$type<{
		preVisit: { id: string; label: string; completed: boolean; completedAt?: string; notes?: string }[];
		duringVisit: { id: string; label: string; completed: boolean; completedAt?: string; notes?: string }[];
		postVisit: { id: string; label: string; completed: boolean; completedAt?: string; notes?: string }[];
	}>(),
	vitals: jsonb('vitals').$type<{
		bloodPressureSystolic?: number;
		bloodPressureDiastolic?: number;
		heartRate?: number;
		temperature?: number;
		oxygenSaturation?: number;
		weight?: number;
		recordedAt: string;
	}>(),
	notes: text('notes'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Audit Events
export const auditEvents = pgTable('audit_events', {
	id: uuid('id').primaryKey().defaultRandom(),
	actorUserId: uuid('actor_user_id').references(() => authUsers.id),
	actorRole: varchar('actor_role', { length: 50 }),
	action: varchar('action', { length: 50 }).notNull(),
	entityType: varchar('entity_type', { length: 100 }).notNull(),
	entityId: uuid('entity_id'),
	metadata: jsonb('metadata').$type<Record<string, unknown>>(),
	ipAddress: varchar('ip_address', { length: 45 }),
	userAgent: text('user_agent'),
	createdAt: timestamp('created_at').notNull().defaultNow()
});

// Epic Tokens
export const epicTokens = pgTable('epic_tokens', {
	id: uuid('id').primaryKey().defaultRandom(),
	orgKey: varchar('org_key', { length: 100 }).notNull().unique(),
	issuer: varchar('issuer', { length: 500 }).notNull(),
	patientId: varchar('patient_id', { length: 255 }),
	accessToken: text('access_token').notNull(),
	refreshToken: text('refresh_token'),
	tokenType: varchar('token_type', { length: 50 }).notNull(),
	scope: text('scope').notNull(),
	expiresAt: timestamp('expires_at').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Message Threads
export const messageThreads = pgTable('message_threads', {
	id: uuid('id').primaryKey().defaultRandom(),
	patientId: uuid('patient_id')
		.notNull()
		.references(() => patients.id),
	subject: varchar('subject', { length: 255 }).notNull(),
	status: varchar('status', { length: 20 }).notNull().default('open').$type<'open' | 'closed'>(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Messages
export const messages = pgTable('messages', {
	id: uuid('id').primaryKey().defaultRandom(),
	threadId: uuid('thread_id')
		.notNull()
		.references(() => messageThreads.id, { onDelete: 'cascade' }),
	senderId: uuid('sender_id')
		.notNull()
		.references(() => authUsers.id),
	senderRole: varchar('sender_role', { length: 50 }).notNull(),
	content: text('content').notNull(),
	isRead: boolean('is_read').notNull().default(false),
	createdAt: timestamp('created_at').notNull().defaultNow()
});

// Policy Documents
export const policyDocuments = pgTable('policy_documents', {
	id: uuid('id').primaryKey().defaultRandom(),
	title: varchar('title', { length: 255 }).notNull(),
	version: varchar('version', { length: 20 }).notNull(),
	content: text('content').notNull(),
	effectiveDate: timestamp('effective_date').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// Staff Attestations
export const staffAttestations = pgTable('staff_attestations', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: uuid('user_id')
		.notNull()
		.references(() => authUsers.id),
	policyId: uuid('policy_id')
		.notNull()
		.references(() => policyDocuments.id),
	attestedAt: timestamp('attested_at').notNull().defaultNow(),
	expiresAt: timestamp('expires_at')
});

// Authorizations (Prior Auth)
export const authorizations = pgTable('authorizations', {
	id: uuid('id').primaryKey().defaultRandom(),
	patientId: uuid('patient_id')
		.notNull()
		.references(() => patients.id),
	payerName: varchar('payer_name', { length: 255 }).notNull(),
	authorizationNumber: varchar('authorization_number', { length: 100 }),
	status: varchar('status', { length: 20 })
		.notNull()
		.default('pending')
		.$type<'pending' | 'approved' | 'denied' | 'expired'>(),
	validFrom: timestamp('valid_from'),
	validTo: timestamp('valid_to'),
	approvedVisits: integer('approved_visits'),
	usedVisits: integer('used_visits').default(0),
	notes: text('notes'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

