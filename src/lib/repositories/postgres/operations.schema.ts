/**
 * Drizzle ORM Schema for Operations Module
 */

import { pgTable, text, timestamp, boolean, integer, pgEnum, real, jsonb } from 'drizzle-orm/pg-core';

// ============================================================================
// ENUMS
// ============================================================================

export const purchaseOrderStatusEnum = pgEnum('purchase_order_status', [
	'draft', 'sent', 'partial', 'received', 'closed', 'cancelled'
]);

export const messageDirectionEnum = pgEnum('message_direction', ['inbound', 'outbound']);

export const arrivalConditionEnum = pgEnum('arrival_condition', ['ok', 'damaged', 'temp_suspect']);

export const tempIndicatorEnum = pgEnum('temp_indicator', ['pass', 'fail']);

export const storageUnitTypeEnum = pgEnum('storage_unit_type', ['fridge', 'freezer', 'ambient']);

export const tempLogSourceEnum = pgEnum('temp_log_source', ['manual', 'auto']);

export const excursionDetectedByEnum = pgEnum('excursion_detected_by', ['system', 'manual']);

export const excursionDispositionEnum = pgEnum('excursion_disposition', [
	'pending', 'investigating', 'resolved'
]);

export const ppeRequiredLevelEnum = pgEnum('ppe_required_level', ['standard', 'enhanced']);

export const hdTrainingModuleEnum = pgEnum('hd_training_module', [
	'hd_overview', 'ppe', 'cstd', 'spill_response', 'waste_segregation'
]);

export const incidentTypeEnum = pgEnum('incident_type', [
	'hd_spill', 'exposure', 'needle_stick', 'med_error_near_miss', 'other'
]);

export const incidentStatusEnum = pgEnum('incident_status', ['open', 'in_review', 'closed']);

export const wasteTypeEnum = pgEnum('waste_type', [
	'trace_chemo', 'rcra_hazardous', 'sharps', 'rmw'
]);

export const wasteContainerStatusEnum = pgEnum('waste_container_status', [
	'active', 'closed', 'picked_up'
]);

export const alertTypeEnum = pgEnum('alert_type', [
	'temp_excursion', 'receiving_incomplete', 'hd_training_expired', 'hd_training_missing',
	'waste_pickup_overdue', 'waste_container_full', 'waste_manifest_missing', 'incident_pending_review'
]);

export const alertSeverityEnum = pgEnum('alert_severity', ['low', 'medium', 'high', 'critical']);

export const alertStatusEnum = pgEnum('alert_status', ['active', 'acknowledged', 'resolved']);

// ============================================================================
// PHARMACY INTERFACE
// ============================================================================

export const pharmacyPartners = pgTable('pharmacy_partners', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	address: text('address').notNull(),
	contactName: text('contact_name').notNull(),
	phone: text('phone').notNull(),
	email: text('email').notNull(),
	licenseNumber: text('license_number'),
	notes: text('notes'),
	active: boolean('active').default(true).notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const purchaseOrders = pgTable('purchase_orders', {
	id: text('id').primaryKey(),
	pharmacyPartnerId: text('pharmacy_partner_id').notNull().references(() => pharmacyPartners.id),
	poNumber: text('po_number').notNull(),
	status: purchaseOrderStatusEnum('status').default('draft').notNull(),
	expectedDeliveryDate: timestamp('expected_delivery_date'),
	notes: text('notes'),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const purchaseOrderLines = pgTable('purchase_order_lines', {
	id: text('id').primaryKey(),
	purchaseOrderId: text('purchase_order_id').notNull().references(() => purchaseOrders.id),
	itemName: text('item_name').notNull(),
	ndc: text('ndc'),
	lot: text('lot'),
	quantityOrdered: integer('quantity_ordered').notNull(),
	unit: text('unit').notNull(),
	coldChainRequired: boolean('cold_chain_required').default(false).notNull(),
	hazardous: boolean('hazardous').default(false).notNull(),
	specialHandlingNotes: text('special_handling_notes'),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const pharmacyMessages = pgTable('pharmacy_messages', {
	id: text('id').primaryKey(),
	pharmacyPartnerId: text('pharmacy_partner_id').notNull().references(() => pharmacyPartners.id),
	purchaseOrderId: text('purchase_order_id').references(() => purchaseOrders.id),
	direction: messageDirectionEnum('direction').notNull(),
	subject: text('subject').notNull(),
	body: text('body').notNull(),
	attachmentIds: jsonb('attachment_ids').$type<string[]>().default([]),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

// ============================================================================
// RECEIVING LOGS
// ============================================================================

export const receivingLogs = pgTable('receiving_logs', {
	id: text('id').primaryKey(),
	receivedAt: timestamp('received_at').notNull(),
	pharmacyPartnerId: text('pharmacy_partner_id').notNull().references(() => pharmacyPartners.id),
	purchaseOrderId: text('purchase_order_id').references(() => purchaseOrders.id),
	receiverUserId: text('receiver_user_id').notNull(),
	carrier: text('carrier'),
	trackingNumber: text('tracking_number'),
	conditionOnArrival: arrivalConditionEnum('condition_on_arrival').notNull(),
	tamperSealIntact: boolean('tamper_seal_intact').notNull(),
	shipperTempIndicator: tempIndicatorEnum('shipper_temp_indicator'),
	tempLogAttachmentId: text('temp_log_attachment_id'),
	invoiceNumber: text('invoice_number'),
	notes: text('notes'),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const receivingItems = pgTable('receiving_items', {
	id: text('id').primaryKey(),
	receivingLogId: text('receiving_log_id').notNull().references(() => receivingLogs.id),
	itemName: text('item_name').notNull(),
	ndc: text('ndc'),
	lot: text('lot'),
	expirationDate: timestamp('expiration_date'),
	quantityReceived: integer('quantity_received').notNull(),
	unit: text('unit').notNull(),
	coldChainRequired: boolean('cold_chain_required').default(false).notNull(),
	hazardous: boolean('hazardous').default(false).notNull(),
	hazardousPPEUsed: boolean('hazardous_ppe_used'),
	hazardousPutAwayChecklistCompleted: boolean('hazardous_put_away_checklist_completed'),
	storageLocationId: text('storage_location_id'),
	putAwayCompletedAt: timestamp('put_away_completed_at'),
	putAwayByUserId: text('put_away_by_user_id'),
	photoAttachmentIds: jsonb('photo_attachment_ids').$type<string[]>().default([]),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// ============================================================================
// STORAGE & TEMPERATURE
// ============================================================================

export const storageUnits = pgTable('storage_units', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	type: storageUnitTypeEnum('type').notNull(),
	location: text('location').notNull(),
	manufacturer: text('manufacturer'),
	model: text('model'),
	serialNumber: text('serial_number'),
	tempMinC: real('temp_min_c').notNull(),
	tempMaxC: real('temp_max_c').notNull(),
	alarmMinC: real('alarm_min_c'),
	alarmMaxC: real('alarm_max_c'),
	active: boolean('active').default(true).notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const storageLocations = pgTable('storage_locations', {
	id: text('id').primaryKey(),
	storageUnitId: text('storage_unit_id').notNull().references(() => storageUnits.id),
	shelfLabel: text('shelf_label'),
	binLabel: text('bin_label'),
	notes: text('notes'),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tempLogs = pgTable('temp_logs', {
	id: text('id').primaryKey(),
	storageUnitId: text('storage_unit_id').notNull().references(() => storageUnits.id),
	recordedAt: timestamp('recorded_at').notNull(),
	recordedByUserId: text('recorded_by_user_id').notNull(),
	tempC: real('temp_c').notNull(),
	source: tempLogSourceEnum('source').default('manual').notNull(),
	notes: text('notes'),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tempExcursions = pgTable('temp_excursions', {
	id: text('id').primaryKey(),
	storageUnitId: text('storage_unit_id').notNull().references(() => storageUnits.id),
	startAt: timestamp('start_at').notNull(),
	endAt: timestamp('end_at'),
	minTempC: real('min_temp_c'),
	maxTempC: real('max_temp_c'),
	detectedBy: excursionDetectedByEnum('detected_by').notNull(),
	disposition: excursionDispositionEnum('disposition').default('pending').notNull(),
	investigationNotes: text('investigation_notes'),
	correctiveActions: text('corrective_actions'),
	affectedItemIds: jsonb('affected_item_ids').$type<string[]>().default([]),
	attachmentIds: jsonb('attachment_ids').$type<string[]>().default([]),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// ============================================================================
// HAZARDOUS DRUG HANDLING
// ============================================================================

export const hazardousInventoryItems = pgTable('hazardous_inventory_items', {
	id: text('id').primaryKey(),
	receivingItemId: text('receiving_item_id'),
	itemName: text('item_name').notNull(),
	ndc: text('ndc'),
	lot: text('lot'),
	expirationDate: timestamp('expiration_date'),
	quantityOnHand: integer('quantity_on_hand').notNull(),
	unit: text('unit').notNull(),
	storageLocationId: text('storage_location_id'),
	cstdRequired: boolean('cstd_required').default(false).notNull(),
	ppeRequiredLevel: ppeRequiredLevelEnum('ppe_required_level').default('standard').notNull(),
	notes: text('notes'),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const hdTrainingAttestations = pgTable('hd_training_attestations', {
	id: text('id').primaryKey(),
	userId: text('user_id').notNull(),
	completedAt: timestamp('completed_at').notNull(),
	expiresAt: timestamp('expires_at'),
	module: hdTrainingModuleEnum('module').notNull(),
	attachmentId: text('attachment_id'),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const hdCleaningLogs = pgTable('hd_cleaning_logs', {
	id: text('id').primaryKey(),
	areaName: text('area_name').notNull(),
	cleanedAt: timestamp('cleaned_at').notNull(),
	cleanedByUserId: text('cleaned_by_user_id').notNull(),
	agentUsed: text('agent_used').notNull(),
	checklistCompleted: boolean('checklist_completed').notNull(),
	notes: text('notes'),
	attachmentIds: jsonb('attachment_ids').$type<string[]>().default([]),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

// ============================================================================
// INCIDENT REPORTING
// ============================================================================

export const incidentReports = pgTable('incident_reports', {
	id: text('id').primaryKey(),
	incidentType: incidentTypeEnum('incident_type').notNull(),
	occurredAt: timestamp('occurred_at').notNull(),
	location: text('location').notNull(),
	reportedByUserId: text('reported_by_user_id').notNull(),
	description: text('description').notNull(),
	immediateActionsTaken: text('immediate_actions_taken'),
	medicalEvaluationNeeded: boolean('medical_evaluation_needed').notNull(),
	supervisorNotified: boolean('supervisor_notified').notNull(),
	status: incidentStatusEnum('status').default('open').notNull(),
	rootCauseSummary: text('root_cause_summary'),
	correctiveActions: text('corrective_actions'),
	attachmentIds: jsonb('attachment_ids').$type<string[]>().default([]),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// ============================================================================
// WASTE TRACKING
// ============================================================================

export const wasteContainers = pgTable('waste_containers', {
	id: text('id').primaryKey(),
	wasteType: wasteTypeEnum('waste_type').notNull(),
	location: text('location').notNull(),
	placedInServiceAt: timestamp('placed_in_service_at').notNull(),
	capacityEstimate: integer('capacity_estimate'),
	currentFillEstimate: integer('current_fill_estimate'),
	status: wasteContainerStatusEnum('status').default('active').notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const wastePickups = pgTable('waste_pickups', {
	id: text('id').primaryKey(),
	vendorName: text('vendor_name').notNull(),
	scheduledAt: timestamp('scheduled_at').notNull(),
	completedAt: timestamp('completed_at'),
	pickedUpBy: text('picked_up_by'),
	manifestNumber: text('manifest_number'),
	notes: text('notes'),
	attachmentIds: jsonb('attachment_ids').$type<string[]>().default([]),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const wasteManifests = pgTable('waste_manifests', {
	id: text('id').primaryKey(),
	wastePickupId: text('waste_pickup_id').notNull().references(() => wastePickups.id),
	wasteType: wasteTypeEnum('waste_type').notNull(),
	containerIds: jsonb('container_ids').$type<string[]>().notNull(),
	manifestNumber: text('manifest_number').notNull(),
	attachmentId: text('attachment_id'),
	signedAt: timestamp('signed_at'),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

// ============================================================================
// COMPLIANCE ALERTS
// ============================================================================

export const complianceAlerts = pgTable('compliance_alerts', {
	id: text('id').primaryKey(),
	alertType: alertTypeEnum('alert_type').notNull(),
	severity: alertSeverityEnum('severity').notNull(),
	status: alertStatusEnum('status').default('active').notNull(),
	title: text('title').notNull(),
	description: text('description').notNull(),
	entityType: text('entity_type').notNull(),
	entityId: text('entity_id').notNull(),
	assignedToUserId: text('assigned_to_user_id'),
	acknowledgedAt: timestamp('acknowledged_at'),
	acknowledgedByUserId: text('acknowledged_by_user_id'),
	resolvedAt: timestamp('resolved_at'),
	resolvedByUserId: text('resolved_by_user_id'),
	resolutionNotes: text('resolution_notes'),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// ============================================================================
// ATTACHMENTS
// ============================================================================

export const opsAttachments = pgTable('ops_attachments', {
	id: text('id').primaryKey(),
	entityType: text('entity_type').notNull(),
	entityId: text('entity_id').notNull(),
	filename: text('filename').notNull(),
	originalFilename: text('original_filename').notNull(),
	contentType: text('content_type').notNull(),
	size: integer('size').notNull(),
	storageKey: text('storage_key').notNull(),
	uploadedByUserId: text('uploaded_by_user_id').notNull(),
	uploadedAt: timestamp('uploaded_at').defaultNow().notNull()
});

