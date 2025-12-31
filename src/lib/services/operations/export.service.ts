/**
 * Export Service
 * Generates CSV and PDF exports for operations data
 */

import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';
import type { 
	ReceivingLog, 
	TempLog,
	TempExcursion,
	WasteManifest,
	IncidentReport,
	HDTrainingAttestation,
	AuditPacketParams,
	AuditPacketData
} from '$lib/models/operations.types';

const repos = getOperationsRepositories();

// ============================================================================
// CSV GENERATION
// ============================================================================

function escapeCSV(value: unknown): string {
	if (value === null || value === undefined) return '';
	const str = String(value);
	if (str.includes(',') || str.includes('"') || str.includes('\n')) {
		return `"${str.replace(/"/g, '""')}"`;
	}
	return str;
}

function toCSV(headers: string[], rows: string[][]): string {
	const headerRow = headers.map(escapeCSV).join(',');
	const dataRows = rows.map(row => row.map(escapeCSV).join(','));
	return [headerRow, ...dataRows].join('\n');
}

// ============================================================================
// RECEIVING LOGS CSV
// ============================================================================

export async function exportReceivingLogsCSV(
	startDate: Date,
	endDate: Date
): Promise<string> {
	const logs = await repos.receivingLog.findByDateRange(startDate, endDate);
	
	const headers = [
		'Received At',
		'Pharmacy Partner ID',
		'PO ID',
		'Receiver User ID',
		'Carrier',
		'Tracking Number',
		'Condition',
		'Tamper Seal Intact',
		'Temp Indicator',
		'Invoice Number',
		'Notes'
	];
	
	const rows = logs.map(log => [
		log.receivedAt.toISOString(),
		log.pharmacyPartnerId,
		log.purchaseOrderId || '',
		log.receiverUserId,
		log.carrier || '',
		log.trackingNumber || '',
		log.conditionOnArrival,
		String(log.tamperSealIntact),
		log.shipperTempIndicator || '',
		log.invoiceNumber || '',
		log.notes || ''
	]);
	
	return toCSV(headers, rows);
}

// ============================================================================
// TEMPERATURE LOGS CSV
// ============================================================================

export async function exportTempLogsCSV(
	storageUnitId: string,
	startDate: Date,
	endDate: Date
): Promise<string> {
	const logs = await repos.tempLog.findByDateRange(storageUnitId, startDate, endDate);
	const unit = await repos.storageUnit.findById(storageUnitId);
	
	const headers = [
		'Storage Unit',
		'Location',
		'Recorded At',
		'Temperature (°C)',
		'Source',
		'In Range',
		'Notes'
	];
	
	const rows = logs.map(log => [
		unit?.name || storageUnitId,
		unit?.location || '',
		log.recordedAt.toISOString(),
		String(log.tempC),
		log.source,
		unit ? String(log.tempC >= unit.tempMinC && log.tempC <= unit.tempMaxC) : '',
		log.notes || ''
	]);
	
	return toCSV(headers, rows);
}

// ============================================================================
// AUDIT PACKET DATA
// ============================================================================

export async function generateAuditPacketData(
	params: AuditPacketParams
): Promise<AuditPacketData> {
	const { startDate, endDate, pharmacyPartnerId } = params;
	
	let receivingLogs: ReceivingLog[] = [];
	let tempExcursions: TempExcursion[] = [];
	let wastePickups: Awaited<ReturnType<typeof repos.wastePickup.findByDateRange>> = [];
	let wasteManifests: WasteManifest[] = [];
	let incidents: IncidentReport[] = [];
	let trainingAttestations: HDTrainingAttestation[] = [];
	
	if (params.includeReceivingLogs) {
		receivingLogs = await repos.receivingLog.findByDateRange(startDate, endDate);
		if (pharmacyPartnerId) {
			receivingLogs = receivingLogs.filter(l => l.pharmacyPartnerId === pharmacyPartnerId);
		}
	}
	
	if (params.includeExcursions) {
		tempExcursions = await repos.tempExcursion.findByDateRange(startDate, endDate);
	}
	
	if (params.includeWasteManifests) {
		wastePickups = await repos.wastePickup.findByDateRange(startDate, endDate);
		wasteManifests = await repos.wasteManifest.findByDateRange(startDate, endDate);
	}
	
	if (params.includeIncidents) {
		incidents = await repos.incidentReport.findByDateRange(startDate, endDate);
	}
	
	if (params.includeTrainingAttestations) {
		// Get all attestations and filter by date
		// Since we don't have a date range finder for attestations, we'll get all by module
		const allModules: HDTrainingAttestation['module'][] = [
			'hd_overview', 'ppe', 'cstd', 'spill_response', 'waste_segregation'
		];
		
		for (const module of allModules) {
			const attestations = await repos.hdTrainingAttestation.findByModule(module);
			trainingAttestations.push(
				...attestations.filter(a => a.completedAt >= startDate && a.completedAt <= endDate)
			);
		}
	}
	
	return {
		generatedAt: new Date(),
		params,
		receivingLogs,
		tempExcursions,
		wastePickups,
		wasteManifests,
		incidents,
		trainingAttestations
	};
}

// ============================================================================
// AUDIT PACKET PDF (HTML-based for simplicity)
// ============================================================================

export async function generateAuditPacketHTML(
	params: AuditPacketParams
): Promise<string> {
	const data = await generateAuditPacketData(params);
	
	const formatDate = (date: Date) => date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric'
	});
	
	const formatDateTime = (date: Date) => date.toLocaleString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
	
	return `<!DOCTYPE html>
<html>
<head>
	<meta charset="utf-8">
	<title>Compliance Audit Packet</title>
	<style>
		body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
		h1 { color: #0d9488; border-bottom: 2px solid #0d9488; padding-bottom: 10px; }
		h2 { color: #1e293b; margin-top: 30px; }
		h3 { color: #475569; }
		table { width: 100%; border-collapse: collapse; margin: 15px 0; }
		th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: left; }
		th { background: #f1f5f9; font-weight: 600; }
		.header { display: flex; justify-content: space-between; margin-bottom: 30px; }
		.meta { color: #64748b; font-size: 0.9em; }
		.section { page-break-inside: avoid; margin-bottom: 30px; }
		.badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 0.8em; }
		.badge-green { background: #dcfce7; color: #166534; }
		.badge-yellow { background: #fef9c3; color: #854d0e; }
		.badge-red { background: #fee2e2; color: #991b1b; }
		.summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0; }
		.summary-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; }
		.summary-number { font-size: 2em; font-weight: bold; color: #0d9488; }
		@media print {
			body { margin: 20px; }
			.section { page-break-inside: avoid; }
		}
	</style>
</head>
<body>
	<div class="header">
		<div>
			<h1>Compliance Audit Packet</h1>
			<p class="meta">
				Period: ${formatDate(params.startDate)} to ${formatDate(params.endDate)}
			</p>
		</div>
		<div class="meta">
			<p>Generated: ${formatDateTime(data.generatedAt)}</p>
			<p>Facility: ${params.facilityLocation || 'All Locations'}</p>
		</div>
	</div>

	<div class="summary-grid">
		<div class="summary-card">
			<div class="summary-number">${data.receivingLogs.length}</div>
			<div>Receiving Logs</div>
		</div>
		<div class="summary-card">
			<div class="summary-number">${data.tempExcursions.length}</div>
			<div>Temperature Excursions</div>
		</div>
		<div class="summary-card">
			<div class="summary-number">${data.incidents.length}</div>
			<div>Incident Reports</div>
		</div>
	</div>

	${params.includeReceivingLogs && data.receivingLogs.length > 0 ? `
	<div class="section">
		<h2>Receiving Logs (${data.receivingLogs.length})</h2>
		<table>
			<thead>
				<tr>
					<th>Date</th>
					<th>Carrier</th>
					<th>Tracking</th>
					<th>Condition</th>
					<th>Tamper Seal</th>
					<th>Temp Check</th>
				</tr>
			</thead>
			<tbody>
				${data.receivingLogs.map(log => `
				<tr>
					<td>${formatDateTime(log.receivedAt)}</td>
					<td>${log.carrier || 'N/A'}</td>
					<td>${log.trackingNumber || 'N/A'}</td>
					<td><span class="badge ${log.conditionOnArrival === 'ok' ? 'badge-green' : 'badge-red'}">${log.conditionOnArrival}</span></td>
					<td><span class="badge ${log.tamperSealIntact ? 'badge-green' : 'badge-red'}">${log.tamperSealIntact ? 'Intact' : 'Compromised'}</span></td>
					<td>${log.shipperTempIndicator || 'N/A'}</td>
				</tr>
				`).join('')}
			</tbody>
		</table>
	</div>
	` : ''}

	${params.includeExcursions && data.tempExcursions.length > 0 ? `
	<div class="section">
		<h2>Temperature Excursions (${data.tempExcursions.length})</h2>
		<table>
			<thead>
				<tr>
					<th>Start</th>
					<th>End</th>
					<th>Min Temp</th>
					<th>Max Temp</th>
					<th>Status</th>
					<th>Corrective Actions</th>
				</tr>
			</thead>
			<tbody>
				${data.tempExcursions.map(exc => `
				<tr>
					<td>${formatDateTime(exc.startAt)}</td>
					<td>${exc.endAt ? formatDateTime(exc.endAt) : 'Ongoing'}</td>
					<td>${exc.minTempC?.toFixed(1) || 'N/A'}°C</td>
					<td>${exc.maxTempC?.toFixed(1) || 'N/A'}°C</td>
					<td><span class="badge ${exc.disposition === 'resolved' ? 'badge-green' : 'badge-yellow'}">${exc.disposition}</span></td>
					<td>${exc.correctiveActions || 'Pending'}</td>
				</tr>
				`).join('')}
			</tbody>
		</table>
	</div>
	` : ''}

	${params.includeIncidents && data.incidents.length > 0 ? `
	<div class="section">
		<h2>Incident Reports (${data.incidents.length})</h2>
		<table>
			<thead>
				<tr>
					<th>Date</th>
					<th>Type</th>
					<th>Location</th>
					<th>Status</th>
					<th>Med Eval</th>
					<th>Description</th>
				</tr>
			</thead>
			<tbody>
				${data.incidents.map(inc => `
				<tr>
					<td>${formatDateTime(inc.occurredAt)}</td>
					<td>${inc.incidentType}</td>
					<td>${inc.location}</td>
					<td><span class="badge ${inc.status === 'closed' ? 'badge-green' : 'badge-yellow'}">${inc.status}</span></td>
					<td><span class="badge ${inc.medicalEvaluationNeeded ? 'badge-red' : 'badge-green'}">${inc.medicalEvaluationNeeded ? 'Yes' : 'No'}</span></td>
					<td>${inc.description.substring(0, 100)}${inc.description.length > 100 ? '...' : ''}</td>
				</tr>
				`).join('')}
			</tbody>
		</table>
	</div>
	` : ''}

	${params.includeWasteManifests && data.wasteManifests.length > 0 ? `
	<div class="section">
		<h2>Waste Manifests (${data.wasteManifests.length})</h2>
		<table>
			<thead>
				<tr>
					<th>Manifest #</th>
					<th>Waste Type</th>
					<th>Containers</th>
					<th>Signed</th>
				</tr>
			</thead>
			<tbody>
				${data.wasteManifests.map(manifest => `
				<tr>
					<td>${manifest.manifestNumber}</td>
					<td>${manifest.wasteType}</td>
					<td>${manifest.containerIds.length}</td>
					<td><span class="badge ${manifest.signedAt ? 'badge-green' : 'badge-yellow'}">${manifest.signedAt ? formatDate(manifest.signedAt) : 'Pending'}</span></td>
				</tr>
				`).join('')}
			</tbody>
		</table>
	</div>
	` : ''}

	${params.includeTrainingAttestations && data.trainingAttestations.length > 0 ? `
	<div class="section">
		<h2>HD Training Attestations (${data.trainingAttestations.length})</h2>
		<table>
			<thead>
				<tr>
					<th>User ID</th>
					<th>Module</th>
					<th>Completed</th>
					<th>Expires</th>
				</tr>
			</thead>
			<tbody>
				${data.trainingAttestations.map(att => `
				<tr>
					<td>${att.userId}</td>
					<td>${att.module}</td>
					<td>${formatDate(att.completedAt)}</td>
					<td>${att.expiresAt ? formatDate(att.expiresAt) : 'No Expiration'}</td>
				</tr>
				`).join('')}
			</tbody>
		</table>
	</div>
	` : ''}

	<div class="section" style="margin-top: 50px;">
		<h3>Certification</h3>
		<p>This audit packet is generated for compliance documentation purposes. 
		All data represents records from the specified time period and should be 
		verified by authorized personnel before submission to regulatory bodies.</p>
		<p style="margin-top: 30px;">
			Prepared by: _________________________________ Date: _______________
		</p>
		<p style="margin-top: 20px;">
			Reviewed by: _________________________________ Date: _______________
		</p>
	</div>
</body>
</html>`;
}

