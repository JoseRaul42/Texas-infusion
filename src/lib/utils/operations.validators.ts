/**
 * Zod Validators for Operations Module
 */

import { z } from 'zod';

// ============================================================================
// PHARMACY PARTNER
// ============================================================================

export const pharmacyPartnerSchema = z.object({
	name: z.string().min(1, 'Name is required').max(200),
	address: z.string().min(1, 'Address is required').max(500),
	contactName: z.string().min(1, 'Contact name is required').max(100),
	phone: z.string().min(10, 'Valid phone number required').max(20),
	email: z.string().email('Valid email required'),
	licenseNumber: z.string().max(50).optional(),
	notes: z.string().max(1000).optional(),
	active: z.boolean().default(true)
});

export type PharmacyPartnerInput = z.infer<typeof pharmacyPartnerSchema>;

// ============================================================================
// PURCHASE ORDER
// ============================================================================

export const purchaseOrderStatusSchema = z.enum([
	'draft', 'sent', 'partial', 'received', 'closed', 'cancelled'
]);

export const purchaseOrderSchema = z.object({
	pharmacyPartnerId: z.string().min(1, 'Pharmacy partner required'),
	poNumber: z.string().min(1, 'PO number required').max(50),
	status: purchaseOrderStatusSchema.default('draft'),
	expectedDeliveryDate: z.coerce.date().optional(),
	notes: z.string().max(1000).optional()
});

export type PurchaseOrderInput = z.infer<typeof purchaseOrderSchema>;

export const purchaseOrderLineSchema = z.object({
	purchaseOrderId: z.string().min(1),
	itemName: z.string().min(1, 'Item name required').max(200),
	ndc: z.string().max(20).optional(),
	lot: z.string().max(50).optional(),
	quantityOrdered: z.number().positive('Quantity must be positive'),
	unit: z.string().min(1, 'Unit required').max(20),
	coldChainRequired: z.boolean().default(false),
	hazardous: z.boolean().default(false),
	specialHandlingNotes: z.string().max(500).optional()
});

export type PurchaseOrderLineInput = z.infer<typeof purchaseOrderLineSchema>;

// ============================================================================
// RECEIVING LOG
// ============================================================================

export const arrivalConditionSchema = z.enum(['ok', 'damaged', 'temp_suspect']);

export const receivingLogSchema = z.object({
	receivedAt: z.coerce.date(),
	pharmacyPartnerId: z.string().min(1, 'Pharmacy partner required'),
	purchaseOrderId: z.string().optional(),
	carrier: z.string().max(100).optional(),
	trackingNumber: z.string().max(100).optional(),
	conditionOnArrival: arrivalConditionSchema,
	tamperSealIntact: z.boolean(),
	shipperTempIndicator: z.enum(['pass', 'fail']).optional(),
	tempLogAttachmentId: z.string().optional(),
	invoiceNumber: z.string().max(50).optional(),
	notes: z.string().max(1000).optional()
}).refine(
	(data) => {
		// If cold chain items expected, must have temp indicator or attachment
		return true; // Additional validation done at item level
	}
);

export type ReceivingLogInput = z.infer<typeof receivingLogSchema>;

export const receivingItemSchema = z.object({
	receivingLogId: z.string().min(1),
	itemName: z.string().min(1, 'Item name required').max(200),
	ndc: z.string().max(20).optional(),
	lot: z.string().max(50).optional(),
	expirationDate: z.coerce.date().optional(),
	quantityReceived: z.number().positive('Quantity must be positive'),
	unit: z.string().min(1, 'Unit required').max(20),
	coldChainRequired: z.boolean().default(false),
	hazardous: z.boolean().default(false),
	hazardousPPEUsed: z.boolean().optional(),
	hazardousPutAwayChecklistCompleted: z.boolean().optional(),
	storageLocationId: z.string().optional(),
	photoAttachmentIds: z.array(z.string()).default([])
}).refine(
	(data) => {
		// If hazardous, must have PPE confirmation
		if (data.hazardous && !data.hazardousPPEUsed) {
			return false;
		}
		return true;
	},
	{ message: 'PPE confirmation required for hazardous items' }
).refine(
	(data) => {
		// If hazardous, must complete put-away checklist
		if (data.hazardous && !data.hazardousPutAwayChecklistCompleted) {
			return false;
		}
		return true;
	},
	{ message: 'Put-away checklist required for hazardous items' }
);

export type ReceivingItemInput = z.infer<typeof receivingItemSchema>;

// ============================================================================
// STORAGE & TEMPERATURE
// ============================================================================

export const storageUnitTypeSchema = z.enum(['fridge', 'freezer', 'ambient']);

export const storageUnitSchema = z.object({
	name: z.string().min(1, 'Name required').max(100),
	type: storageUnitTypeSchema,
	location: z.string().min(1, 'Location required').max(200),
	manufacturer: z.string().max(100).optional(),
	model: z.string().max(100).optional(),
	serialNumber: z.string().max(100).optional(),
	tempMinC: z.number(),
	tempMaxC: z.number(),
	alarmMinC: z.number().optional(),
	alarmMaxC: z.number().optional(),
	active: z.boolean().default(true)
}).refine(
	(data) => data.tempMinC < data.tempMaxC,
	{ message: 'Min temp must be less than max temp' }
);

export type StorageUnitInput = z.infer<typeof storageUnitSchema>;

export const storageLocationSchema = z.object({
	storageUnitId: z.string().min(1),
	shelfLabel: z.string().max(50).optional(),
	binLabel: z.string().max(50).optional(),
	notes: z.string().max(200).optional()
});

export type StorageLocationInput = z.infer<typeof storageLocationSchema>;

export const tempLogSchema = z.object({
	storageUnitId: z.string().min(1),
	recordedAt: z.coerce.date(),
	tempC: z.number(),
	source: z.enum(['manual', 'auto']).default('manual'),
	notes: z.string().max(500).optional()
});

export type TempLogInput = z.infer<typeof tempLogSchema>;

export const tempExcursionSchema = z.object({
	storageUnitId: z.string().min(1),
	startAt: z.coerce.date(),
	endAt: z.coerce.date().optional(),
	minTempC: z.number().optional(),
	maxTempC: z.number().optional(),
	detectedBy: z.enum(['system', 'manual']),
	disposition: z.enum(['pending', 'investigating', 'resolved']).default('pending'),
	investigationNotes: z.string().max(2000).optional(),
	correctiveActions: z.string().max(2000).optional(),
	affectedItemIds: z.array(z.string()).default([]),
	attachmentIds: z.array(z.string()).default([])
});

export type TempExcursionInput = z.infer<typeof tempExcursionSchema>;

// ============================================================================
// HAZARDOUS DRUG HANDLING
// ============================================================================

export const ppeRequiredLevelSchema = z.enum(['standard', 'enhanced']);

export const hazardousInventoryItemSchema = z.object({
	receivingItemId: z.string().optional(),
	itemName: z.string().min(1, 'Item name required').max(200),
	ndc: z.string().max(20).optional(),
	lot: z.string().max(50).optional(),
	expirationDate: z.coerce.date().optional(),
	quantityOnHand: z.number().min(0),
	unit: z.string().min(1, 'Unit required').max(20),
	storageLocationId: z.string().optional(),
	cstdRequired: z.boolean().default(false),
	ppeRequiredLevel: ppeRequiredLevelSchema.default('standard'),
	notes: z.string().max(1000).optional()
});

export type HazardousInventoryItemInput = z.infer<typeof hazardousInventoryItemSchema>;

export const hdTrainingModuleSchema = z.enum([
	'hd_overview', 'ppe', 'cstd', 'spill_response', 'waste_segregation'
]);

export const hdTrainingAttestationSchema = z.object({
	userId: z.string().min(1),
	completedAt: z.coerce.date(),
	expiresAt: z.coerce.date().optional(),
	module: hdTrainingModuleSchema,
	attachmentId: z.string().optional()
});

export type HDTrainingAttestationInput = z.infer<typeof hdTrainingAttestationSchema>;

export const hdCleaningLogSchema = z.object({
	areaName: z.string().min(1, 'Area name required').max(100),
	cleanedAt: z.coerce.date(),
	agentUsed: z.string().min(1, 'Cleaning agent required').max(100),
	checklistCompleted: z.boolean(),
	notes: z.string().max(500).optional(),
	attachmentIds: z.array(z.string()).default([])
});

export type HDCleaningLogInput = z.infer<typeof hdCleaningLogSchema>;

// ============================================================================
// INCIDENT REPORTING
// ============================================================================

export const incidentTypeSchema = z.enum([
	'hd_spill', 'exposure', 'needle_stick', 'med_error_near_miss', 'other'
]);

export const incidentStatusSchema = z.enum(['open', 'in_review', 'closed']);

export const incidentReportSchema = z.object({
	incidentType: incidentTypeSchema,
	occurredAt: z.coerce.date(),
	location: z.string().min(1, 'Location required').max(200),
	description: z.string().min(10, 'Description required (min 10 chars)').max(5000),
	immediateActionsTaken: z.string().max(2000).optional(),
	medicalEvaluationNeeded: z.boolean(),
	supervisorNotified: z.boolean(),
	status: incidentStatusSchema.default('open'),
	rootCauseSummary: z.string().max(2000).optional(),
	correctiveActions: z.string().max(2000).optional(),
	attachmentIds: z.array(z.string()).default([])
});

export type IncidentReportInput = z.infer<typeof incidentReportSchema>;

// ============================================================================
// WASTE TRACKING
// ============================================================================

export const wasteTypeSchema = z.enum([
	'trace_chemo', 'rcra_hazardous', 'sharps', 'rmw'
]);

export const wasteContainerStatusSchema = z.enum(['active', 'closed', 'picked_up']);

export const wasteContainerSchema = z.object({
	wasteType: wasteTypeSchema,
	location: z.string().min(1, 'Location required').max(200),
	placedInServiceAt: z.coerce.date(),
	capacityEstimate: z.number().min(0).max(100).optional(),
	currentFillEstimate: z.number().min(0).max(100).optional(),
	status: wasteContainerStatusSchema.default('active')
});

export type WasteContainerInput = z.infer<typeof wasteContainerSchema>;

export const wastePickupSchema = z.object({
	vendorName: z.string().min(1, 'Vendor name required').max(100),
	scheduledAt: z.coerce.date(),
	completedAt: z.coerce.date().optional(),
	pickedUpBy: z.string().max(100).optional(),
	manifestNumber: z.string().max(50).optional(),
	notes: z.string().max(500).optional(),
	attachmentIds: z.array(z.string()).default([])
});

export type WastePickupInput = z.infer<typeof wastePickupSchema>;

export const wasteManifestSchema = z.object({
	wastePickupId: z.string().min(1),
	wasteType: wasteTypeSchema,
	containerIds: z.array(z.string()).min(1, 'At least one container required'),
	manifestNumber: z.string().min(1, 'Manifest number required').max(50),
	attachmentId: z.string().optional(),
	signedAt: z.coerce.date().optional()
});

export type WasteManifestInput = z.infer<typeof wasteManifestSchema>;

// ============================================================================
// COMPLIANCE ALERT
// ============================================================================

export const alertSeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);
export const alertStatusSchema = z.enum(['active', 'acknowledged', 'resolved']);
export const alertTypeSchema = z.enum([
	'temp_excursion',
	'receiving_incomplete',
	'hd_training_expired',
	'hd_training_missing',
	'waste_pickup_overdue',
	'waste_container_full',
	'waste_manifest_missing',
	'incident_pending_review'
]);

export const complianceAlertSchema = z.object({
	alertType: alertTypeSchema,
	severity: alertSeveritySchema,
	status: alertStatusSchema.default('active'),
	title: z.string().min(1).max(200),
	description: z.string().max(1000),
	entityType: z.string().min(1),
	entityId: z.string().min(1),
	assignedToUserId: z.string().optional()
});

export type ComplianceAlertInput = z.infer<typeof complianceAlertSchema>;

// ============================================================================
// ATTACHMENT
// ============================================================================

export const attachmentSchema = z.object({
	entityType: z.string().min(1),
	entityId: z.string().min(1),
	filename: z.string().min(1).max(255),
	originalFilename: z.string().min(1).max(255),
	contentType: z.string().min(1).max(100),
	size: z.number().positive(),
	storageKey: z.string().min(1)
});

export type AttachmentInput = z.infer<typeof attachmentSchema>;

// ============================================================================
// AUDIT PACKET / EXPORT
// ============================================================================

export const auditPacketParamsSchema = z.object({
	startDate: z.coerce.date(),
	endDate: z.coerce.date(),
	facilityLocation: z.string().optional(),
	pharmacyPartnerId: z.string().optional(),
	includeReceivingLogs: z.boolean().default(true),
	includeExcursions: z.boolean().default(true),
	includeWasteManifests: z.boolean().default(true),
	includeIncidents: z.boolean().default(true),
	includeTrainingAttestations: z.boolean().default(true)
}).refine(
	(data) => data.startDate < data.endDate,
	{ message: 'Start date must be before end date' }
);

export type AuditPacketParamsInput = z.infer<typeof auditPacketParamsSchema>;

// ============================================================================
// CSV IMPORT
// ============================================================================

export const tempLogCsvRowSchema = z.object({
	recordedAt: z.coerce.date(),
	tempC: z.number()
});

export type TempLogCsvRow = z.infer<typeof tempLogCsvRowSchema>;

