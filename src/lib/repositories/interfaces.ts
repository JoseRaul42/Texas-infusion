/**
 * Repository interfaces for data access abstraction
 * Allows swapping between InMemory and Postgres implementations
 */

import type {
	AuthUser,
	Session,
	Patient,
	Nurse,
	Referral,
	Visit,
	AuditEvent,
	EpicToken,
	MessageThread,
	Message,
	PolicyDocument,
	StaffAttestation,
	Authorization,
	ReferralStatus,
	VisitStatus
} from '$lib/models/types';

// Generic repository interface
export interface Repository<T, CreateInput, UpdateInput = Partial<CreateInput>> {
	findById(id: string): Promise<T | null>;
	findAll(): Promise<T[]>;
	create(data: CreateInput): Promise<T>;
	update(id: string, data: UpdateInput): Promise<T | null>;
	delete(id: string): Promise<boolean>;
}

// Auth User Repository
export interface CreateAuthUserInput {
	email: string;
	passwordHash: string;
	role: AuthUser['role'];
}

export interface AuthUserRepository {
	findById(id: string): Promise<AuthUser | null>;
	findByEmail(email: string): Promise<AuthUser | null>;
	create(data: CreateAuthUserInput): Promise<AuthUser>;
	update(id: string, data: Partial<AuthUser>): Promise<AuthUser | null>;
	delete(id: string): Promise<boolean>;
}

// Session Repository
export interface SessionRepository {
	findById(id: string): Promise<Session | null>;
	findByUserId(userId: string): Promise<Session[]>;
	create(userId: string, expiresAt: Date): Promise<Session>;
	delete(id: string): Promise<boolean>;
	deleteByUserId(userId: string): Promise<boolean>;
	deleteExpired(): Promise<number>;
}

// Patient Repository
export interface CreatePatientInput {
	userId: string;
	fullName: string;
	dob: string;
	phone: string;
	email: string;
	address: Patient['address'];
	preferredLanguage?: string;
	accessibilityNeeds?: string;
	emergencyContact?: Patient['emergencyContact'];
}

export interface PatientRepository {
	findById(id: string): Promise<Patient | null>;
	findByUserId(userId: string): Promise<Patient | null>;
	findAll(): Promise<Patient[]>;
	create(data: CreatePatientInput): Promise<Patient>;
	update(id: string, data: Partial<Patient>): Promise<Patient | null>;
	search(query: string): Promise<Patient[]>;
}

// Nurse Repository
export interface CreateNurseInput {
	userId: string;
	fullName: string;
	email: string;
	phone: string;
	rnLicenseNumber: string;
	licenseState?: string;
	licenseExpiresAt: Date;
	specialties?: string[];
	serviceAreas?: string[];
}

export interface NurseRepository {
	findById(id: string): Promise<Nurse | null>;
	findByUserId(userId: string): Promise<Nurse | null>;
	findAll(): Promise<Nurse[]>;
	findAvailable(date: Date, serviceArea?: string): Promise<Nurse[]>;
	create(data: CreateNurseInput): Promise<Nurse>;
	update(id: string, data: Partial<Nurse>): Promise<Nurse | null>;
}

// Referral Repository
export interface CreateReferralInput {
	sourceType: Referral['sourceType'];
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
}

export interface ReferralRepository {
	findById(id: string): Promise<Referral | null>;
	findAll(): Promise<Referral[]>;
	findByStatus(status: ReferralStatus): Promise<Referral[]>;
	create(data: CreateReferralInput): Promise<Referral>;
	update(id: string, data: Partial<Referral>): Promise<Referral | null>;
	updateStatus(id: string, status: ReferralStatus, assignedNurseId?: string): Promise<Referral | null>;
}

// Visit Repository
export interface CreateVisitInput {
	patientId: string;
	nurseId: string;
	referralId?: string;
	scheduledStart: Date;
	scheduledEnd: Date;
	checklist?: Visit['checklist'];
}

export interface VisitRepository {
	findById(id: string): Promise<Visit | null>;
	findAll(): Promise<Visit[]>;
	findByPatientId(patientId: string): Promise<Visit[]>;
	findByNurseId(nurseId: string): Promise<Visit[]>;
	findByNurseIdAndDate(nurseId: string, date: Date): Promise<Visit[]>;
	findByStatus(status: VisitStatus): Promise<Visit[]>;
	create(data: CreateVisitInput): Promise<Visit>;
	update(id: string, data: Partial<Visit>): Promise<Visit | null>;
	updateStatus(id: string, status: VisitStatus): Promise<Visit | null>;
	updateChecklist(id: string, checklist: Visit['checklist']): Promise<Visit | null>;
	updateVitals(id: string, vitals: Visit['vitals']): Promise<Visit | null>;
}

// Audit Repository
export interface CreateAuditEventInput {
	actorUserId?: string;
	actorRole?: AuditEvent['actorRole'];
	action: AuditEvent['action'];
	entityType: string;
	entityId?: string;
	metadata?: Record<string, unknown>;
	ipAddress?: string;
	userAgent?: string;
}

export interface AuditRepository {
	create(data: CreateAuditEventInput): Promise<AuditEvent>;
	findAll(limit?: number, offset?: number): Promise<AuditEvent[]>;
	findByUserId(userId: string, limit?: number): Promise<AuditEvent[]>;
	findByEntityType(entityType: string, limit?: number): Promise<AuditEvent[]>;
	findByAction(action: AuditEvent['action'], limit?: number): Promise<AuditEvent[]>;
	count(): Promise<number>;
}

// Epic Token Repository
export interface CreateEpicTokenInput {
	orgKey: string;
	issuer: string;
	patientId?: string;
	accessToken: string;
	refreshToken?: string;
	tokenType: string;
	scope: string;
	expiresAt: Date;
}

export interface EpicTokenRepository {
	findById(id: string): Promise<EpicToken | null>;
	findByOrgKey(orgKey: string): Promise<EpicToken | null>;
	create(data: CreateEpicTokenInput): Promise<EpicToken>;
	update(id: string, data: Partial<EpicToken>): Promise<EpicToken | null>;
	delete(id: string): Promise<boolean>;
}

// Message Repository
export interface CreateMessageThreadInput {
	patientId: string;
	subject: string;
}

export interface CreateMessageInput {
	threadId: string;
	senderId: string;
	senderRole: Message['senderRole'];
	content: string;
}

export interface MessageRepository {
	// Threads
	findThreadById(id: string): Promise<MessageThread | null>;
	findThreadsByPatientId(patientId: string): Promise<MessageThread[]>;
	createThread(data: CreateMessageThreadInput): Promise<MessageThread>;
	updateThreadStatus(id: string, status: MessageThread['status']): Promise<MessageThread | null>;
	// Messages
	findMessagesByThreadId(threadId: string): Promise<Message[]>;
	createMessage(data: CreateMessageInput): Promise<Message>;
	markAsRead(messageId: string): Promise<boolean>;
}

// Policy & Attestation Repository
export interface PolicyRepository {
	findById(id: string): Promise<PolicyDocument | null>;
	findAll(): Promise<PolicyDocument[]>;
	create(data: Omit<PolicyDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<PolicyDocument>;
}

export interface AttestationRepository {
	findAll(): Promise<StaffAttestation[]>;
	findByUserId(userId: string): Promise<StaffAttestation[]>;
	findByPolicyId(policyId: string): Promise<StaffAttestation[]>;
	create(userId: string, policyId: string, expiresAt?: Date): Promise<StaffAttestation>;
	hasAttested(userId: string, policyId: string): Promise<boolean>;
}

// Authorization Repository
export interface AuthorizationRepository {
	findById(id: string): Promise<Authorization | null>;
	findByPatientId(patientId: string): Promise<Authorization[]>;
	findAll(): Promise<Authorization[]>;
	create(data: Omit<Authorization, 'id' | 'createdAt' | 'updatedAt'>): Promise<Authorization>;
	update(id: string, data: Partial<Authorization>): Promise<Authorization | null>;
}

// Aggregated repositories interface
export interface Repositories {
	authUser: AuthUserRepository;
	session: SessionRepository;
	patient: PatientRepository;
	nurse: NurseRepository;
	referral: ReferralRepository;
	visit: VisitRepository;
	audit: AuditRepository;
	epicToken: EpicTokenRepository;
	message: MessageRepository;
	policy: PolicyRepository;
	attestation: AttestationRepository;
	authorization: AuthorizationRepository;
}

