/**
 * Waste Tracking Service
 * Manages waste containers, pickups, and manifests
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import { logAuditEvent, type AuditContext } from '$lib/services/audit.service';
import type { 
	WasteContainer,
	WastePickup,
	WasteManifest,
	WasteType,
	WasteContainerStatus
} from '$lib/models/operations.types';
import type {
	CreateWasteContainerInput,
	CreateWastePickupInput,
	CreateWasteManifestInput
} from '$lib/repositories/operations.interfaces';

const repos = getOperationsRepositories();

// ============================================================================
// WASTE TYPES
// ============================================================================

export const WASTE_TYPES: { value: WasteType; label: string; description: string; color: string }[] = [
	{ 
		value: 'trace_chemo', 
		label: 'Trace Chemotherapy', 
		description: 'Items with trace amounts of chemotherapy drugs',
		color: 'yellow'
	},
	{ 
		value: 'rcra_hazardous', 
		label: 'RCRA Hazardous', 
		description: 'EPA-regulated hazardous waste',
		color: 'orange'
	},
	{ 
		value: 'sharps', 
		label: 'Sharps', 
		description: 'Needles, syringes, and other sharp objects',
		color: 'red'
	},
	{ 
		value: 'rmw', 
		label: 'Regulated Medical Waste', 
		description: 'Biohazardous and infectious waste',
		color: 'red'
	}
];

// ============================================================================
// WASTE CONTAINERS
// ============================================================================

export async function getWasteContainers(status?: WasteContainerStatus): Promise<WasteContainer[]> {
	if (status) {
		return repos.wasteContainer.findByStatus(status);
	}
	return repos.wasteContainer.findAll();
}

export async function getWasteContainerById(id: string): Promise<WasteContainer | null> {
	return repos.wasteContainer.findById(id);
}

export async function getWasteContainersByType(wasteType: WasteType): Promise<WasteContainer[]> {
	return repos.wasteContainer.findByWasteType(wasteType);
}

export async function getContainersNearingCapacity(threshold = 75): Promise<WasteContainer[]> {
	return repos.wasteContainer.findNearingCapacity(threshold);
}

export async function createWasteContainer(
	data: CreateWasteContainerInput,
	context?: AuditContext
): Promise<WasteContainer> {
	const container = await repos.wasteContainer.create(data);
	await logAuditEvent('create', 'WasteContainer', container.id, {
		wasteType: data.wasteType,
		location: data.location
	}, context);
	return container;
}

export async function updateWasteContainerFill(
	id: string,
	fillEstimate: number,
	context?: AuditContext
): Promise<WasteContainer | null> {
	const container = await repos.wasteContainer.updateFillEstimate(id, fillEstimate);
	if (container) {
		await logAuditEvent('update', 'WasteContainer', id, { fillEstimate }, context);
		
		// Create alert if nearing capacity
		if (fillEstimate >= 75) {
			const existingAlerts = await repos.complianceAlert.findActiveByEntity('WasteContainer', id);
			if (existingAlerts.length === 0) {
				await repos.complianceAlert.create({
					alertType: 'waste_container_full',
					severity: fillEstimate >= 90 ? 'high' : 'medium',
					title: `Waste Container Near Capacity`,
					description: `${getWasteTypeLabel(container.wasteType)} container at ${container.location} is ${fillEstimate}% full`,
					entityType: 'WasteContainer',
					entityId: id
				});
			}
		}
	}
	return container;
}

export async function closeWasteContainer(
	id: string,
	context?: AuditContext
): Promise<WasteContainer | null> {
	const container = await repos.wasteContainer.close(id);
	if (container) {
		await logAuditEvent('update', 'WasteContainer', id, { status: 'closed' }, context);
	}
	return container;
}

export async function markContainerPickedUp(
	id: string,
	context?: AuditContext
): Promise<WasteContainer | null> {
	const container = await repos.wasteContainer.update(id, { status: 'picked_up' });
	if (container) {
		await logAuditEvent('update', 'WasteContainer', id, { status: 'picked_up' }, context);
		
		// Resolve capacity alert if any
		const alerts = await repos.complianceAlert.findActiveByEntity('WasteContainer', id);
		for (const alert of alerts) {
			await repos.complianceAlert.resolve(alert.id, context?.userId || 'system', 'Container picked up');
		}
	}
	return container;
}

// ============================================================================
// WASTE PICKUPS
// ============================================================================

export async function getWastePickups(): Promise<WastePickup[]> {
	return repos.wastePickup.findAll();
}

export async function getWastePickupById(id: string): Promise<WastePickup | null> {
	return repos.wastePickup.findById(id);
}

export async function getWastePickupsByDateRange(
	startDate: Date,
	endDate: Date
): Promise<WastePickup[]> {
	return repos.wastePickup.findByDateRange(startDate, endDate);
}

export async function getOverduePickups(): Promise<WastePickup[]> {
	return repos.wastePickup.findOverdue();
}

export async function createWastePickup(
	data: CreateWastePickupInput,
	context?: AuditContext
): Promise<WastePickup> {
	const pickup = await repos.wastePickup.create(data);
	await logAuditEvent('create', 'WastePickup', pickup.id, {
		vendorName: data.vendorName,
		scheduledAt: data.scheduledAt
	}, context);
	return pickup;
}

export async function updateWastePickup(
	id: string,
	data: Partial<WastePickup>,
	context?: AuditContext
): Promise<WastePickup | null> {
	const pickup = await repos.wastePickup.update(id, data);
	if (pickup) {
		await logAuditEvent('update', 'WastePickup', id, data, context);
	}
	return pickup;
}

export async function completeWastePickup(
	id: string,
	pickedUpBy: string,
	containerIds: string[],
	context?: AuditContext
): Promise<WastePickup | null> {
	const pickup = await repos.wastePickup.complete(id, pickedUpBy);
	if (pickup) {
		await logAuditEvent('update', 'WastePickup', id, { 
			completedAt: pickup.completedAt,
			pickedUpBy 
		}, context);
		
		// Mark containers as picked up
		for (const containerId of containerIds) {
			await markContainerPickedUp(containerId, context);
		}
		
		// Resolve overdue pickup alerts
		const alerts = await repos.complianceAlert.findActiveByEntity('WastePickup', id);
		for (const alert of alerts) {
			await repos.complianceAlert.resolve(alert.id, context?.userId || 'system', 'Pickup completed');
		}
	}
	return pickup;
}

// ============================================================================
// WASTE MANIFESTS
// ============================================================================

export async function getWasteManifestsByPickup(wastePickupId: string): Promise<WasteManifest[]> {
	return repos.wasteManifest.findByPickupId(wastePickupId);
}

export async function getWasteManifestById(id: string): Promise<WasteManifest | null> {
	return repos.wasteManifest.findById(id);
}

export async function getWasteManifestsByDateRange(
	startDate: Date,
	endDate: Date
): Promise<WasteManifest[]> {
	return repos.wasteManifest.findByDateRange(startDate, endDate);
}

export async function createWasteManifest(
	data: CreateWasteManifestInput,
	context?: AuditContext
): Promise<WasteManifest> {
	const manifest = await repos.wasteManifest.create(data);
	await logAuditEvent('create', 'WasteManifest', manifest.id, {
		wasteType: data.wasteType,
		manifestNumber: data.manifestNumber,
		containerCount: data.containerIds.length
	}, context);
	
	// Resolve missing manifest alerts
	const alerts = await repos.complianceAlert.findActiveByEntity('WastePickup', data.wastePickupId);
	for (const alert of alerts) {
		if (alert.alertType === 'waste_manifest_missing') {
			await repos.complianceAlert.resolve(alert.id, context?.userId || 'system', 'Manifest uploaded');
		}
	}
	
	return manifest;
}

export async function signWasteManifest(
	id: string,
	context?: AuditContext
): Promise<WasteManifest | null> {
	const manifest = await repos.wasteManifest.sign(id);
	if (manifest) {
		await logAuditEvent('update', 'WasteManifest', id, { signedAt: manifest.signedAt }, context);
	}
	return manifest;
}

// ============================================================================
// HELPERS
// ============================================================================

export function getWasteTypeLabel(type: WasteType): string {
	return WASTE_TYPES.find(t => t.value === type)?.label || type;
}

export function getWasteTypeColor(type: WasteType): string {
	return WASTE_TYPES.find(t => t.value === type)?.color || 'gray';
}

// ============================================================================
// WASTE DASHBOARD
// ============================================================================

export interface WasteDashboardData {
	activeContainers: WasteContainer[];
	containersNearCapacity: WasteContainer[];
	upcomingPickups: WastePickup[];
	overduePickups: WastePickup[];
	recentManifests: WasteManifest[];
	missingManifestPickupIds: string[];
}

export async function getWasteDashboard(): Promise<WasteDashboardData> {
	const activeContainers = await repos.wasteContainer.findByStatus('active');
	const containersNearCapacity = await repos.wasteContainer.findNearingCapacity(75);
	
	const now = new Date();
	const thirtyDaysFromNow = new Date();
	thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
	
	const upcomingPickups = (await repos.wastePickup.findByDateRange(now, thirtyDaysFromNow))
		.filter(p => !p.completedAt);
	const overduePickups = await repos.wastePickup.findOverdue();
	
	const thirtyDaysAgo = new Date();
	thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
	const recentManifests = await repos.wasteManifest.findByDateRange(thirtyDaysAgo, now);
	
	const missingManifestPickupIds = await repos.wasteManifest.findMissingForCompletedPickups();
	
	return {
		activeContainers,
		containersNearCapacity,
		upcomingPickups,
		overduePickups,
		recentManifests,
		missingManifestPickupIds
	};
}

