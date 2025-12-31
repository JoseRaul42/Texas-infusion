/**
 * Storage & Temperature Service
 * Manages storage units, temperature logging, and excursions
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import { logAuditEvent, type AuditContext } from '$lib/services/audit.service';
import { createTempExcursion } from './compliance.service';
import type { 
	StorageUnit, 
	StorageLocation,
	TempLog,
	TempExcursion
} from '$lib/models/operations.types';
import type {
	CreateStorageUnitInput,
	CreateStorageLocationInput,
	CreateTempLogInput
} from '$lib/repositories/operations.interfaces';

const repos = getOperationsRepositories();

// ============================================================================
// STORAGE UNITS
// ============================================================================

export async function getStorageUnits(activeOnly = true): Promise<StorageUnit[]> {
	return repos.storageUnit.findAll(activeOnly);
}

export async function getStorageUnitById(id: string): Promise<StorageUnit | null> {
	return repos.storageUnit.findById(id);
}

export async function createStorageUnit(
	data: CreateStorageUnitInput,
	context?: AuditContext
): Promise<StorageUnit> {
	const unit = await repos.storageUnit.create(data);
	await logAuditEvent('create', 'StorageUnit', unit.id, { name: data.name, type: data.type }, context);
	return unit;
}

export async function updateStorageUnit(
	id: string,
	data: Partial<StorageUnit>,
	context?: AuditContext
): Promise<StorageUnit | null> {
	const unit = await repos.storageUnit.update(id, data);
	if (unit) {
		await logAuditEvent('update', 'StorageUnit', id, data, context);
	}
	return unit;
}

export async function deactivateStorageUnit(
	id: string,
	context?: AuditContext
): Promise<StorageUnit | null> {
	return updateStorageUnit(id, { active: false }, context);
}

// ============================================================================
// STORAGE LOCATIONS
// ============================================================================

export async function getStorageLocations(storageUnitId: string): Promise<StorageLocation[]> {
	return repos.storageUnit.findLocationsByUnitId(storageUnitId);
}

export async function getStorageLocationById(id: string): Promise<StorageLocation | null> {
	return repos.storageUnit.findLocationById(id);
}

export async function createStorageLocation(
	data: CreateStorageLocationInput,
	context?: AuditContext
): Promise<StorageLocation> {
	const location = await repos.storageUnit.createLocation(data);
	await logAuditEvent('create', 'StorageLocation', location.id, data, context);
	return location;
}

// ============================================================================
// TEMPERATURE LOGS
// ============================================================================

export async function getTempLogs(storageUnitId: string, limit = 100): Promise<TempLog[]> {
	return repos.tempLog.findByStorageUnitId(storageUnitId, limit);
}

export async function getTempLogsByDateRange(
	storageUnitId: string,
	startDate: Date,
	endDate: Date
): Promise<TempLog[]> {
	return repos.tempLog.findByDateRange(storageUnitId, startDate, endDate);
}

export async function getLatestTempLog(storageUnitId: string): Promise<TempLog | null> {
	return repos.tempLog.findLatestByStorageUnitId(storageUnitId);
}

export async function recordTemperature(
	data: CreateTempLogInput,
	context?: AuditContext
): Promise<TempLog> {
	// Get storage unit to check range
	const unit = await repos.storageUnit.findById(data.storageUnitId);
	if (!unit) {
		throw new Error('Storage unit not found');
	}
	
	const log = await repos.tempLog.create(data);
	
	await logAuditEvent('create', 'TempLog', log.id, {
		storageUnitId: data.storageUnitId,
		tempC: data.tempC
	}, context);
	
	// Check for excursion
	if (data.tempC < unit.tempMinC || data.tempC > unit.tempMaxC) {
		// Check if there's already an open excursion
		const excursions = await repos.tempExcursion.findByStorageUnitId(data.storageUnitId);
		const openExcursion = excursions.find(e => e.disposition !== 'resolved');
		
		if (!openExcursion) {
			// Create new excursion
			await createTempExcursion(data.storageUnitId, data.tempC, 'system', context);
		} else {
			// Update existing excursion with new min/max
			const newMin = openExcursion.minTempC 
				? Math.min(openExcursion.minTempC, data.tempC)
				: data.tempC;
			const newMax = openExcursion.maxTempC
				? Math.max(openExcursion.maxTempC, data.tempC)
				: data.tempC;
			
			await repos.tempExcursion.update(openExcursion.id, {
				minTempC: newMin,
				maxTempC: newMax
			});
		}
	}
	
	return log;
}

export async function importTempLogs(
	storageUnitId: string,
	recordedByUserId: string,
	logs: { recordedAt: Date; tempC: number }[],
	context?: AuditContext
): Promise<TempLog[]> {
	const inputData: CreateTempLogInput[] = logs.map(log => ({
		storageUnitId,
		recordedAt: log.recordedAt,
		recordedByUserId,
		tempC: log.tempC,
		source: 'auto' as const
	}));
	
	const createdLogs = await repos.tempLog.bulkCreate(inputData);
	
	await logAuditEvent('create', 'TempLog', 'bulk', {
		storageUnitId,
		count: logs.length
	}, context);
	
	// Check each log for excursions
	const unit = await repos.storageUnit.findById(storageUnitId);
	if (unit) {
		for (const log of createdLogs) {
			if (log.tempC < unit.tempMinC || log.tempC > unit.tempMaxC) {
				// Create or update excursion
				const excursions = await repos.tempExcursion.findByStorageUnitId(storageUnitId);
				const openExcursion = excursions.find(e => e.disposition !== 'resolved');
				
				if (!openExcursion) {
					await createTempExcursion(storageUnitId, log.tempC, 'system', context);
				}
			}
		}
	}
	
	return createdLogs;
}

// ============================================================================
// TEMPERATURE EXCURSIONS
// ============================================================================

export async function getTempExcursions(storageUnitId?: string): Promise<TempExcursion[]> {
	if (storageUnitId) {
		return repos.tempExcursion.findByStorageUnitId(storageUnitId);
	}
	return repos.tempExcursion.findOpen();
}

export async function getTempExcursionById(id: string): Promise<TempExcursion | null> {
	return repos.tempExcursion.findById(id);
}

export async function getTempExcursionsByDateRange(
	startDate: Date,
	endDate: Date
): Promise<TempExcursion[]> {
	return repos.tempExcursion.findByDateRange(startDate, endDate);
}

export async function updateTempExcursion(
	id: string,
	data: Partial<TempExcursion>,
	context?: AuditContext
): Promise<TempExcursion | null> {
	const excursion = await repos.tempExcursion.update(id, data);
	if (excursion) {
		await logAuditEvent('update', 'TempExcursion', id, data, context);
	}
	return excursion;
}

export async function resolveTempExcursion(
	id: string,
	investigationNotes: string,
	correctiveActions: string,
	affectedItemIds: string[],
	context?: AuditContext
): Promise<TempExcursion | null> {
	const excursion = await repos.tempExcursion.update(id, {
		disposition: 'resolved',
		endAt: new Date(),
		investigationNotes,
		correctiveActions,
		affectedItemIds
	});
	
	if (excursion) {
		await logAuditEvent('update', 'TempExcursion', id, {
			action: 'resolve',
			investigationNotes,
			correctiveActions
		}, context);
	}
	
	return excursion;
}

// ============================================================================
// DASHBOARD HELPERS
// ============================================================================

export interface StorageUnitStatus {
	unit: StorageUnit;
	latestTemp?: number;
	latestTempAt?: Date;
	isInRange: boolean;
	hasOpenExcursion: boolean;
}

export async function getStorageUnitStatuses(): Promise<StorageUnitStatus[]> {
	const units = await repos.storageUnit.findAll(true);
	const statuses: StorageUnitStatus[] = [];
	
	for (const unit of units) {
		const latestLog = await repos.tempLog.findLatestByStorageUnitId(unit.id);
		const excursions = await repos.tempExcursion.findByStorageUnitId(unit.id);
		const hasOpenExcursion = excursions.some(e => e.disposition !== 'resolved');
		
		const isInRange = latestLog 
			? latestLog.tempC >= unit.tempMinC && latestLog.tempC <= unit.tempMaxC
			: true;
		
		statuses.push({
			unit,
			latestTemp: latestLog?.tempC,
			latestTempAt: latestLog?.recordedAt,
			isInRange,
			hasOpenExcursion
		});
	}
	
	return statuses;
}

