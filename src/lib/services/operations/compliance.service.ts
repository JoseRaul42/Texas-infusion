/**
 * Compliance Engine Service
 * Evaluates rules and produces alerts/tasks for operations compliance
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import type { 
	ComplianceAlert, 
	ComplianceAlertType, 
	AlertSeverity,
	OperationsDashboardStats,
	TempExcursion,
	HDTrainingAttestation
} from '$lib/models/operations.types';
import { logAuditEvent } from '$lib/services/audit.service';

const repos = getOperationsRepositories();

// ============================================================================
// COMPLIANCE RULES
// ============================================================================

interface ComplianceRule {
	type: ComplianceAlertType;
	name: string;
	check: () => Promise<ComplianceViolation[]>;
}

interface ComplianceViolation {
	entityType: string;
	entityId: string;
	title: string;
	description: string;
	severity: AlertSeverity;
}

// ============================================================================
// RULE: Temperature Excursions
// ============================================================================

async function checkTempExcursions(): Promise<ComplianceViolation[]> {
	const violations: ComplianceViolation[] = [];
	
	// Get all storage units
	const units = await repos.storageUnit.findAll(true);
	
	for (const unit of units) {
		// Get latest temp log
		const latestLog = await repos.tempLog.findLatestByStorageUnitId(unit.id);
		
		if (latestLog) {
			// Check if temp is out of range
			if (latestLog.tempC < unit.tempMinC || latestLog.tempC > unit.tempMaxC) {
				// Check if there's already an active excursion
				const activeExcursions = await repos.tempExcursion.findByStorageUnitId(unit.id);
				const hasActiveExcursion = activeExcursions.some(e => e.disposition !== 'resolved');
				
				if (!hasActiveExcursion) {
					violations.push({
						entityType: 'StorageUnit',
						entityId: unit.id,
						title: `Temperature Excursion: ${unit.name}`,
						description: `Current temp ${latestLog.tempC}°C is outside allowed range (${unit.tempMinC}°C - ${unit.tempMaxC}°C)`,
						severity: 'high'
					});
				}
			}
		}
	}
	
	// Check open excursions that haven't been resolved
	const openExcursions = await repos.tempExcursion.findOpen();
	for (const excursion of openExcursions) {
		const unit = await repos.storageUnit.findById(excursion.storageUnitId);
		if (unit && excursion.disposition === 'pending') {
			violations.push({
				entityType: 'TempExcursion',
				entityId: excursion.id,
				title: `Unresolved Temperature Excursion: ${unit.name}`,
				description: `Temperature excursion from ${excursion.startAt.toLocaleString()} requires investigation`,
				severity: excursion.minTempC && excursion.minTempC < -20 ? 'critical' : 'high'
			});
		}
	}
	
	return violations;
}

// ============================================================================
// RULE: Receiving Chain of Custody
// ============================================================================

async function checkReceivingIncomplete(): Promise<ComplianceViolation[]> {
	const violations: ComplianceViolation[] = [];
	
	// Get recent receiving logs (last 7 days)
	const endDate = new Date();
	const startDate = new Date();
	startDate.setDate(startDate.getDate() - 7);
	
	const logs = await repos.receivingLog.findByDateRange(startDate, endDate);
	
	for (const log of logs) {
		const items = await repos.receivingLog.findItemsByLogId(log.id);
		
		// Check for incomplete items (not put away)
		const incompleteItems = items.filter(item => !item.putAwayCompletedAt);
		
		if (incompleteItems.length > 0) {
			violations.push({
				entityType: 'ReceivingLog',
				entityId: log.id,
				title: `Incomplete Receiving: ${incompleteItems.length} items not put away`,
				description: `Receiving log from ${log.receivedAt.toLocaleString()} has items pending put-away`,
				severity: 'medium'
			});
		}
		
		// Check for cold chain items without temp verification
		const coldChainIssues = items.filter(
			item => item.coldChainRequired && !log.shipperTempIndicator && !log.tempLogAttachmentId
		);
		
		if (coldChainIssues.length > 0) {
			violations.push({
				entityType: 'ReceivingLog',
				entityId: log.id,
				title: `Cold Chain Verification Missing`,
				description: `${coldChainIssues.length} cold chain items received without temperature verification`,
				severity: 'high'
			});
		}
		
		// Check for hazardous items without required confirmations
		const hdIssues = items.filter(
			item => item.hazardous && (!item.hazardousPPEUsed || !item.hazardousPutAwayChecklistCompleted)
		);
		
		if (hdIssues.length > 0) {
			violations.push({
				entityType: 'ReceivingLog',
				entityId: log.id,
				title: `Hazardous Drug Handling Incomplete`,
				description: `${hdIssues.length} hazardous items missing PPE or put-away checklist confirmation`,
				severity: 'high'
			});
		}
	}
	
	return violations;
}

// ============================================================================
// RULE: HD Training
// ============================================================================

async function checkHDTrainingExpired(): Promise<ComplianceViolation[]> {
	const violations: ComplianceViolation[] = [];
	
	const expired = await repos.hdTrainingAttestation.findExpired();
	
	// Group by user
	const byUser = new Map<string, HDTrainingAttestation[]>();
	for (const attestation of expired) {
		const existing = byUser.get(attestation.userId) || [];
		existing.push(attestation);
		byUser.set(attestation.userId, existing);
	}
	
	for (const [userId, attestations] of byUser) {
		violations.push({
			entityType: 'User',
			entityId: userId,
			title: `Expired HD Training`,
			description: `User has ${attestations.length} expired training module(s): ${attestations.map(a => a.module).join(', ')}`,
			severity: 'high'
		});
	}
	
	// Also check for expiring soon (within 30 days)
	const expiringSoon = await repos.hdTrainingAttestation.findExpiringSoon(30);
	const soonByUser = new Map<string, HDTrainingAttestation[]>();
	for (const attestation of expiringSoon) {
		const existing = soonByUser.get(attestation.userId) || [];
		existing.push(attestation);
		soonByUser.set(attestation.userId, existing);
	}
	
	for (const [userId, attestations] of soonByUser) {
		violations.push({
			entityType: 'User',
			entityId: userId,
			title: `HD Training Expiring Soon`,
			description: `User has ${attestations.length} training module(s) expiring within 30 days`,
			severity: 'medium'
		});
	}
	
	return violations;
}

// ============================================================================
// RULE: Waste Pickup
// ============================================================================

async function checkWastePickupOverdue(): Promise<ComplianceViolation[]> {
	const violations: ComplianceViolation[] = [];
	
	const overdue = await repos.wastePickup.findOverdue();
	
	for (const pickup of overdue) {
		const daysSince = Math.floor((Date.now() - pickup.scheduledAt.getTime()) / (1000 * 60 * 60 * 24));
		violations.push({
			entityType: 'WastePickup',
			entityId: pickup.id,
			title: `Overdue Waste Pickup`,
			description: `Pickup scheduled for ${pickup.scheduledAt.toLocaleDateString()} is ${daysSince} days overdue`,
			severity: daysSince > 7 ? 'critical' : 'high'
		});
	}
	
	return violations;
}

async function checkWasteContainerFull(): Promise<ComplianceViolation[]> {
	const violations: ComplianceViolation[] = [];
	
	const nearCapacity = await repos.wasteContainer.findNearingCapacity(75);
	
	for (const container of nearCapacity) {
		violations.push({
			entityType: 'WasteContainer',
			entityId: container.id,
			title: `Waste Container Near Capacity`,
			description: `${container.wasteType} container at ${container.location} is ${container.currentFillEstimate}% full`,
			severity: container.currentFillEstimate && container.currentFillEstimate >= 90 ? 'high' : 'medium'
		});
	}
	
	return violations;
}

async function checkWasteManifestMissing(): Promise<ComplianceViolation[]> {
	const violations: ComplianceViolation[] = [];
	
	const pickupsMissingManifests = await repos.wasteManifest.findMissingForCompletedPickups();
	
	for (const pickupId of pickupsMissingManifests) {
		const pickup = await repos.wastePickup.findById(pickupId);
		if (pickup) {
			violations.push({
				entityType: 'WastePickup',
				entityId: pickupId,
				title: `Missing Waste Manifest`,
				description: `Completed pickup from ${pickup.completedAt?.toLocaleDateString()} is missing waste manifest`,
				severity: 'high'
			});
		}
	}
	
	return violations;
}

// ============================================================================
// RULE: Incident Review
// ============================================================================

async function checkIncidentPendingReview(): Promise<ComplianceViolation[]> {
	const violations: ComplianceViolation[] = [];
	
	const openIncidents = await repos.incidentReport.findByStatus('open');
	
	for (const incident of openIncidents) {
		const daysSince = Math.floor((Date.now() - incident.occurredAt.getTime()) / (1000 * 60 * 60 * 24));
		
		if (daysSince > 1) {
			violations.push({
				entityType: 'IncidentReport',
				entityId: incident.id,
				title: `Incident Pending Review`,
				description: `${incident.incidentType} incident from ${incident.occurredAt.toLocaleDateString()} needs review`,
				severity: incident.medicalEvaluationNeeded ? 'critical' : 'high'
			});
		}
	}
	
	return violations;
}

// ============================================================================
// COMPLIANCE ENGINE
// ============================================================================

const COMPLIANCE_RULES: ComplianceRule[] = [
	{ type: 'temp_excursion', name: 'Temperature Excursions', check: checkTempExcursions },
	{ type: 'receiving_incomplete', name: 'Receiving Completeness', check: checkReceivingIncomplete },
	{ type: 'hd_training_expired', name: 'HD Training Status', check: checkHDTrainingExpired },
	{ type: 'waste_pickup_overdue', name: 'Waste Pickup Schedule', check: checkWastePickupOverdue },
	{ type: 'waste_container_full', name: 'Waste Container Capacity', check: checkWasteContainerFull },
	{ type: 'waste_manifest_missing', name: 'Waste Manifest Compliance', check: checkWasteManifestMissing },
	{ type: 'incident_pending_review', name: 'Incident Review', check: checkIncidentPendingReview }
];

/**
 * Run all compliance checks and create/update alerts
 */
export async function runComplianceChecks(): Promise<ComplianceAlert[]> {
	const newAlerts: ComplianceAlert[] = [];
	
	for (const rule of COMPLIANCE_RULES) {
		try {
			const violations = await rule.check();
			
			for (const violation of violations) {
				// Check if there's already an active alert for this entity
				const existing = await repos.complianceAlert.findActiveByEntity(
					violation.entityType,
					violation.entityId
				);
				
				if (existing.length === 0) {
					// Create new alert
					const alert = await repos.complianceAlert.create({
						alertType: rule.type,
						severity: violation.severity,
						title: violation.title,
						description: violation.description,
						entityType: violation.entityType,
						entityId: violation.entityId
					});
					newAlerts.push(alert);
				}
			}
		} catch (error) {
			console.error(`Error running compliance rule ${rule.name}:`, error);
		}
	}
	
	return newAlerts;
}

/**
 * Get active alerts with optional filters
 */
export async function getActiveAlerts(limit?: number): Promise<ComplianceAlert[]> {
	return repos.complianceAlert.findByStatus('active');
}

/**
 * Acknowledge an alert
 */
export async function acknowledgeAlert(
	alertId: string,
	userId: string,
	context?: { userId?: string; role?: string }
): Promise<ComplianceAlert | null> {
	const alert = await repos.complianceAlert.acknowledge(alertId, userId);
	
	if (alert) {
		await logAuditEvent('update', 'ComplianceAlert', alertId, { action: 'acknowledge' }, context);
	}
	
	return alert;
}

/**
 * Resolve an alert
 */
export async function resolveAlert(
	alertId: string,
	userId: string,
	notes?: string,
	context?: { userId?: string; role?: string }
): Promise<ComplianceAlert | null> {
	const alert = await repos.complianceAlert.resolve(alertId, userId, notes);
	
	if (alert) {
		await logAuditEvent('update', 'ComplianceAlert', alertId, { action: 'resolve', notes }, context);
	}
	
	return alert;
}

/**
 * Get dashboard statistics
 */
export async function getDashboardStats(): Promise<OperationsDashboardStats> {
	const activeAlerts = await repos.complianceAlert.countActive();
	
	// Count pending receiving (receiving logs without all items put away)
	const recentLogs = await repos.receivingLog.findAll();
	let pendingReceiving = 0;
	for (const log of recentLogs.slice(0, 20)) {
		const items = await repos.receivingLog.findItemsByLogId(log.id);
		if (items.some(item => !item.putAwayCompletedAt)) {
			pendingReceiving++;
		}
	}
	
	const tempExcursions = (await repos.tempExcursion.findOpen()).length;
	const openIncidents = (await repos.incidentReport.findByStatus('open')).length;
	const overduePickups = (await repos.wastePickup.findOverdue()).length;
	const expiringHDTraining = (await repos.hdTrainingAttestation.findExpiringSoon(30)).length;
	
	return {
		activeAlerts,
		pendingReceiving,
		tempExcursions,
		openIncidents,
		overduePickups,
		expiringHDTraining
	};
}

/**
 * Create a temperature excursion alert and record
 */
export async function createTempExcursion(
	storageUnitId: string,
	tempC: number,
	detectedBy: 'system' | 'manual',
	context?: { userId?: string; role?: string }
): Promise<TempExcursion> {
	const unit = await repos.storageUnit.findById(storageUnitId);
	if (!unit) {
		throw new Error('Storage unit not found');
	}
	
	const excursion = await repos.tempExcursion.create({
		storageUnitId,
		startAt: new Date(),
		minTempC: tempC,
		maxTempC: tempC,
		detectedBy,
		disposition: 'pending'
	});
	
	// Create alert
	await repos.complianceAlert.create({
		alertType: 'temp_excursion',
		severity: 'high',
		title: `Temperature Excursion: ${unit.name}`,
		description: `Temperature ${tempC}°C detected outside range (${unit.tempMinC}°C - ${unit.tempMaxC}°C)`,
		entityType: 'TempExcursion',
		entityId: excursion.id
	});
	
	await logAuditEvent('create', 'TempExcursion', excursion.id, { tempC, detectedBy }, context);
	
	return excursion;
}

