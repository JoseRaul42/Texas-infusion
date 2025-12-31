/**
 * Receiving Service
 * Manages chain-of-custody receiving and put-away workflows
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import { logAuditEvent, type AuditContext } from '$lib/services/audit.service';
import type { 
	ReceivingLog, 
	ReceivingItem
} from '$lib/models/operations.types';
import type {
	CreateReceivingLogInput,
	CreateReceivingItemInput
} from '$lib/repositories/operations.interfaces';

const repos = getOperationsRepositories();

// ============================================================================
// RECEIVING LOGS
// ============================================================================

export async function getReceivingLogs(limit?: number): Promise<ReceivingLog[]> {
	const logs = await repos.receivingLog.findAll();
	return limit ? logs.slice(0, limit) : logs;
}

export async function getReceivingLogById(id: string): Promise<ReceivingLog | null> {
	return repos.receivingLog.findById(id);
}

export async function getReceivingLogsByDateRange(
	startDate: Date,
	endDate: Date
): Promise<ReceivingLog[]> {
	return repos.receivingLog.findByDateRange(startDate, endDate);
}

export async function getReceivingLogsByPartner(pharmacyPartnerId: string): Promise<ReceivingLog[]> {
	return repos.receivingLog.findByPharmacyPartnerId(pharmacyPartnerId);
}

export async function createReceivingLog(
	data: CreateReceivingLogInput,
	context?: AuditContext
): Promise<ReceivingLog> {
	const log = await repos.receivingLog.create(data);
	
	// If this is linked to a PO, update PO status
	if (data.purchaseOrderId) {
		await repos.purchaseOrder.updateStatus(data.purchaseOrderId, 'partial');
	}
	
	await logAuditEvent('create', 'ReceivingLog', log.id, {
		pharmacyPartnerId: data.pharmacyPartnerId,
		conditionOnArrival: data.conditionOnArrival
	}, context);
	
	return log;
}

export async function updateReceivingLog(
	id: string,
	data: Partial<ReceivingLog>,
	context?: AuditContext
): Promise<ReceivingLog | null> {
	const log = await repos.receivingLog.update(id, data);
	if (log) {
		await logAuditEvent('update', 'ReceivingLog', id, data, context);
	}
	return log;
}

// ============================================================================
// RECEIVING ITEMS
// ============================================================================

export async function getReceivingItems(receivingLogId: string): Promise<ReceivingItem[]> {
	return repos.receivingLog.findItemsByLogId(receivingLogId);
}

export async function getReceivingItemById(id: string): Promise<ReceivingItem | null> {
	return repos.receivingLog.findItemById(id);
}

export async function createReceivingItem(
	data: CreateReceivingItemInput,
	context?: AuditContext
): Promise<ReceivingItem> {
	// Validate hazardous item requirements
	if (data.hazardous) {
		if (!data.hazardousPPEUsed) {
			throw new Error('PPE confirmation required for hazardous items');
		}
		if (!data.hazardousPutAwayChecklistCompleted) {
			throw new Error('Put-away checklist confirmation required for hazardous items');
		}
	}
	
	const item = await repos.receivingLog.createItem(data);
	
	await logAuditEvent('create', 'ReceivingItem', item.id, {
		itemName: data.itemName,
		hazardous: data.hazardous,
		coldChainRequired: data.coldChainRequired
	}, context);
	
	return item;
}

export async function updateReceivingItem(
	id: string,
	data: Partial<ReceivingItem>,
	context?: AuditContext
): Promise<ReceivingItem | null> {
	const item = await repos.receivingLog.updateItem(id, data);
	if (item) {
		await logAuditEvent('update', 'ReceivingItem', id, data, context);
	}
	return item;
}

export async function markItemPutAway(
	id: string,
	userId: string,
	storageLocationId?: string,
	context?: AuditContext
): Promise<ReceivingItem | null> {
	// Update storage location if provided
	if (storageLocationId) {
		await repos.receivingLog.updateItem(id, { storageLocationId });
	}
	
	const item = await repos.receivingLog.markItemPutAway(id, userId);
	
	if (item) {
		await logAuditEvent('update', 'ReceivingItem', id, {
			action: 'put_away',
			storageLocationId
		}, context);
		
		// If hazardous, create hazardous inventory record
		if (item.hazardous) {
			await repos.hazardousInventory.create({
				receivingItemId: item.id,
				itemName: item.itemName,
				ndc: item.ndc,
				lot: item.lot,
				expirationDate: item.expirationDate,
				quantityOnHand: item.quantityReceived,
				unit: item.unit,
				storageLocationId: item.storageLocationId
			});
		}
	}
	
	return item;
}

// ============================================================================
// RECEIVING WORKFLOW HELPERS
// ============================================================================

export interface ReceivingWizardStep {
	step: number;
	title: string;
	description: string;
	completed: boolean;
	required: boolean;
}

export function getReceivingWizardSteps(
	log: ReceivingLog | null,
	items: ReceivingItem[]
): ReceivingWizardStep[] {
	const hasColdChain = items.some(i => i.coldChainRequired);
	const hasHazardous = items.some(i => i.hazardous);
	
	return [
		{
			step: 1,
			title: 'Shipment Details',
			description: 'Record carrier, tracking, and condition on arrival',
			completed: !!log,
			required: true
		},
		{
			step: 2,
			title: 'Tamper & Seal Check',
			description: 'Verify tamper seals are intact',
			completed: log?.tamperSealIntact !== undefined,
			required: true
		},
		{
			step: 3,
			title: 'Cold Chain Verification',
			description: 'Verify temperature indicator or attach temp log',
			completed: !hasColdChain || !!log?.shipperTempIndicator || !!log?.tempLogAttachmentId,
			required: hasColdChain
		},
		{
			step: 4,
			title: 'Item Verification',
			description: 'Verify each item against packing slip',
			completed: items.length > 0,
			required: true
		},
		{
			step: 5,
			title: 'Hazardous Drug Handling',
			description: 'Confirm PPE usage and HD put-away checklist',
			completed: !hasHazardous || items.filter(i => i.hazardous).every(
				i => i.hazardousPPEUsed && i.hazardousPutAwayChecklistCompleted
			),
			required: hasHazardous
		},
		{
			step: 6,
			title: 'Put-Away',
			description: 'Assign storage locations and complete put-away',
			completed: items.every(i => i.putAwayCompletedAt),
			required: true
		}
	];
}

export function isReceivingComplete(log: ReceivingLog, items: ReceivingItem[]): boolean {
	const steps = getReceivingWizardSteps(log, items);
	return steps.filter(s => s.required).every(s => s.completed);
}

// ============================================================================
// FULL RECEIVING WORKFLOW
// ============================================================================

export interface CreateReceivingWithItemsInput extends CreateReceivingLogInput {
	items: Omit<CreateReceivingItemInput, 'receivingLogId'>[];
}

export async function createReceivingWithItems(
	data: CreateReceivingWithItemsInput,
	context?: AuditContext
): Promise<{ log: ReceivingLog; items: ReceivingItem[] }> {
	const { items, ...logData } = data;
	
	// Validate cold chain if needed
	const hasColdChain = items.some(i => i.coldChainRequired);
	if (hasColdChain && !logData.shipperTempIndicator && !logData.tempLogAttachmentId) {
		throw new Error('Cold chain verification required - provide temp indicator or attachment');
	}
	
	const log = await createReceivingLog(logData, context);
	
	const createdItems: ReceivingItem[] = [];
	for (const itemData of items) {
		const item = await createReceivingItem(
			{ ...itemData, receivingLogId: log.id },
			context
		);
		createdItems.push(item);
	}
	
	return { log, items: createdItems };
}

