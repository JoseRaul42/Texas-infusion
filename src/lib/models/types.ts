/**
 * Core domain models for the home infusion therapy platform
 */

// User roles for RBAC
export type UserRole = 'patient' | 'nurse' | 'admin' | 'referrer';

// Base user for authentication
export interface AuthUser {
	id: string;
	email: string;
	passwordHash: string;
	role: UserRole;
	isActive: boolean;
	createdAt: Date;
	updatedAt: Date;
}

// Session for auth
export interface Session {
	id: string;
	userId: string;
	expiresAt: Date;
	createdAt: Date;
}

// Patient profile
export interface Patient {
	id: string;
	userId: string;
	fullName: string;
	dob: string; // ISO date string
	phone: string;
	email: string;
	address: Address;
	preferredLanguage: string;
	consentStatus: 'pending' | 'signed' | 'declined';
	accessibilityNeeds?: string;
	emergencyContact?: EmergencyContact;
	createdAt: Date;
	updatedAt: Date;
}

export interface Address {
	street: string;
	city: string;
	state: string;
	zipCode: string;
}

export interface EmergencyContact {
	name: string;
	phone: string;
	relationship: string;
}

// Nurse profile
export interface Nurse {
	id: string;
	userId: string;
	fullName: string;
	email: string;
	phone: string;
	rnLicenseNumber: string;
	licenseState: string; // Default "TX"
	licenseExpiresAt: Date;
	specialties: string[];
	serviceAreas: string[]; // Zip codes or regions
	isAvailable: boolean;
	createdAt: Date;
	updatedAt: Date;
}

// Referral from provider or patient
export type ReferralSourceType = 'provider' | 'patient';
export type ReferralStatus = 'new' | 'triaged' | 'scheduled' | 'closed';

export interface Referral {
	id: string;
	sourceType: ReferralSourceType;
	providerOrg?: string;
	providerContactName?: string;
	providerContactEmail?: string;
	providerContactPhone?: string;
	patientName: string;
	patientDob: string;
	patientPhone?: string;
	patientEmail?: string;
	payerName?: string;
	therapyType?: string;
	notes?: string;
	status: ReferralStatus;
	assignedNurseId?: string;
	createdAt: Date;
	updatedAt: Date;
}

// Visit/Appointment
export type VisitStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';

export interface Visit {
	id: string;
	patientId: string;
	nurseId: string;
	referralId?: string;
	scheduledStart: Date;
	scheduledEnd: Date;
	actualStart?: Date;
	actualEnd?: Date;
	status: VisitStatus;
	checklist: VisitChecklist;
	vitals?: Vitals;
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface VisitChecklist {
	preVisit: ChecklistItem[];
	duringVisit: ChecklistItem[];
	postVisit: ChecklistItem[];
}

export interface ChecklistItem {
	id: string;
	label: string;
	completed: boolean;
	completedAt?: Date;
	notes?: string;
}

export interface Vitals {
	bloodPressureSystolic?: number;
	bloodPressureDiastolic?: number;
	heartRate?: number;
	temperature?: number;
	oxygenSaturation?: number;
	weight?: number;
	recordedAt: Date;
}

// Messaging
export interface MessageThread {
	id: string;
	patientId: string;
	subject: string;
	status: 'open' | 'closed';
	createdAt: Date;
	updatedAt: Date;
}

export interface Message {
	id: string;
	threadId: string;
	senderId: string;
	senderRole: UserRole;
	content: string;
	isRead: boolean;
	createdAt: Date;
}

// Audit logging
export type AuditAction =
	| 'create'
	| 'read'
	| 'update'
	| 'delete'
	| 'login'
	| 'logout'
	| 'access_denied'
	| 'epic_connect'
	| 'epic_disconnect';

export interface AuditEvent {
	id: string;
	actorUserId?: string;
	actorRole?: UserRole;
	action: AuditAction;
	entityType: string;
	entityId?: string;
	metadata?: Record<string, unknown>;
	ipAddress?: string;
	userAgent?: string;
	createdAt: Date;
}

// Epic Integration
export interface EpicToken {
	id: string;
	orgKey: string;
	issuer: string;
	patientId?: string;
	accessToken: string;
	refreshToken?: string;
	tokenType: string;
	scope: string;
	expiresAt: Date;
	createdAt: Date;
	updatedAt: Date;
}

// Compliance
export interface PolicyDocument {
	id: string;
	title: string;
	version: string;
	content: string;
	effectiveDate: Date;
	createdAt: Date;
	updatedAt: Date;
}

export interface StaffAttestation {
	id: string;
	userId: string;
	policyId: string;
	attestedAt: Date;
	expiresAt?: Date;
}

// Authorization/Prior Auth tracking
export type AuthorizationStatus = 'pending' | 'approved' | 'denied' | 'expired';

export interface Authorization {
	id: string;
	patientId: string;
	payerName: string;
	authorizationNumber?: string;
	status: AuthorizationStatus;
	validFrom?: Date;
	validTo?: Date;
	approvedVisits?: number;
	usedVisits?: number;
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

