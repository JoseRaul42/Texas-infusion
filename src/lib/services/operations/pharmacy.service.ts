/**
 * Pharmacy Interface Service
 * Manages pharmacy partners, purchase orders, and communications
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import { logAuditEvent, type AuditContext } from '$lib/services/audit.service';
import type { 
	PharmacyPartner, 
	PurchaseOrder, 
	PurchaseOrderLine,
	PharmacyMessage,
	PurchaseOrderStatus
} from '$lib/models/operations.types';
import type {
	CreatePharmacyPartnerInput,
	CreatePurchaseOrderInput,
	CreatePurchaseOrderLineInput,
	CreatePharmacyMessageInput
} from '$lib/repositories/operations.interfaces';

const repos = getOperationsRepositories();

// ============================================================================
// PHARMACY PARTNERS
// ============================================================================

export async function getPharmacyPartners(activeOnly = false): Promise<PharmacyPartner[]> {
	return repos.pharmacyPartner.findAll(activeOnly);
}

export async function getPharmacyPartnerById(id: string): Promise<PharmacyPartner | null> {
	return repos.pharmacyPartner.findById(id);
}

export async function createPharmacyPartner(
	data: CreatePharmacyPartnerInput,
	context?: AuditContext
): Promise<PharmacyPartner> {
	const partner = await repos.pharmacyPartner.create(data);
	await logAuditEvent('create', 'PharmacyPartner', partner.id, { name: data.name }, context);
	return partner;
}

export async function updatePharmacyPartner(
	id: string,
	data: Partial<PharmacyPartner>,
	context?: AuditContext
): Promise<PharmacyPartner | null> {
	const partner = await repos.pharmacyPartner.update(id, data);
	if (partner) {
		await logAuditEvent('update', 'PharmacyPartner', id, data, context);
	}
	return partner;
}

export async function deactivatePharmacyPartner(
	id: string,
	context?: AuditContext
): Promise<PharmacyPartner | null> {
	return updatePharmacyPartner(id, { active: false }, context);
}

// ============================================================================
// PURCHASE ORDERS
// ============================================================================

export async function getPurchaseOrders(status?: PurchaseOrderStatus): Promise<PurchaseOrder[]> {
	if (status) {
		return repos.purchaseOrder.findByStatus(status);
	}
	return repos.purchaseOrder.findAll();
}

export async function getPurchaseOrderById(id: string): Promise<PurchaseOrder | null> {
	return repos.purchaseOrder.findById(id);
}

export async function getPurchaseOrdersByPartner(pharmacyPartnerId: string): Promise<PurchaseOrder[]> {
	return repos.purchaseOrder.findByPharmacyPartnerId(pharmacyPartnerId);
}

export async function createPurchaseOrder(
	data: CreatePurchaseOrderInput,
	context?: AuditContext
): Promise<PurchaseOrder> {
	const po = await repos.purchaseOrder.create(data);
	await logAuditEvent('create', 'PurchaseOrder', po.id, { poNumber: data.poNumber }, context);
	return po;
}

export async function updatePurchaseOrderStatus(
	id: string,
	status: PurchaseOrderStatus,
	context?: AuditContext
): Promise<PurchaseOrder | null> {
	const po = await repos.purchaseOrder.updateStatus(id, status);
	if (po) {
		await logAuditEvent('update', 'PurchaseOrder', id, { status }, context);
	}
	return po;
}

export async function getPurchaseOrderLines(purchaseOrderId: string): Promise<PurchaseOrderLine[]> {
	return repos.purchaseOrder.findLinesByPOId(purchaseOrderId);
}

export async function addPurchaseOrderLine(
	data: CreatePurchaseOrderLineInput,
	context?: AuditContext
): Promise<PurchaseOrderLine> {
	const line = await repos.purchaseOrder.createLine(data);
	await logAuditEvent('create', 'PurchaseOrderLine', line.id, { itemName: data.itemName }, context);
	return line;
}

export async function deletePurchaseOrderLine(
	id: string,
	context?: AuditContext
): Promise<boolean> {
	const deleted = await repos.purchaseOrder.deleteLine(id);
	if (deleted) {
		await logAuditEvent('delete', 'PurchaseOrderLine', id, {}, context);
	}
	return deleted;
}

// ============================================================================
// PHARMACY MESSAGES
// ============================================================================

export async function getPharmacyMessages(pharmacyPartnerId: string): Promise<PharmacyMessage[]> {
	return repos.pharmacyMessage.findByPharmacyPartnerId(pharmacyPartnerId);
}

export async function getMessagesByPurchaseOrder(purchaseOrderId: string): Promise<PharmacyMessage[]> {
	return repos.pharmacyMessage.findByPurchaseOrderId(purchaseOrderId);
}

export async function sendPharmacyMessage(
	data: CreatePharmacyMessageInput,
	context?: AuditContext
): Promise<PharmacyMessage> {
	const message = await repos.pharmacyMessage.create(data);
	await logAuditEvent('create', 'PharmacyMessage', message.id, { 
		direction: data.direction,
		subject: data.subject 
	}, context);
	return message;
}

// ============================================================================
// PURCHASE ORDER WITH LINES (FULL CREATE)
// ============================================================================

export interface CreatePurchaseOrderWithLinesInput extends CreatePurchaseOrderInput {
	lines: Omit<CreatePurchaseOrderLineInput, 'purchaseOrderId'>[];
}

export async function createPurchaseOrderWithLines(
	data: CreatePurchaseOrderWithLinesInput,
	context?: AuditContext
): Promise<{ purchaseOrder: PurchaseOrder; lines: PurchaseOrderLine[] }> {
	const { lines, ...poData } = data;
	
	const purchaseOrder = await createPurchaseOrder(poData, context);
	
	const createdLines: PurchaseOrderLine[] = [];
	for (const lineData of lines) {
		const line = await addPurchaseOrderLine(
			{ ...lineData, purchaseOrderId: purchaseOrder.id },
			context
		);
		createdLines.push(line);
	}
	
	return { purchaseOrder, lines: createdLines };
}

