/**
 * In-Memory Operations Repositories
 * Implements all operations module data storage for development
 */

import { generateId } from '$lib/utils/crypto';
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
	ExcursionDisposition,
	WasteContainerStatus,
	AlertStatus,
	HDTrainingModule,
	IncidentStatus
} from '$lib/models/operations.types';

import type {
	PharmacyPartnerRepository,
	CreatePharmacyPartnerInput,
	PurchaseOrderRepository,
	CreatePurchaseOrderInput,
	CreatePurchaseOrderLineInput,
	PharmacyMessageRepository,
	CreatePharmacyMessageInput,
	ReceivingLogRepository,
	CreateReceivingLogInput,
	CreateReceivingItemInput,
	StorageUnitRepository,
	CreateStorageUnitInput,
	CreateStorageLocationInput,
	TempLogRepository,
	CreateTempLogInput,
	TempExcursionRepository,
	CreateTempExcursionInput,
	HazardousInventoryRepository,
	CreateHazardousInventoryItemInput,
	HDTrainingAttestationRepository,
	CreateHDTrainingAttestationInput,
	HDCleaningLogRepository,
	CreateHDCleaningLogInput,
	IncidentReportRepository,
	CreateIncidentReportInput,
	WasteContainerRepository,
	CreateWasteContainerInput,
	WastePickupRepository,
	CreateWastePickupInput,
	WasteManifestRepository,
	CreateWasteManifestInput,
	ComplianceAlertRepository,
	CreateComplianceAlertInput,
	AttachmentRepository,
	CreateAttachmentInput,
	OperationsRepositories
} from '../operations.interfaces';

// ============================================================================
// DATA STORES
// ============================================================================

const pharmacyPartners: Map<string, PharmacyPartner> = new Map();
const purchaseOrders: Map<string, PurchaseOrder> = new Map();
const purchaseOrderLines: Map<string, PurchaseOrderLine> = new Map();
const pharmacyMessages: Map<string, PharmacyMessage> = new Map();
const receivingLogs: Map<string, ReceivingLog> = new Map();
const receivingItems: Map<string, ReceivingItem> = new Map();
const storageUnits: Map<string, StorageUnit> = new Map();
const storageLocations: Map<string, StorageLocation> = new Map();
const tempLogs: Map<string, TempLog> = new Map();
const tempExcursions: Map<string, TempExcursion> = new Map();
const hazardousInventoryItems: Map<string, HazardousInventoryItem> = new Map();
const hdTrainingAttestations: Map<string, HDTrainingAttestation> = new Map();
const hdCleaningLogs: Map<string, HDCleaningLog> = new Map();
const incidentReports: Map<string, IncidentReport> = new Map();
const wasteContainers: Map<string, WasteContainer> = new Map();
const wastePickups: Map<string, WastePickup> = new Map();
const wasteManifests: Map<string, WasteManifest> = new Map();
const complianceAlerts: Map<string, ComplianceAlert> = new Map();
const attachments: Map<string, Attachment> = new Map();

// ============================================================================
// PHARMACY PARTNER REPOSITORY
// ============================================================================

class InMemoryPharmacyPartnerRepository implements PharmacyPartnerRepository {
	async findById(id: string): Promise<PharmacyPartner | null> {
		return pharmacyPartners.get(id) || null;
	}

	async findAll(activeOnly = false): Promise<PharmacyPartner[]> {
		const all = Array.from(pharmacyPartners.values());
		return activeOnly ? all.filter((p) => p.active) : all;
	}

	async create(data: CreatePharmacyPartnerInput): Promise<PharmacyPartner> {
		const now = new Date();
		const partner: PharmacyPartner = {
			id: generateId(),
			...data,
			active: data.active ?? true,
			createdAt: now,
			updatedAt: now
		};
		pharmacyPartners.set(partner.id, partner);
		return partner;
	}

	async update(id: string, data: Partial<PharmacyPartner>): Promise<PharmacyPartner | null> {
		const existing = pharmacyPartners.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		pharmacyPartners.set(id, updated);
		return updated;
	}

	async delete(id: string): Promise<boolean> {
		return pharmacyPartners.delete(id);
	}
}

// ============================================================================
// PURCHASE ORDER REPOSITORY
// ============================================================================

class InMemoryPurchaseOrderRepository implements PurchaseOrderRepository {
	async findById(id: string): Promise<PurchaseOrder | null> {
		return purchaseOrders.get(id) || null;
	}

	async findByPharmacyPartnerId(pharmacyPartnerId: string): Promise<PurchaseOrder[]> {
		return Array.from(purchaseOrders.values()).filter(
			(po) => po.pharmacyPartnerId === pharmacyPartnerId
		);
	}

	async findByStatus(status: PurchaseOrderStatus): Promise<PurchaseOrder[]> {
		return Array.from(purchaseOrders.values()).filter((po) => po.status === status);
	}

	async findAll(): Promise<PurchaseOrder[]> {
		return Array.from(purchaseOrders.values());
	}

	async create(data: CreatePurchaseOrderInput): Promise<PurchaseOrder> {
		const now = new Date();
		const po: PurchaseOrder = {
			id: generateId(),
			...data,
			status: data.status || 'draft',
			createdAt: now,
			updatedAt: now
		};
		purchaseOrders.set(po.id, po);
		return po;
	}

	async update(id: string, data: Partial<PurchaseOrder>): Promise<PurchaseOrder | null> {
		const existing = purchaseOrders.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		purchaseOrders.set(id, updated);
		return updated;
	}

	async updateStatus(id: string, status: PurchaseOrderStatus): Promise<PurchaseOrder | null> {
		return this.update(id, { status });
	}

	async delete(id: string): Promise<boolean> {
		return purchaseOrders.delete(id);
	}

	async findLinesByPOId(purchaseOrderId: string): Promise<PurchaseOrderLine[]> {
		return Array.from(purchaseOrderLines.values()).filter(
			(line) => line.purchaseOrderId === purchaseOrderId
		);
	}

	async createLine(data: CreatePurchaseOrderLineInput): Promise<PurchaseOrderLine> {
		const line: PurchaseOrderLine = {
			id: generateId(),
			...data,
			coldChainRequired: data.coldChainRequired ?? false,
			hazardous: data.hazardous ?? false,
			createdAt: new Date()
		};
		purchaseOrderLines.set(line.id, line);
		return line;
	}

	async deleteLine(id: string): Promise<boolean> {
		return purchaseOrderLines.delete(id);
	}
}

// ============================================================================
// PHARMACY MESSAGE REPOSITORY
// ============================================================================

class InMemoryPharmacyMessageRepository implements PharmacyMessageRepository {
	async findById(id: string): Promise<PharmacyMessage | null> {
		return pharmacyMessages.get(id) || null;
	}

	async findByPharmacyPartnerId(pharmacyPartnerId: string): Promise<PharmacyMessage[]> {
		return Array.from(pharmacyMessages.values())
			.filter((m) => m.pharmacyPartnerId === pharmacyPartnerId)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	}

	async findByPurchaseOrderId(purchaseOrderId: string): Promise<PharmacyMessage[]> {
		return Array.from(pharmacyMessages.values())
			.filter((m) => m.purchaseOrderId === purchaseOrderId)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	}

	async create(data: CreatePharmacyMessageInput): Promise<PharmacyMessage> {
		const message: PharmacyMessage = {
			id: generateId(),
			...data,
			attachmentIds: data.attachmentIds || [],
			createdAt: new Date()
		};
		pharmacyMessages.set(message.id, message);
		return message;
	}
}

// ============================================================================
// RECEIVING LOG REPOSITORY
// ============================================================================

class InMemoryReceivingLogRepository implements ReceivingLogRepository {
	async findById(id: string): Promise<ReceivingLog | null> {
		return receivingLogs.get(id) || null;
	}

	async findByDateRange(startDate: Date, endDate: Date): Promise<ReceivingLog[]> {
		return Array.from(receivingLogs.values())
			.filter((log) => log.receivedAt >= startDate && log.receivedAt <= endDate)
			.sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
	}

	async findByPharmacyPartnerId(pharmacyPartnerId: string): Promise<ReceivingLog[]> {
		return Array.from(receivingLogs.values()).filter(
			(log) => log.pharmacyPartnerId === pharmacyPartnerId
		);
	}

	async findAll(): Promise<ReceivingLog[]> {
		return Array.from(receivingLogs.values()).sort(
			(a, b) => b.receivedAt.getTime() - a.receivedAt.getTime()
		);
	}

	async create(data: CreateReceivingLogInput): Promise<ReceivingLog> {
		const now = new Date();
		const log: ReceivingLog = {
			id: generateId(),
			...data,
			createdAt: now,
			updatedAt: now
		};
		receivingLogs.set(log.id, log);
		return log;
	}

	async update(id: string, data: Partial<ReceivingLog>): Promise<ReceivingLog | null> {
		const existing = receivingLogs.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		receivingLogs.set(id, updated);
		return updated;
	}

	async findItemsByLogId(receivingLogId: string): Promise<ReceivingItem[]> {
		return Array.from(receivingItems.values()).filter(
			(item) => item.receivingLogId === receivingLogId
		);
	}

	async findItemById(id: string): Promise<ReceivingItem | null> {
		return receivingItems.get(id) || null;
	}

	async createItem(data: CreateReceivingItemInput): Promise<ReceivingItem> {
		const now = new Date();
		const item: ReceivingItem = {
			id: generateId(),
			...data,
			coldChainRequired: data.coldChainRequired ?? false,
			hazardous: data.hazardous ?? false,
			photoAttachmentIds: data.photoAttachmentIds || [],
			createdAt: now,
			updatedAt: now
		};
		receivingItems.set(item.id, item);
		return item;
	}

	async updateItem(id: string, data: Partial<ReceivingItem>): Promise<ReceivingItem | null> {
		const existing = receivingItems.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		receivingItems.set(id, updated);
		return updated;
	}

	async markItemPutAway(id: string, userId: string): Promise<ReceivingItem | null> {
		return this.updateItem(id, { putAwayCompletedAt: new Date(), putAwayByUserId: userId });
	}
}

// ============================================================================
// STORAGE UNIT REPOSITORY
// ============================================================================

class InMemoryStorageUnitRepository implements StorageUnitRepository {
	async findById(id: string): Promise<StorageUnit | null> {
		return storageUnits.get(id) || null;
	}

	async findAll(activeOnly = false): Promise<StorageUnit[]> {
		const all = Array.from(storageUnits.values());
		return activeOnly ? all.filter((u) => u.active) : all;
	}

	async create(data: CreateStorageUnitInput): Promise<StorageUnit> {
		const now = new Date();
		const unit: StorageUnit = {
			id: generateId(),
			...data,
			active: data.active ?? true,
			createdAt: now,
			updatedAt: now
		};
		storageUnits.set(unit.id, unit);
		return unit;
	}

	async update(id: string, data: Partial<StorageUnit>): Promise<StorageUnit | null> {
		const existing = storageUnits.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		storageUnits.set(id, updated);
		return updated;
	}

	async delete(id: string): Promise<boolean> {
		return storageUnits.delete(id);
	}

	async findLocationById(id: string): Promise<StorageLocation | null> {
		return storageLocations.get(id) || null;
	}

	async findLocationsByUnitId(storageUnitId: string): Promise<StorageLocation[]> {
		return Array.from(storageLocations.values()).filter(
			(loc) => loc.storageUnitId === storageUnitId
		);
	}

	async createLocation(data: CreateStorageLocationInput): Promise<StorageLocation> {
		const loc: StorageLocation = {
			id: generateId(),
			...data,
			createdAt: new Date()
		};
		storageLocations.set(loc.id, loc);
		return loc;
	}

	async deleteLocation(id: string): Promise<boolean> {
		return storageLocations.delete(id);
	}
}

// ============================================================================
// TEMP LOG REPOSITORY
// ============================================================================

class InMemoryTempLogRepository implements TempLogRepository {
	async findById(id: string): Promise<TempLog | null> {
		return tempLogs.get(id) || null;
	}

	async findByStorageUnitId(storageUnitId: string, limit?: number): Promise<TempLog[]> {
		const logs = Array.from(tempLogs.values())
			.filter((log) => log.storageUnitId === storageUnitId)
			.sort((a, b) => b.recordedAt.getTime() - a.recordedAt.getTime());
		return limit ? logs.slice(0, limit) : logs;
	}

	async findByDateRange(storageUnitId: string, startDate: Date, endDate: Date): Promise<TempLog[]> {
		return Array.from(tempLogs.values())
			.filter(
				(log) =>
					log.storageUnitId === storageUnitId &&
					log.recordedAt >= startDate &&
					log.recordedAt <= endDate
			)
			.sort((a, b) => a.recordedAt.getTime() - b.recordedAt.getTime());
	}

	async findLatestByStorageUnitId(storageUnitId: string): Promise<TempLog | null> {
		const logs = await this.findByStorageUnitId(storageUnitId, 1);
		return logs[0] || null;
	}

	async create(data: CreateTempLogInput): Promise<TempLog> {
		const log: TempLog = {
			id: generateId(),
			...data,
			source: data.source || 'manual',
			createdAt: new Date()
		};
		tempLogs.set(log.id, log);
		return log;
	}

	async bulkCreate(data: CreateTempLogInput[]): Promise<TempLog[]> {
		return Promise.all(data.map((d) => this.create(d)));
	}
}

// ============================================================================
// TEMP EXCURSION REPOSITORY
// ============================================================================

class InMemoryTempExcursionRepository implements TempExcursionRepository {
	async findById(id: string): Promise<TempExcursion | null> {
		return tempExcursions.get(id) || null;
	}

	async findByStorageUnitId(storageUnitId: string): Promise<TempExcursion[]> {
		return Array.from(tempExcursions.values())
			.filter((e) => e.storageUnitId === storageUnitId)
			.sort((a, b) => b.startAt.getTime() - a.startAt.getTime());
	}

	async findByDisposition(disposition: ExcursionDisposition): Promise<TempExcursion[]> {
		return Array.from(tempExcursions.values()).filter((e) => e.disposition === disposition);
	}

	async findByDateRange(startDate: Date, endDate: Date): Promise<TempExcursion[]> {
		return Array.from(tempExcursions.values())
			.filter((e) => e.startAt >= startDate && e.startAt <= endDate)
			.sort((a, b) => b.startAt.getTime() - a.startAt.getTime());
	}

	async findOpen(): Promise<TempExcursion[]> {
		return Array.from(tempExcursions.values()).filter((e) => e.disposition !== 'resolved');
	}

	async create(data: CreateTempExcursionInput): Promise<TempExcursion> {
		const now = new Date();
		const excursion: TempExcursion = {
			id: generateId(),
			...data,
			disposition: data.disposition || 'pending',
			affectedItemIds: data.affectedItemIds || [],
			attachmentIds: data.attachmentIds || [],
			createdAt: now,
			updatedAt: now
		};
		tempExcursions.set(excursion.id, excursion);
		return excursion;
	}

	async update(id: string, data: Partial<TempExcursion>): Promise<TempExcursion | null> {
		const existing = tempExcursions.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		tempExcursions.set(id, updated);
		return updated;
	}

	async resolve(
		id: string,
		notes: string,
		correctiveActions: string
	): Promise<TempExcursion | null> {
		return this.update(id, {
			disposition: 'resolved',
			investigationNotes: notes,
			correctiveActions,
			endAt: new Date()
		});
	}
}

// ============================================================================
// HAZARDOUS INVENTORY REPOSITORY
// ============================================================================

class InMemoryHazardousInventoryRepository implements HazardousInventoryRepository {
	async findById(id: string): Promise<HazardousInventoryItem | null> {
		return hazardousInventoryItems.get(id) || null;
	}

	async findAll(): Promise<HazardousInventoryItem[]> {
		return Array.from(hazardousInventoryItems.values());
	}

	async findByStorageLocationId(storageLocationId: string): Promise<HazardousInventoryItem[]> {
		return Array.from(hazardousInventoryItems.values()).filter(
			(item) => item.storageLocationId === storageLocationId
		);
	}

	async findExpiringSoon(days: number): Promise<HazardousInventoryItem[]> {
		const cutoff = new Date();
		cutoff.setDate(cutoff.getDate() + days);
		return Array.from(hazardousInventoryItems.values()).filter(
			(item) => item.expirationDate && item.expirationDate <= cutoff
		);
	}

	async create(data: CreateHazardousInventoryItemInput): Promise<HazardousInventoryItem> {
		const now = new Date();
		const item: HazardousInventoryItem = {
			id: generateId(),
			...data,
			cstdRequired: data.cstdRequired ?? false,
			ppeRequiredLevel: data.ppeRequiredLevel || 'standard',
			createdAt: now,
			updatedAt: now
		};
		hazardousInventoryItems.set(item.id, item);
		return item;
	}

	async update(
		id: string,
		data: Partial<HazardousInventoryItem>
	): Promise<HazardousInventoryItem | null> {
		const existing = hazardousInventoryItems.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		hazardousInventoryItems.set(id, updated);
		return updated;
	}

	async adjustQuantity(id: string, adjustment: number): Promise<HazardousInventoryItem | null> {
		const existing = hazardousInventoryItems.get(id);
		if (!existing) return null;
		return this.update(id, { quantityOnHand: existing.quantityOnHand + adjustment });
	}

	async delete(id: string): Promise<boolean> {
		return hazardousInventoryItems.delete(id);
	}
}

// ============================================================================
// HD TRAINING ATTESTATION REPOSITORY
// ============================================================================

class InMemoryHDTrainingAttestationRepository implements HDTrainingAttestationRepository {
	async findById(id: string): Promise<HDTrainingAttestation | null> {
		return hdTrainingAttestations.get(id) || null;
	}

	async findByUserId(userId: string): Promise<HDTrainingAttestation[]> {
		return Array.from(hdTrainingAttestations.values()).filter((a) => a.userId === userId);
	}

	async findByModule(module: HDTrainingModule): Promise<HDTrainingAttestation[]> {
		return Array.from(hdTrainingAttestations.values()).filter((a) => a.module === module);
	}

	async findExpiringSoon(days: number): Promise<HDTrainingAttestation[]> {
		const cutoff = new Date();
		cutoff.setDate(cutoff.getDate() + days);
		return Array.from(hdTrainingAttestations.values()).filter(
			(a) => a.expiresAt && a.expiresAt <= cutoff && a.expiresAt > new Date()
		);
	}

	async findExpired(): Promise<HDTrainingAttestation[]> {
		const now = new Date();
		return Array.from(hdTrainingAttestations.values()).filter(
			(a) => a.expiresAt && a.expiresAt < now
		);
	}

	async hasValidTraining(userId: string, module: HDTrainingModule): Promise<boolean> {
		const attestations = await this.findByUserId(userId);
		const now = new Date();
		return attestations.some((a) => a.module === module && (!a.expiresAt || a.expiresAt > now));
	}

	async create(data: CreateHDTrainingAttestationInput): Promise<HDTrainingAttestation> {
		const attestation: HDTrainingAttestation = {
			id: generateId(),
			...data,
			createdAt: new Date()
		};
		hdTrainingAttestations.set(attestation.id, attestation);
		return attestation;
	}
}

// ============================================================================
// HD CLEANING LOG REPOSITORY
// ============================================================================

class InMemoryHDCleaningLogRepository implements HDCleaningLogRepository {
	async findById(id: string): Promise<HDCleaningLog | null> {
		return hdCleaningLogs.get(id) || null;
	}

	async findByDateRange(startDate: Date, endDate: Date): Promise<HDCleaningLog[]> {
		return Array.from(hdCleaningLogs.values())
			.filter((log) => log.cleanedAt >= startDate && log.cleanedAt <= endDate)
			.sort((a, b) => b.cleanedAt.getTime() - a.cleanedAt.getTime());
	}

	async findByAreaName(areaName: string): Promise<HDCleaningLog[]> {
		return Array.from(hdCleaningLogs.values())
			.filter((log) => log.areaName === areaName)
			.sort((a, b) => b.cleanedAt.getTime() - a.cleanedAt.getTime());
	}

	async create(data: CreateHDCleaningLogInput): Promise<HDCleaningLog> {
		const log: HDCleaningLog = {
			id: generateId(),
			...data,
			attachmentIds: data.attachmentIds || [],
			createdAt: new Date()
		};
		hdCleaningLogs.set(log.id, log);
		return log;
	}
}

// ============================================================================
// INCIDENT REPORT REPOSITORY
// ============================================================================

class InMemoryIncidentReportRepository implements IncidentReportRepository {
	async findById(id: string): Promise<IncidentReport | null> {
		return incidentReports.get(id) || null;
	}

	async findByStatus(status: IncidentStatus): Promise<IncidentReport[]> {
		return Array.from(incidentReports.values()).filter((r) => r.status === status);
	}

	async findByDateRange(startDate: Date, endDate: Date): Promise<IncidentReport[]> {
		return Array.from(incidentReports.values())
			.filter((r) => r.occurredAt >= startDate && r.occurredAt <= endDate)
			.sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());
	}

	async findAll(): Promise<IncidentReport[]> {
		return Array.from(incidentReports.values()).sort(
			(a, b) => b.occurredAt.getTime() - a.occurredAt.getTime()
		);
	}

	async create(data: CreateIncidentReportInput): Promise<IncidentReport> {
		const now = new Date();
		const report: IncidentReport = {
			id: generateId(),
			...data,
			status: data.status || 'open',
			attachmentIds: data.attachmentIds || [],
			createdAt: now,
			updatedAt: now
		};
		incidentReports.set(report.id, report);
		return report;
	}

	async update(id: string, data: Partial<IncidentReport>): Promise<IncidentReport | null> {
		const existing = incidentReports.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		incidentReports.set(id, updated);
		return updated;
	}

	async updateStatus(id: string, status: IncidentStatus): Promise<IncidentReport | null> {
		return this.update(id, { status });
	}
}

// ============================================================================
// WASTE CONTAINER REPOSITORY
// ============================================================================

class InMemoryWasteContainerRepository implements WasteContainerRepository {
	async findById(id: string): Promise<WasteContainer | null> {
		return wasteContainers.get(id) || null;
	}

	async findByStatus(status: WasteContainerStatus): Promise<WasteContainer[]> {
		return Array.from(wasteContainers.values()).filter((c) => c.status === status);
	}

	async findByWasteType(wasteType: WasteContainer['wasteType']): Promise<WasteContainer[]> {
		return Array.from(wasteContainers.values()).filter((c) => c.wasteType === wasteType);
	}

	async findAll(): Promise<WasteContainer[]> {
		return Array.from(wasteContainers.values());
	}

	async findNearingCapacity(threshold: number): Promise<WasteContainer[]> {
		return Array.from(wasteContainers.values()).filter(
			(c) => c.status === 'active' && c.currentFillEstimate && c.currentFillEstimate >= threshold
		);
	}

	async create(data: CreateWasteContainerInput): Promise<WasteContainer> {
		const now = new Date();
		const container: WasteContainer = {
			id: generateId(),
			...data,
			status: data.status || 'active',
			createdAt: now,
			updatedAt: now
		};
		wasteContainers.set(container.id, container);
		return container;
	}

	async update(id: string, data: Partial<WasteContainer>): Promise<WasteContainer | null> {
		const existing = wasteContainers.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		wasteContainers.set(id, updated);
		return updated;
	}

	async updateFillEstimate(id: string, fillEstimate: number): Promise<WasteContainer | null> {
		return this.update(id, { currentFillEstimate: fillEstimate });
	}

	async close(id: string): Promise<WasteContainer | null> {
		return this.update(id, { status: 'closed' });
	}
}

// ============================================================================
// WASTE PICKUP REPOSITORY
// ============================================================================

class InMemoryWastePickupRepository implements WastePickupRepository {
	async findById(id: string): Promise<WastePickup | null> {
		return wastePickups.get(id) || null;
	}

	async findByDateRange(startDate: Date, endDate: Date): Promise<WastePickup[]> {
		return Array.from(wastePickups.values())
			.filter((p) => p.scheduledAt >= startDate && p.scheduledAt <= endDate)
			.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
	}

	async findOverdue(): Promise<WastePickup[]> {
		const now = new Date();
		return Array.from(wastePickups.values()).filter(
			(p) => !p.completedAt && p.scheduledAt < now
		);
	}

	async findAll(): Promise<WastePickup[]> {
		return Array.from(wastePickups.values()).sort(
			(a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime()
		);
	}

	async create(data: CreateWastePickupInput): Promise<WastePickup> {
		const now = new Date();
		const pickup: WastePickup = {
			id: generateId(),
			...data,
			attachmentIds: data.attachmentIds || [],
			createdAt: now,
			updatedAt: now
		};
		wastePickups.set(pickup.id, pickup);
		return pickup;
	}

	async update(id: string, data: Partial<WastePickup>): Promise<WastePickup | null> {
		const existing = wastePickups.get(id);
		if (!existing) return null;
		const updated = { ...existing, ...data, updatedAt: new Date() };
		wastePickups.set(id, updated);
		return updated;
	}

	async complete(id: string, pickedUpBy: string): Promise<WastePickup | null> {
		return this.update(id, { completedAt: new Date(), pickedUpBy });
	}
}

// ============================================================================
// WASTE MANIFEST REPOSITORY
// ============================================================================

class InMemoryWasteManifestRepository implements WasteManifestRepository {
	async findById(id: string): Promise<WasteManifest | null> {
		return wasteManifests.get(id) || null;
	}

	async findByPickupId(wastePickupId: string): Promise<WasteManifest[]> {
		return Array.from(wasteManifests.values()).filter(
			(m) => m.wastePickupId === wastePickupId
		);
	}

	async findByDateRange(startDate: Date, endDate: Date): Promise<WasteManifest[]> {
		return Array.from(wasteManifests.values())
			.filter((m) => m.createdAt >= startDate && m.createdAt <= endDate)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	}

	async findMissingForCompletedPickups(): Promise<string[]> {
		const completedPickups = Array.from(wastePickups.values()).filter((p) => p.completedAt);
		const pickupsWithManifests = new Set(
			Array.from(wasteManifests.values()).map((m) => m.wastePickupId)
		);
		return completedPickups.filter((p) => !pickupsWithManifests.has(p.id)).map((p) => p.id);
	}

	async create(data: CreateWasteManifestInput): Promise<WasteManifest> {
		const manifest: WasteManifest = {
			id: generateId(),
			...data,
			createdAt: new Date()
		};
		wasteManifests.set(manifest.id, manifest);
		return manifest;
	}

	async sign(id: string): Promise<WasteManifest | null> {
		const existing = wasteManifests.get(id);
		if (!existing) return null;
		const updated = { ...existing, signedAt: new Date() };
		wasteManifests.set(id, updated);
		return updated;
	}
}

// ============================================================================
// COMPLIANCE ALERT REPOSITORY
// ============================================================================

class InMemoryComplianceAlertRepository implements ComplianceAlertRepository {
	async findById(id: string): Promise<ComplianceAlert | null> {
		return complianceAlerts.get(id) || null;
	}

	async findByStatus(status: AlertStatus): Promise<ComplianceAlert[]> {
		return Array.from(complianceAlerts.values())
			.filter((a) => a.status === status)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	}

	async findBySeverity(severity: ComplianceAlert['severity']): Promise<ComplianceAlert[]> {
		return Array.from(complianceAlerts.values())
			.filter((a) => a.severity === severity)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	}

	async findByEntityType(entityType: string): Promise<ComplianceAlert[]> {
		return Array.from(complianceAlerts.values()).filter((a) => a.entityType === entityType);
	}

	async findActiveByEntity(entityType: string, entityId: string): Promise<ComplianceAlert[]> {
		return Array.from(complianceAlerts.values()).filter(
			(a) => a.entityType === entityType && a.entityId === entityId && a.status === 'active'
		);
	}

	async findAll(limit?: number): Promise<ComplianceAlert[]> {
		const all = Array.from(complianceAlerts.values()).sort(
			(a, b) => b.createdAt.getTime() - a.createdAt.getTime()
		);
		return limit ? all.slice(0, limit) : all;
	}

	async countActive(): Promise<number> {
		return Array.from(complianceAlerts.values()).filter((a) => a.status === 'active').length;
	}

	async create(data: CreateComplianceAlertInput): Promise<ComplianceAlert> {
		const now = new Date();
		const alert: ComplianceAlert = {
			id: generateId(),
			...data,
			status: data.status || 'active',
			createdAt: now,
			updatedAt: now
		};
		complianceAlerts.set(alert.id, alert);
		return alert;
	}

	async acknowledge(id: string, userId: string): Promise<ComplianceAlert | null> {
		const existing = complianceAlerts.get(id);
		if (!existing) return null;
		const updated = {
			...existing,
			status: 'acknowledged' as AlertStatus,
			acknowledgedAt: new Date(),
			acknowledgedByUserId: userId,
			updatedAt: new Date()
		};
		complianceAlerts.set(id, updated);
		return updated;
	}

	async resolve(id: string, userId: string, notes?: string): Promise<ComplianceAlert | null> {
		const existing = complianceAlerts.get(id);
		if (!existing) return null;
		const updated = {
			...existing,
			status: 'resolved' as AlertStatus,
			resolvedAt: new Date(),
			resolvedByUserId: userId,
			resolutionNotes: notes,
			updatedAt: new Date()
		};
		complianceAlerts.set(id, updated);
		return updated;
	}
}

// ============================================================================
// ATTACHMENT REPOSITORY
// ============================================================================

class InMemoryAttachmentRepository implements AttachmentRepository {
	async findById(id: string): Promise<Attachment | null> {
		return attachments.get(id) || null;
	}

	async findByEntity(entityType: string, entityId: string): Promise<Attachment[]> {
		return Array.from(attachments.values()).filter(
			(a) => a.entityType === entityType && a.entityId === entityId
		);
	}

	async create(data: CreateAttachmentInput): Promise<Attachment> {
		const attachment: Attachment = {
			id: generateId(),
			...data,
			uploadedAt: new Date()
		};
		attachments.set(attachment.id, attachment);
		return attachment;
	}

	async delete(id: string): Promise<boolean> {
		return attachments.delete(id);
	}
}

// ============================================================================
// SINGLETON INSTANCES
// ============================================================================

export const inMemoryOperationsRepositories: OperationsRepositories = {
	pharmacyPartner: new InMemoryPharmacyPartnerRepository(),
	purchaseOrder: new InMemoryPurchaseOrderRepository(),
	pharmacyMessage: new InMemoryPharmacyMessageRepository(),
	receivingLog: new InMemoryReceivingLogRepository(),
	storageUnit: new InMemoryStorageUnitRepository(),
	tempLog: new InMemoryTempLogRepository(),
	tempExcursion: new InMemoryTempExcursionRepository(),
	hazardousInventory: new InMemoryHazardousInventoryRepository(),
	hdTrainingAttestation: new InMemoryHDTrainingAttestationRepository(),
	hdCleaningLog: new InMemoryHDCleaningLogRepository(),
	incidentReport: new InMemoryIncidentReportRepository(),
	wasteContainer: new InMemoryWasteContainerRepository(),
	wastePickup: new InMemoryWastePickupRepository(),
	wasteManifest: new InMemoryWasteManifestRepository(),
	complianceAlert: new InMemoryComplianceAlertRepository(),
	attachment: new InMemoryAttachmentRepository()
};

// Helper to get operations repositories
export function getOperationsRepositories(): OperationsRepositories {
	return inMemoryOperationsRepositories;
}

// Reset function for testing
export function resetOperationsData(): void {
	pharmacyPartners.clear();
	purchaseOrders.clear();
	purchaseOrderLines.clear();
	pharmacyMessages.clear();
	receivingLogs.clear();
	receivingItems.clear();
	storageUnits.clear();
	storageLocations.clear();
	tempLogs.clear();
	tempExcursions.clear();
	hazardousInventoryItems.clear();
	hdTrainingAttestations.clear();
	hdCleaningLogs.clear();
	incidentReports.clear();
	wasteContainers.clear();
	wastePickups.clear();
	wasteManifests.clear();
	complianceAlerts.clear();
	attachments.clear();
}

