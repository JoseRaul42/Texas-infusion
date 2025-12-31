/**
 * Repository interfaces for Operations module
 */

import type {
	PharmacyPartner,
	PurchaseOrder,
	PurchaseOrderLine,
	PharmacyMessage,
	ReceivingLog,
	ReceivingItem,
	StorageUnit,
	StorageLocation,
	TempLog,
	TempExcursion,
	HazardousInventoryItem,
	HDTrainingAttestation,
	HDCleaningLog,
	IncidentReport,
	WasteContainer,
	WastePickup,
	WasteManifest,
	ComplianceAlert,
	Attachment,
	PurchaseOrderStatus,
	IncidentStatus,
	ExcursionDisposition,
	WasteContainerStatus,
	AlertStatus,
	HDTrainingModule
} from '$lib/models/operations.types';

// ============================================================================
// PHARMACY PARTNER REPOSITORY
// ============================================================================

export interface CreatePharmacyPartnerInput {
	name: string;
	address: string;
	contactName: string;
	phone: string;
	email: string;
	licenseNumber?: string;
	notes?: string;
	active?: boolean;
}

export interface PharmacyPartnerRepository {
	findById(id: string): Promise<PharmacyPartner | null>;
	findAll(activeOnly?: boolean): Promise<PharmacyPartner[]>;
	create(data: CreatePharmacyPartnerInput): Promise<PharmacyPartner>;
	update(id: string, data: Partial<PharmacyPartner>): Promise<PharmacyPartner | null>;
	delete(id: string): Promise<boolean>;
}

// ============================================================================
// PURCHASE ORDER REPOSITORY
// ============================================================================

export interface CreatePurchaseOrderInput {
	pharmacyPartnerId: string;
	poNumber: string;
	status?: PurchaseOrderStatus;
	expectedDeliveryDate?: Date;
	notes?: string;
}

export interface CreatePurchaseOrderLineInput {
	purchaseOrderId: string;
	itemName: string;
	ndc?: string;
	lot?: string;
	quantityOrdered: number;
	unit: string;
	coldChainRequired?: boolean;
	hazardous?: boolean;
	specialHandlingNotes?: string;
}

export interface PurchaseOrderRepository {
	findById(id: string): Promise<PurchaseOrder | null>;
	findByPharmacyPartnerId(pharmacyPartnerId: string): Promise<PurchaseOrder[]>;
	findByStatus(status: PurchaseOrderStatus): Promise<PurchaseOrder[]>;
	findAll(): Promise<PurchaseOrder[]>;
	create(data: CreatePurchaseOrderInput): Promise<PurchaseOrder>;
	update(id: string, data: Partial<PurchaseOrder>): Promise<PurchaseOrder | null>;
	updateStatus(id: string, status: PurchaseOrderStatus): Promise<PurchaseOrder | null>;
	delete(id: string): Promise<boolean>;
	// Lines
	findLinesByPOId(purchaseOrderId: string): Promise<PurchaseOrderLine[]>;
	createLine(data: CreatePurchaseOrderLineInput): Promise<PurchaseOrderLine>;
	deleteLine(id: string): Promise<boolean>;
}

// ============================================================================
// PHARMACY MESSAGE REPOSITORY
// ============================================================================

export interface CreatePharmacyMessageInput {
	pharmacyPartnerId: string;
	purchaseOrderId?: string;
	direction: 'inbound' | 'outbound';
	subject: string;
	body: string;
	attachmentIds?: string[];
}

export interface PharmacyMessageRepository {
	findById(id: string): Promise<PharmacyMessage | null>;
	findByPharmacyPartnerId(pharmacyPartnerId: string): Promise<PharmacyMessage[]>;
	findByPurchaseOrderId(purchaseOrderId: string): Promise<PharmacyMessage[]>;
	create(data: CreatePharmacyMessageInput): Promise<PharmacyMessage>;
}

// ============================================================================
// RECEIVING LOG REPOSITORY
// ============================================================================

export interface CreateReceivingLogInput {
	receivedAt: Date;
	pharmacyPartnerId: string;
	purchaseOrderId?: string;
	receiverUserId: string;
	carrier?: string;
	trackingNumber?: string;
	conditionOnArrival: 'ok' | 'damaged' | 'temp_suspect';
	tamperSealIntact: boolean;
	shipperTempIndicator?: 'pass' | 'fail';
	tempLogAttachmentId?: string;
	invoiceNumber?: string;
	notes?: string;
}

export interface CreateReceivingItemInput {
	receivingLogId: string;
	itemName: string;
	ndc?: string;
	lot?: string;
	expirationDate?: Date;
	quantityReceived: number;
	unit: string;
	coldChainRequired?: boolean;
	hazardous?: boolean;
	hazardousPPEUsed?: boolean;
	hazardousPutAwayChecklistCompleted?: boolean;
	storageLocationId?: string;
	photoAttachmentIds?: string[];
}

export interface ReceivingLogRepository {
	findById(id: string): Promise<ReceivingLog | null>;
	findByDateRange(startDate: Date, endDate: Date): Promise<ReceivingLog[]>;
	findByPharmacyPartnerId(pharmacyPartnerId: string): Promise<ReceivingLog[]>;
	findAll(): Promise<ReceivingLog[]>;
	create(data: CreateReceivingLogInput): Promise<ReceivingLog>;
	update(id: string, data: Partial<ReceivingLog>): Promise<ReceivingLog | null>;
	// Items
	findItemsByLogId(receivingLogId: string): Promise<ReceivingItem[]>;
	findItemById(id: string): Promise<ReceivingItem | null>;
	createItem(data: CreateReceivingItemInput): Promise<ReceivingItem>;
	updateItem(id: string, data: Partial<ReceivingItem>): Promise<ReceivingItem | null>;
	markItemPutAway(id: string, userId: string): Promise<ReceivingItem | null>;
}

// ============================================================================
// STORAGE UNIT REPOSITORY
// ============================================================================

export interface CreateStorageUnitInput {
	name: string;
	type: 'fridge' | 'freezer' | 'ambient';
	location: string;
	manufacturer?: string;
	model?: string;
	serialNumber?: string;
	tempMinC: number;
	tempMaxC: number;
	alarmMinC?: number;
	alarmMaxC?: number;
	active?: boolean;
}

export interface CreateStorageLocationInput {
	storageUnitId: string;
	shelfLabel?: string;
	binLabel?: string;
	notes?: string;
}

export interface StorageUnitRepository {
	findById(id: string): Promise<StorageUnit | null>;
	findAll(activeOnly?: boolean): Promise<StorageUnit[]>;
	create(data: CreateStorageUnitInput): Promise<StorageUnit>;
	update(id: string, data: Partial<StorageUnit>): Promise<StorageUnit | null>;
	delete(id: string): Promise<boolean>;
	// Locations
	findLocationById(id: string): Promise<StorageLocation | null>;
	findLocationsByUnitId(storageUnitId: string): Promise<StorageLocation[]>;
	createLocation(data: CreateStorageLocationInput): Promise<StorageLocation>;
	deleteLocation(id: string): Promise<boolean>;
}

// ============================================================================
// TEMP LOG REPOSITORY
// ============================================================================

export interface CreateTempLogInput {
	storageUnitId: string;
	recordedAt: Date;
	recordedByUserId: string;
	tempC: number;
	source?: 'manual' | 'auto';
	notes?: string;
}

export interface TempLogRepository {
	findById(id: string): Promise<TempLog | null>;
	findByStorageUnitId(storageUnitId: string, limit?: number): Promise<TempLog[]>;
	findByDateRange(storageUnitId: string, startDate: Date, endDate: Date): Promise<TempLog[]>;
	findLatestByStorageUnitId(storageUnitId: string): Promise<TempLog | null>;
	create(data: CreateTempLogInput): Promise<TempLog>;
	bulkCreate(data: CreateTempLogInput[]): Promise<TempLog[]>;
}

// ============================================================================
// TEMP EXCURSION REPOSITORY
// ============================================================================

export interface CreateTempExcursionInput {
	storageUnitId: string;
	startAt: Date;
	endAt?: Date;
	minTempC?: number;
	maxTempC?: number;
	detectedBy: 'system' | 'manual';
	disposition?: ExcursionDisposition;
	investigationNotes?: string;
	correctiveActions?: string;
	affectedItemIds?: string[];
	attachmentIds?: string[];
}

export interface TempExcursionRepository {
	findById(id: string): Promise<TempExcursion | null>;
	findByStorageUnitId(storageUnitId: string): Promise<TempExcursion[]>;
	findByDisposition(disposition: ExcursionDisposition): Promise<TempExcursion[]>;
	findByDateRange(startDate: Date, endDate: Date): Promise<TempExcursion[]>;
	findOpen(): Promise<TempExcursion[]>;
	create(data: CreateTempExcursionInput): Promise<TempExcursion>;
	update(id: string, data: Partial<TempExcursion>): Promise<TempExcursion | null>;
	resolve(id: string, notes: string, correctiveActions: string, resolvedByUserId: string): Promise<TempExcursion | null>;
}

// ============================================================================
// HAZARDOUS INVENTORY REPOSITORY
// ============================================================================

export interface CreateHazardousInventoryItemInput {
	receivingItemId?: string;
	itemName: string;
	ndc?: string;
	lot?: string;
	expirationDate?: Date;
	quantityOnHand: number;
	unit: string;
	storageLocationId?: string;
	cstdRequired?: boolean;
	ppeRequiredLevel?: 'standard' | 'enhanced';
	notes?: string;
}

export interface HazardousInventoryRepository {
	findById(id: string): Promise<HazardousInventoryItem | null>;
	findAll(): Promise<HazardousInventoryItem[]>;
	findByStorageLocationId(storageLocationId: string): Promise<HazardousInventoryItem[]>;
	findExpiringSoon(days: number): Promise<HazardousInventoryItem[]>;
	create(data: CreateHazardousInventoryItemInput): Promise<HazardousInventoryItem>;
	update(id: string, data: Partial<HazardousInventoryItem>): Promise<HazardousInventoryItem | null>;
	adjustQuantity(id: string, adjustment: number): Promise<HazardousInventoryItem | null>;
	delete(id: string): Promise<boolean>;
}

// ============================================================================
// HD TRAINING ATTESTATION REPOSITORY
// ============================================================================

export interface CreateHDTrainingAttestationInput {
	userId: string;
	completedAt: Date;
	expiresAt?: Date;
	module: HDTrainingModule;
	attachmentId?: string;
}

export interface HDTrainingAttestationRepository {
	findById(id: string): Promise<HDTrainingAttestation | null>;
	findByUserId(userId: string): Promise<HDTrainingAttestation[]>;
	findByModule(module: HDTrainingModule): Promise<HDTrainingAttestation[]>;
	findExpiringSoon(days: number): Promise<HDTrainingAttestation[]>;
	findExpired(): Promise<HDTrainingAttestation[]>;
	hasValidTraining(userId: string, module: HDTrainingModule): Promise<boolean>;
	create(data: CreateHDTrainingAttestationInput): Promise<HDTrainingAttestation>;
}

// ============================================================================
// HD CLEANING LOG REPOSITORY
// ============================================================================

export interface CreateHDCleaningLogInput {
	areaName: string;
	cleanedAt: Date;
	cleanedByUserId: string;
	agentUsed: string;
	checklistCompleted: boolean;
	notes?: string;
	attachmentIds?: string[];
}

export interface HDCleaningLogRepository {
	findById(id: string): Promise<HDCleaningLog | null>;
	findByDateRange(startDate: Date, endDate: Date): Promise<HDCleaningLog[]>;
	findByAreaName(areaName: string): Promise<HDCleaningLog[]>;
	create(data: CreateHDCleaningLogInput): Promise<HDCleaningLog>;
}

// ============================================================================
// INCIDENT REPORT REPOSITORY
// ============================================================================

export interface CreateIncidentReportInput {
	incidentType: IncidentReport['incidentType'];
	occurredAt: Date;
	location: string;
	reportedByUserId: string;
	description: string;
	immediateActionsTaken?: string;
	medicalEvaluationNeeded: boolean;
	supervisorNotified: boolean;
	status?: IncidentStatus;
	attachmentIds?: string[];
}

export interface IncidentReportRepository {
	findById(id: string): Promise<IncidentReport | null>;
	findByStatus(status: IncidentStatus): Promise<IncidentReport[]>;
	findByDateRange(startDate: Date, endDate: Date): Promise<IncidentReport[]>;
	findAll(): Promise<IncidentReport[]>;
	create(data: CreateIncidentReportInput): Promise<IncidentReport>;
	update(id: string, data: Partial<IncidentReport>): Promise<IncidentReport | null>;
	updateStatus(id: string, status: IncidentStatus): Promise<IncidentReport | null>;
}

// ============================================================================
// WASTE CONTAINER REPOSITORY
// ============================================================================

export interface CreateWasteContainerInput {
	wasteType: WasteContainer['wasteType'];
	location: string;
	placedInServiceAt: Date;
	capacityEstimate?: number;
	currentFillEstimate?: number;
	status?: WasteContainerStatus;
}

export interface WasteContainerRepository {
	findById(id: string): Promise<WasteContainer | null>;
	findByStatus(status: WasteContainerStatus): Promise<WasteContainer[]>;
	findByWasteType(wasteType: WasteContainer['wasteType']): Promise<WasteContainer[]>;
	findAll(): Promise<WasteContainer[]>;
	findNearingCapacity(threshold: number): Promise<WasteContainer[]>;
	create(data: CreateWasteContainerInput): Promise<WasteContainer>;
	update(id: string, data: Partial<WasteContainer>): Promise<WasteContainer | null>;
	updateFillEstimate(id: string, fillEstimate: number): Promise<WasteContainer | null>;
	close(id: string): Promise<WasteContainer | null>;
}

// ============================================================================
// WASTE PICKUP REPOSITORY
// ============================================================================

export interface CreateWastePickupInput {
	vendorName: string;
	scheduledAt: Date;
	completedAt?: Date;
	pickedUpBy?: string;
	manifestNumber?: string;
	notes?: string;
	attachmentIds?: string[];
}

export interface WastePickupRepository {
	findById(id: string): Promise<WastePickup | null>;
	findByDateRange(startDate: Date, endDate: Date): Promise<WastePickup[]>;
	findOverdue(): Promise<WastePickup[]>;
	findAll(): Promise<WastePickup[]>;
	create(data: CreateWastePickupInput): Promise<WastePickup>;
	update(id: string, data: Partial<WastePickup>): Promise<WastePickup | null>;
	complete(id: string, pickedUpBy: string): Promise<WastePickup | null>;
}

// ============================================================================
// WASTE MANIFEST REPOSITORY
// ============================================================================

export interface CreateWasteManifestInput {
	wastePickupId: string;
	wasteType: WasteManifest['wasteType'];
	containerIds: string[];
	manifestNumber: string;
	attachmentId?: string;
	signedAt?: Date;
}

export interface WasteManifestRepository {
	findById(id: string): Promise<WasteManifest | null>;
	findByPickupId(wastePickupId: string): Promise<WasteManifest[]>;
	findByDateRange(startDate: Date, endDate: Date): Promise<WasteManifest[]>;
	findMissingForCompletedPickups(): Promise<string[]>; // Returns pickup IDs without manifests
	create(data: CreateWasteManifestInput): Promise<WasteManifest>;
	sign(id: string): Promise<WasteManifest | null>;
}

// ============================================================================
// COMPLIANCE ALERT REPOSITORY
// ============================================================================

export interface CreateComplianceAlertInput {
	alertType: ComplianceAlert['alertType'];
	severity: ComplianceAlert['severity'];
	status?: AlertStatus;
	title: string;
	description: string;
	entityType: string;
	entityId: string;
	assignedToUserId?: string;
}

export interface ComplianceAlertRepository {
	findById(id: string): Promise<ComplianceAlert | null>;
	findByStatus(status: AlertStatus): Promise<ComplianceAlert[]>;
	findBySeverity(severity: ComplianceAlert['severity']): Promise<ComplianceAlert[]>;
	findByEntityType(entityType: string): Promise<ComplianceAlert[]>;
	findActiveByEntity(entityType: string, entityId: string): Promise<ComplianceAlert[]>;
	findAll(limit?: number): Promise<ComplianceAlert[]>;
	countActive(): Promise<number>;
	create(data: CreateComplianceAlertInput): Promise<ComplianceAlert>;
	acknowledge(id: string, userId: string): Promise<ComplianceAlert | null>;
	resolve(id: string, userId: string, notes?: string): Promise<ComplianceAlert | null>;
}

// ============================================================================
// ATTACHMENT REPOSITORY
// ============================================================================

export interface CreateAttachmentInput {
	entityType: string;
	entityId: string;
	filename: string;
	originalFilename: string;
	contentType: string;
	size: number;
	storageKey: string;
	uploadedByUserId: string;
}

export interface AttachmentRepository {
	findById(id: string): Promise<Attachment | null>;
	findByEntity(entityType: string, entityId: string): Promise<Attachment[]>;
	create(data: CreateAttachmentInput): Promise<Attachment>;
	delete(id: string): Promise<boolean>;
}

// ============================================================================
// AGGREGATED OPERATIONS REPOSITORIES
// ============================================================================

export interface OperationsRepositories {
	pharmacyPartner: PharmacyPartnerRepository;
	purchaseOrder: PurchaseOrderRepository;
	pharmacyMessage: PharmacyMessageRepository;
	receivingLog: ReceivingLogRepository;
	storageUnit: StorageUnitRepository;
	tempLog: TempLogRepository;
	tempExcursion: TempExcursionRepository;
	hazardousInventory: HazardousInventoryRepository;
	hdTrainingAttestation: HDTrainingAttestationRepository;
	hdCleaningLog: HDCleaningLogRepository;
	incidentReport: IncidentReportRepository;
	wasteContainer: WasteContainerRepository;
	wastePickup: WastePickupRepository;
	wasteManifest: WasteManifestRepository;
	complianceAlert: ComplianceAlertRepository;
	attachment: AttachmentRepository;
}

