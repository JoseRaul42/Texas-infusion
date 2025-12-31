/**
 * Hazardous Drug Handling Service
 * Manages HD inventory, training attestations, and cleaning logs
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import { logAuditEvent, type AuditContext } from '$lib/services/audit.service';
import type { 
	HazardousInventoryItem, 
	HDTrainingAttestation,
	HDCleaningLog,
	HDTrainingModule
} from '$lib/models/operations.types';
import type {
	CreateHazardousInventoryItemInput,
	CreateHDTrainingAttestationInput,
	CreateHDCleaningLogInput
} from '$lib/repositories/operations.interfaces';

const repos = getOperationsRepositories();

// ============================================================================
// HD TRAINING MODULES
// ============================================================================

export const HD_TRAINING_MODULES: { value: HDTrainingModule; label: string; description: string }[] = [
	{ value: 'hd_overview', label: 'HD Overview', description: 'General hazardous drug awareness and safety' },
	{ value: 'ppe', label: 'Personal Protective Equipment', description: 'Proper use of PPE for HD handling' },
	{ value: 'cstd', label: 'Closed System Transfer Devices', description: 'CSTD usage and procedures' },
	{ value: 'spill_response', label: 'Spill Response', description: 'HD spill cleanup and decontamination' },
	{ value: 'waste_segregation', label: 'Waste Segregation', description: 'Proper HD waste disposal and segregation' }
];

// ============================================================================
// HD TRAINING ACCESS CHECK
// ============================================================================

export async function checkHDAccess(userId: string): Promise<{
	hasAccess: boolean;
	missingModules: HDTrainingModule[];
	expiringModules: HDTrainingAttestation[];
}> {
	const requiredModules: HDTrainingModule[] = ['hd_overview', 'ppe', 'spill_response'];
	const attestations = await repos.hdTrainingAttestation.findByUserId(userId);
	const now = new Date();
	
	const validModules = attestations.filter(a => 
		!a.expiresAt || a.expiresAt > now
	).map(a => a.module);
	
	const missingModules = requiredModules.filter(m => !validModules.includes(m));
	
	const thirtyDaysFromNow = new Date();
	thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
	
	const expiringModules = attestations.filter(a => 
		a.expiresAt && a.expiresAt > now && a.expiresAt <= thirtyDaysFromNow
	);
	
	return {
		hasAccess: missingModules.length === 0,
		missingModules,
		expiringModules
	};
}

// ============================================================================
// HAZARDOUS INVENTORY
// ============================================================================

export async function getHazardousInventory(): Promise<HazardousInventoryItem[]> {
	return repos.hazardousInventory.findAll();
}

export async function getHazardousInventoryById(id: string): Promise<HazardousInventoryItem | null> {
	return repos.hazardousInventory.findById(id);
}

export async function getHazardousInventoryByLocation(storageLocationId: string): Promise<HazardousInventoryItem[]> {
	return repos.hazardousInventory.findByStorageLocationId(storageLocationId);
}

export async function getExpiringHazardousInventory(days = 30): Promise<HazardousInventoryItem[]> {
	return repos.hazardousInventory.findExpiringSoon(days);
}

export async function createHazardousInventoryItem(
	data: CreateHazardousInventoryItemInput,
	userId: string,
	context?: AuditContext
): Promise<HazardousInventoryItem> {
	// Check HD access
	const access = await checkHDAccess(userId);
	if (!access.hasAccess) {
		throw new Error(`HD training required: ${access.missingModules.join(', ')}`);
	}
	
	const item = await repos.hazardousInventory.create(data);
	await logAuditEvent('create', 'HazardousInventoryItem', item.id, { itemName: data.itemName }, context);
	return item;
}

export async function updateHazardousInventoryItem(
	id: string,
	data: Partial<HazardousInventoryItem>,
	userId: string,
	context?: AuditContext
): Promise<HazardousInventoryItem | null> {
	// Check HD access
	const access = await checkHDAccess(userId);
	if (!access.hasAccess) {
		throw new Error(`HD training required: ${access.missingModules.join(', ')}`);
	}
	
	const item = await repos.hazardousInventory.update(id, data);
	if (item) {
		await logAuditEvent('update', 'HazardousInventoryItem', id, data, context);
	}
	return item;
}

export async function adjustHazardousInventoryQuantity(
	id: string,
	adjustment: number,
	reason: string,
	userId: string,
	context?: AuditContext
): Promise<HazardousInventoryItem | null> {
	// Check HD access
	const access = await checkHDAccess(userId);
	if (!access.hasAccess) {
		throw new Error(`HD training required: ${access.missingModules.join(', ')}`);
	}
	
	const item = await repos.hazardousInventory.adjustQuantity(id, adjustment);
	if (item) {
		await logAuditEvent('update', 'HazardousInventoryItem', id, { 
			adjustment, 
			reason,
			newQuantity: item.quantityOnHand 
		}, context);
	}
	return item;
}

// ============================================================================
// HD TRAINING ATTESTATIONS
// ============================================================================

export async function getHDTrainingAttestations(userId: string): Promise<HDTrainingAttestation[]> {
	return repos.hdTrainingAttestation.findByUserId(userId);
}

export async function getAllHDTrainingByModule(module: HDTrainingModule): Promise<HDTrainingAttestation[]> {
	return repos.hdTrainingAttestation.findByModule(module);
}

export async function getExpiringHDTraining(days = 30): Promise<HDTrainingAttestation[]> {
	return repos.hdTrainingAttestation.findExpiringSoon(days);
}

export async function getExpiredHDTraining(): Promise<HDTrainingAttestation[]> {
	return repos.hdTrainingAttestation.findExpired();
}

export async function recordHDTrainingAttestation(
	data: CreateHDTrainingAttestationInput,
	context?: AuditContext
): Promise<HDTrainingAttestation> {
	const attestation = await repos.hdTrainingAttestation.create(data);
	await logAuditEvent('create', 'HDTrainingAttestation', attestation.id, {
		userId: data.userId,
		module: data.module
	}, context);
	return attestation;
}

export async function hasValidHDTraining(userId: string, module: HDTrainingModule): Promise<boolean> {
	return repos.hdTrainingAttestation.hasValidTraining(userId, module);
}

// ============================================================================
// HD CLEANING LOGS
// ============================================================================

export async function getHDCleaningLogs(
	startDate: Date,
	endDate: Date
): Promise<HDCleaningLog[]> {
	return repos.hdCleaningLog.findByDateRange(startDate, endDate);
}

export async function getHDCleaningLogsByArea(areaName: string): Promise<HDCleaningLog[]> {
	return repos.hdCleaningLog.findByAreaName(areaName);
}

export async function createHDCleaningLog(
	data: CreateHDCleaningLogInput,
	context?: AuditContext
): Promise<HDCleaningLog> {
	const log = await repos.hdCleaningLog.create(data);
	await logAuditEvent('create', 'HDCleaningLog', log.id, {
		areaName: data.areaName,
		cleanedAt: data.cleanedAt
	}, context);
	return log;
}

// ============================================================================
// HD DASHBOARD
// ============================================================================

export interface HDDashboardData {
	inventoryCount: number;
	expiringItems: HazardousInventoryItem[];
	expiringTraining: HDTrainingAttestation[];
	recentCleaningLogs: HDCleaningLog[];
}

export async function getHDDashboard(): Promise<HDDashboardData> {
	const inventory = await repos.hazardousInventory.findAll();
	const expiringItems = await repos.hazardousInventory.findExpiringSoon(30);
	const expiringTraining = await repos.hdTrainingAttestation.findExpiringSoon(30);
	
	const endDate = new Date();
	const startDate = new Date();
	startDate.setDate(startDate.getDate() - 7);
	const recentCleaningLogs = await repos.hdCleaningLog.findByDateRange(startDate, endDate);
	
	return {
		inventoryCount: inventory.length,
		expiringItems,
		expiringTraining,
		recentCleaningLogs
	};
}

