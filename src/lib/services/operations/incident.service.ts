/**
 * Incident Reporting Service
 * Manages spill, exposure, needle stick, and other incident reports
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import { logAuditEvent, type AuditContext } from '$lib/services/audit.service';
import type { 
	IncidentReport,
	IncidentType,
	IncidentStatus
} from '$lib/models/operations.types';
import type { CreateIncidentReportInput } from '$lib/repositories/operations.interfaces';

const repos = getOperationsRepositories();

// ============================================================================
// INCIDENT TYPES
// ============================================================================

export const INCIDENT_TYPES: { value: IncidentType; label: string; description: string; requiresMedEval: boolean }[] = [
	{ 
		value: 'hd_spill', 
		label: 'Hazardous Drug Spill', 
		description: 'Spill or release of hazardous drug',
		requiresMedEval: false
	},
	{ 
		value: 'exposure', 
		label: 'Chemical Exposure', 
		description: 'Skin, eye, or inhalation exposure to hazardous substance',
		requiresMedEval: true
	},
	{ 
		value: 'needle_stick', 
		label: 'Needle Stick / Sharps Injury', 
		description: 'Percutaneous injury from needle or sharp object',
		requiresMedEval: true
	},
	{ 
		value: 'med_error_near_miss', 
		label: 'Medication Error / Near Miss', 
		description: 'Medication error caught before reaching patient',
		requiresMedEval: false
	},
	{ 
		value: 'other', 
		label: 'Other Safety Incident', 
		description: 'Other safety-related incident',
		requiresMedEval: false
	}
];

// ============================================================================
// INCIDENT REPORTS
// ============================================================================

export async function getIncidentReports(status?: IncidentStatus): Promise<IncidentReport[]> {
	if (status) {
		return repos.incidentReport.findByStatus(status);
	}
	return repos.incidentReport.findAll();
}

export async function getIncidentReportById(id: string): Promise<IncidentReport | null> {
	return repos.incidentReport.findById(id);
}

export async function getIncidentReportsByDateRange(
	startDate: Date,
	endDate: Date
): Promise<IncidentReport[]> {
	return repos.incidentReport.findByDateRange(startDate, endDate);
}

export async function createIncidentReport(
	data: CreateIncidentReportInput,
	context?: AuditContext
): Promise<IncidentReport> {
	const report = await repos.incidentReport.create(data);
	
	// Create compliance alert for new incident
	await repos.complianceAlert.create({
		alertType: 'incident_pending_review',
		severity: data.medicalEvaluationNeeded ? 'critical' : 'high',
		title: `New Incident: ${getIncidentTypeLabel(data.incidentType)}`,
		description: `Incident reported at ${data.location} requires review`,
		entityType: 'IncidentReport',
		entityId: report.id
	});
	
	await logAuditEvent('create', 'IncidentReport', report.id, {
		incidentType: data.incidentType,
		location: data.location,
		medicalEvaluationNeeded: data.medicalEvaluationNeeded
	}, context);
	
	return report;
}

export async function updateIncidentReport(
	id: string,
	data: Partial<IncidentReport>,
	context?: AuditContext
): Promise<IncidentReport | null> {
	const report = await repos.incidentReport.update(id, data);
	if (report) {
		await logAuditEvent('update', 'IncidentReport', id, data, context);
	}
	return report;
}

export async function updateIncidentStatus(
	id: string,
	status: IncidentStatus,
	context?: AuditContext
): Promise<IncidentReport | null> {
	const report = await repos.incidentReport.updateStatus(id, status);
	if (report) {
		await logAuditEvent('update', 'IncidentReport', id, { status }, context);
		
		// Resolve alert if closing
		if (status === 'closed') {
			const alerts = await repos.complianceAlert.findActiveByEntity('IncidentReport', id);
			for (const alert of alerts) {
				await repos.complianceAlert.resolve(alert.id, context?.userId || 'system', 'Incident closed');
			}
		}
	}
	return report;
}

export async function closeIncidentWithRootCause(
	id: string,
	rootCauseSummary: string,
	correctiveActions: string,
	context?: AuditContext
): Promise<IncidentReport | null> {
	const report = await repos.incidentReport.update(id, {
		status: 'closed',
		rootCauseSummary,
		correctiveActions
	});
	
	if (report) {
		await logAuditEvent('update', 'IncidentReport', id, {
			status: 'closed',
			rootCauseSummary,
			correctiveActions
		}, context);
		
		// Resolve related alerts
		const alerts = await repos.complianceAlert.findActiveByEntity('IncidentReport', id);
		for (const alert of alerts) {
			await repos.complianceAlert.resolve(
				alert.id, 
				context?.userId || 'system', 
				`Root cause: ${rootCauseSummary}`
			);
		}
	}
	
	return report;
}

// ============================================================================
// HELPERS
// ============================================================================

export function getIncidentTypeLabel(type: IncidentType): string {
	return INCIDENT_TYPES.find(t => t.value === type)?.label || type;
}

export function requiresMedicalEvaluation(type: IncidentType): boolean {
	return INCIDENT_TYPES.find(t => t.value === type)?.requiresMedEval || false;
}

// ============================================================================
// INCIDENT STATISTICS
// ============================================================================

export interface IncidentStats {
	total: number;
	byType: Record<IncidentType, number>;
	byStatus: Record<IncidentStatus, number>;
	openCount: number;
	requiresMedEvalCount: number;
}

export async function getIncidentStats(
	startDate?: Date,
	endDate?: Date
): Promise<IncidentStats> {
	let reports: IncidentReport[];
	
	if (startDate && endDate) {
		reports = await repos.incidentReport.findByDateRange(startDate, endDate);
	} else {
		reports = await repos.incidentReport.findAll();
	}
	
	const byType: Record<IncidentType, number> = {
		hd_spill: 0,
		exposure: 0,
		needle_stick: 0,
		med_error_near_miss: 0,
		other: 0
	};
	
	const byStatus: Record<IncidentStatus, number> = {
		open: 0,
		in_review: 0,
		closed: 0
	};
	
	let requiresMedEvalCount = 0;
	
	for (const report of reports) {
		byType[report.incidentType]++;
		byStatus[report.status]++;
		if (report.medicalEvaluationNeeded) {
			requiresMedEvalCount++;
		}
	}
	
	return {
		total: reports.length,
		byType,
		byStatus,
		openCount: byStatus.open + byStatus.in_review,
		requiresMedEvalCount
	};
}

