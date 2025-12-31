/**
 * Operations Management Types
 * For ambulatory infusion center operations, compliance, and pharmacy interface
 */

// ============================================================================
// EXTENDED ROLES FOR OPERATIONS
// ============================================================================

export type OperationsRole = 
	| 'admin' 
	| 'ops_manager' 
	| 'pharmacist' 
	| 'nurse' 
	| 'auditor' 
	| 'viewer';

export interface OperationsPermissions {
	canManagePharmacy: boolean;
	canReceive: boolean;
	canManageStorage: boolean;
	canAccessHazardous: boolean;
	canReportIncidents: boolean;
	canManageWaste: boolean;
	canViewReports: boolean;
	canExport: boolean;
	canManageRoles: boolean;
}

export const ROLE_PERMISSIONS: Record<OperationsRole, OperationsPermissions> = {
	admin: {
		canManagePharmacy: true,
		canReceive: true,
		canManageStorage: true,
		canAccessHazardous: true,
		canReportIncidents: true,
		canManageWaste: true,
		canViewReports: true,
		canExport: true,
		canManageRoles: true
	},
	ops_manager: {
		canManagePharmacy: true,
		canReceive: true,
		canManageStorage: true,
		canAccessHazardous: true,
		canReportIncidents: true,
		canManageWaste: true,
		canViewReports: true,
		canExport: true,
		canManageRoles: false
	},
	pharmacist: {
		canManagePharmacy: true,
		canReceive: true,
		canManageStorage: true,
		canAccessHazardous: true,
		canReportIncidents: true,
		canManageWaste: false,
		canViewReports: true,
		canExport: true,
		canManageRoles: false
	},
	nurse: {
		canManagePharmacy: false,
		canReceive: true,
		canManageStorage: false,
		canAccessHazardous: true, // With HD training
		canReportIncidents: true,
		canManageWaste: false,
		canViewReports: false,
		canExport: false,
		canManageRoles: false
	},
	auditor: {
		canManagePharmacy: false,
		canReceive: false,
		canManageStorage: false,
		canAccessHazardous: false,
		canReportIncidents: false,
		canManageWaste: false,
		canViewReports: true,
		canExport: true,
		canManageRoles: false
	},
	viewer: {
		canManagePharmacy: false,
		canReceive: false,
		canManageStorage: false,
		canAccessHazardous: false,
		canReportIncidents: false,
		canManageWaste: false,
		canViewReports: true,
		canExport: false,
		canManageRoles: false
	}
};

// ============================================================================
// A) PHARMACY INTERFACE
// ============================================================================

export interface PharmacyPartner {
	id: string;
	name: string;
	address: string;
	contactName: string;
	phone: string;
	email: string;
	licenseNumber?: string;
	notes?: string;
	active: boolean;
	createdAt: Date;
	updatedAt: Date;
}

export type PurchaseOrderStatus = 'draft' | 'sent' | 'partial' | 'received' | 'closed' | 'cancelled';

export interface PurchaseOrder {
	id: string;
	pharmacyPartnerId: string;
	poNumber: string;
	status: PurchaseOrderStatus;
	expectedDeliveryDate?: Date;
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface PurchaseOrderLine {
	id: string;
	purchaseOrderId: string;
	itemName: string;
	ndc?: string;
	lot?: string;
	quantityOrdered: number;
	unit: string;
	coldChainRequired: boolean;
	hazardous: boolean;
	specialHandlingNotes?: string;
	createdAt: Date;
}

export type MessageDirection = 'inbound' | 'outbound';

export interface PharmacyMessage {
	id: string;
	pharmacyPartnerId: string;
	purchaseOrderId?: string;
	direction: MessageDirection;
	subject: string;
	body: string;
	attachmentIds: string[];
	createdAt: Date;
}

// ============================================================================
// B) RECEIVING LOGS
// ============================================================================

export type ArrivalCondition = 'ok' | 'damaged' | 'temp_suspect';

export interface ReceivingLog {
	id: string;
	receivedAt: Date;
	pharmacyPartnerId: string;
	purchaseOrderId?: string;
	receiverUserId: string;
	carrier?: string;
	trackingNumber?: string;
	conditionOnArrival: ArrivalCondition;
	tamperSealIntact: boolean;
	shipperTempIndicator?: 'pass' | 'fail';
	tempLogAttachmentId?: string;
	invoiceNumber?: string;
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface ReceivingItem {
	id: string;
	receivingLogId: string;
	itemName: string;
	ndc?: string;
	lot?: string;
	expirationDate?: Date;
	quantityReceived: number;
	unit: string;
	coldChainRequired: boolean;
	hazardous: boolean;
	hazardousPPEUsed?: boolean;
	hazardousPutAwayChecklistCompleted?: boolean;
	storageLocationId?: string;
	putAwayCompletedAt?: Date;
	putAwayByUserId?: string;
	photoAttachmentIds: string[];
	createdAt: Date;
	updatedAt: Date;
}

// ============================================================================
// C) STORAGE & TEMPERATURE COMPLIANCE
// ============================================================================

export type StorageUnitType = 'fridge' | 'freezer' | 'ambient';

export interface StorageUnit {
	id: string;
	name: string;
	type: StorageUnitType;
	location: string;
	manufacturer?: string;
	model?: string;
	serialNumber?: string;
	tempMinC: number;
	tempMaxC: number;
	alarmMinC?: number;
	alarmMaxC?: number;
	active: boolean;
	createdAt: Date;
	updatedAt: Date;
}

export interface StorageLocation {
	id: string;
	storageUnitId: string;
	shelfLabel?: string;
	binLabel?: string;
	notes?: string;
	createdAt: Date;
}

export type TempLogSource = 'manual' | 'auto';

export interface TempLog {
	id: string;
	storageUnitId: string;
	recordedAt: Date;
	recordedByUserId: string;
	tempC: number;
	source: TempLogSource;
	notes?: string;
	createdAt: Date;
}

export type ExcursionDetectedBy = 'system' | 'manual';
export type ExcursionDisposition = 'pending' | 'investigating' | 'resolved';

export interface TempExcursion {
	id: string;
	storageUnitId: string;
	startAt: Date;
	endAt?: Date;
	minTempC?: number;
	maxTempC?: number;
	detectedBy: ExcursionDetectedBy;
	disposition: ExcursionDisposition;
	investigationNotes?: string;
	correctiveActions?: string;
	affectedItemIds: string[];
	attachmentIds: string[];
	createdAt: Date;
	updatedAt: Date;
}

// ============================================================================
// D) HAZARDOUS DRUG HANDLING
// ============================================================================

export type PPERequiredLevel = 'standard' | 'enhanced';

export interface HazardousInventoryItem {
	id: string;
	receivingItemId?: string;
	itemName: string;
	ndc?: string;
	lot?: string;
	expirationDate?: Date;
	quantityOnHand: number;
	unit: string;
	storageLocationId?: string;
	cstdRequired: boolean;
	ppeRequiredLevel: PPERequiredLevel;
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

export type HDTrainingModule = 
	| 'hd_overview' 
	| 'ppe' 
	| 'cstd' 
	| 'spill_response' 
	| 'waste_segregation';

export interface HDTrainingAttestation {
	id: string;
	userId: string;
	completedAt: Date;
	expiresAt?: Date;
	module: HDTrainingModule;
	attachmentId?: string;
	createdAt: Date;
}

export interface HDCleaningLog {
	id: string;
	areaName: string;
	cleanedAt: Date;
	cleanedByUserId: string;
	agentUsed: string;
	checklistCompleted: boolean;
	notes?: string;
	attachmentIds: string[];
	createdAt: Date;
}

// ============================================================================
// E) SPILL KIT & INCIDENT REPORTING
// ============================================================================

export type IncidentType = 
	| 'hd_spill' 
	| 'exposure' 
	| 'needle_stick' 
	| 'med_error_near_miss' 
	| 'other';

export type IncidentStatus = 'open' | 'in_review' | 'closed';

export interface IncidentReport {
	id: string;
	incidentType: IncidentType;
	occurredAt: Date;
	location: string;
	reportedByUserId: string;
	description: string;
	immediateActionsTaken?: string;
	medicalEvaluationNeeded: boolean;
	supervisorNotified: boolean;
	status: IncidentStatus;
	rootCauseSummary?: string;
	correctiveActions?: string;
	attachmentIds: string[];
	createdAt: Date;
	updatedAt: Date;
}

// ============================================================================
// F) WASTE TRACKING
// ============================================================================

export type WasteType = 'trace_chemo' | 'rcra_hazardous' | 'sharps' | 'rmw';

export type WasteContainerStatus = 'active' | 'closed' | 'picked_up';

export interface WasteContainer {
	id: string;
	wasteType: WasteType;
	location: string;
	placedInServiceAt: Date;
	capacityEstimate?: number; // percentage
	currentFillEstimate?: number; // percentage
	status: WasteContainerStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface WastePickup {
	id: string;
	vendorName: string;
	scheduledAt: Date;
	completedAt?: Date;
	pickedUpBy?: string;
	manifestNumber?: string;
	notes?: string;
	attachmentIds: string[];
	createdAt: Date;
	updatedAt: Date;
}

export interface WasteManifest {
	id: string;
	wastePickupId: string;
	wasteType: WasteType;
	containerIds: string[];
	manifestNumber: string;
	attachmentId?: string;
	signedAt?: Date;
	createdAt: Date;
}

// ============================================================================
// G) COMPLIANCE ENGINE - ALERTS & TASKS
// ============================================================================

export type ComplianceAlertType =
	| 'temp_excursion'
	| 'receiving_incomplete'
	| 'hd_training_expired'
	| 'hd_training_missing'
	| 'waste_pickup_overdue'
	| 'waste_container_full'
	| 'waste_manifest_missing'
	| 'incident_pending_review';

export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

export interface ComplianceAlert {
	id: string;
	alertType: ComplianceAlertType;
	severity: AlertSeverity;
	status: AlertStatus;
	title: string;
	description: string;
	entityType: string;
	entityId: string;
	assignedToUserId?: string;
	acknowledgedAt?: Date;
	acknowledgedByUserId?: string;
	resolvedAt?: Date;
	resolvedByUserId?: string;
	resolutionNotes?: string;
	createdAt: Date;
	updatedAt: Date;
}

// ============================================================================
// ATTACHMENTS (File handling)
// ============================================================================

export interface Attachment {
	id: string;
	entityType: string;
	entityId: string;
	filename: string;
	originalFilename: string;
	contentType: string;
	size: number;
	storageKey: string;
	uploadedByUserId: string;
	uploadedAt: Date;
}

// ============================================================================
// EXTENDED AUDIT ACTION TYPES
// ============================================================================

export type OperationsAuditAction =
	| 'create'
	| 'read'
	| 'update'
	| 'delete'
	| 'login'
	| 'logout'
	| 'export'
	| 'upload'
	| 'download'
	| 'acknowledge_alert'
	| 'resolve_alert';

// ============================================================================
// DASHBOARD STATS
// ============================================================================

export interface OperationsDashboardStats {
	activeAlerts: number;
	pendingReceiving: number;
	tempExcursions: number;
	openIncidents: number;
	overduePickups: number;
	expiringHDTraining: number;
}

// ============================================================================
// EXPORT TYPES
// ============================================================================

export interface AuditPacketParams {
	startDate: Date;
	endDate: Date;
	facilityLocation?: string;
	pharmacyPartnerId?: string;
	includeReceivingLogs: boolean;
	includeExcursions: boolean;
	includeWasteManifests: boolean;
	includeIncidents: boolean;
	includeTrainingAttestations: boolean;
}

export interface AuditPacketData {
	generatedAt: Date;
	params: AuditPacketParams;
	receivingLogs: ReceivingLog[];
	tempExcursions: TempExcursion[];
	wastePickups: WastePickup[];
	wasteManifests: WasteManifest[];
	incidents: IncidentReport[];
	trainingAttestations: HDTrainingAttestation[];
}

