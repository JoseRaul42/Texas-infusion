<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let showNewModal = $state(false);
	let filterStatus = $state<string>('');

	function formatDateTime(date: Date | string) {
		return new Date(date).toLocaleString();
	}

	function getIncidentTypeLabel(type: string) {
		const labels: Record<string, string> = {
			'hd_spill': 'HD Spill',
			'exposure': 'Exposure',
			'needle_stick': 'Needle Stick',
			'med_error_near_miss': 'Med Error / Near Miss',
			'other': 'Other'
		};
		return labels[type] || type;
	}

	function getStatusColor(status: string) {
		switch (status) {
			case 'open': return 'danger';
			case 'in_review': return 'warning';
			case 'closed': return 'success';
			default: return 'secondary';
		}
	}

	function getSeverityIcon(type: string) {
		switch (type) {
			case 'hd_spill': return '☣️';
			case 'exposure': return '🧪';
			case 'needle_stick': return '💉';
			case 'med_error_near_miss': return '⚠️';
			default: return '📋';
		}
	}

	const filteredIncidents = $derived(
		filterStatus 
			? data.incidents.filter(i => i.status === filterStatus)
			: data.incidents
	);
</script>

<svelte:head>
	<title>Incident Reports | Operations</title>
</svelte:head>

<div class="incidents-page">
	<header class="page-header">
		<div>
			<h1>Incident Reports</h1>
			<p class="subtitle">Report and track spills, exposures, needle sticks, and near misses</p>
		</div>
		<div class="header-actions">
			{#if data.permissions.canReportIncidents}
				<Button onclick={() => showNewModal = true}>
					Report Incident
				</Button>
			{/if}
		</div>
	</header>

	<!-- Stats -->
	<div class="stats-grid">
		<Card class="stat-card {data.stats.openCount > 0 ? 'danger' : ''}">
			<div class="stat">
				<span class="stat-value">{data.stats.openCount}</span>
				<span class="stat-label">Open Incidents</span>
			</div>
		</Card>
		<Card class="stat-card">
			<div class="stat">
				<span class="stat-value">{data.stats.total}</span>
				<span class="stat-label">Total Reports</span>
			</div>
		</Card>
		<Card class="stat-card {data.stats.requiresMedEvalCount > 0 ? 'warning' : ''}">
			<div class="stat">
				<span class="stat-value">{data.stats.requiresMedEvalCount}</span>
				<span class="stat-label">Requiring Med Eval</span>
			</div>
		</Card>
		<Card class="stat-card">
			<div class="stat">
				<span class="stat-value">{data.stats.byStatus.closed}</span>
				<span class="stat-label">Resolved</span>
			</div>
		</Card>
	</div>

	<!-- Filters -->
	<div class="filters">
		<select bind:value={filterStatus} class="filter-select">
			<option value="">All Status</option>
			<option value="open">Open</option>
			<option value="in_review">In Review</option>
			<option value="closed">Closed</option>
		</select>
	</div>

	<!-- Incidents List -->
	<section class="section">
		{#if filteredIncidents.length > 0}
			<div class="incidents-list">
				{#each filteredIncidents as incident}
					<Card class="incident-card {incident.status}">
						<div class="incident-header">
							<span class="incident-icon">{getSeverityIcon(incident.incidentType)}</span>
							<div class="incident-meta">
								<h3>{getIncidentTypeLabel(incident.incidentType)}</h3>
								<span class="incident-location">{incident.location}</span>
							</div>
							<Badge variant={getStatusColor(incident.status)}>
								{incident.status.replace('_', ' ')}
							</Badge>
						</div>

						<div class="incident-body">
							<p class="incident-description">{incident.description}</p>
							
							<div class="incident-details">
								<span class="detail">
									<strong>Occurred:</strong> {formatDateTime(incident.occurredAt)}
								</span>
								{#if incident.medicalEvaluationNeeded}
									<Badge variant="danger">Med Eval Needed</Badge>
								{/if}
								{#if incident.supervisorNotified}
									<span class="detail supervisor-notified">✓ Supervisor Notified</span>
								{/if}
							</div>

							{#if incident.immediateActionsTaken}
								<div class="actions-taken">
									<strong>Immediate Actions:</strong>
									<p>{incident.immediateActionsTaken}</p>
								</div>
							{/if}

							{#if incident.status === 'closed' && incident.rootCauseSummary}
								<div class="resolution">
									<strong>Root Cause:</strong>
									<p>{incident.rootCauseSummary}</p>
									{#if incident.correctiveActions}
										<strong>Corrective Actions:</strong>
										<p>{incident.correctiveActions}</p>
									{/if}
								</div>
							{/if}
						</div>

						<div class="incident-footer">
							<span class="reported-at">
								Reported: {formatDateTime(incident.createdAt)}
							</span>
							<div class="incident-actions">
								<Button 
									size="small" 
									variant="secondary"
									href="/app/operations/incidents/{incident.id}"
								>
									View Details
								</Button>
								{#if incident.status !== 'closed' && data.permissions.canReportIncidents}
									<form method="POST" action="?/updateStatus" style="display: inline;">
										<input type="hidden" name="incidentId" value={incident.id} />
										<input type="hidden" name="status" value={incident.status === 'open' ? 'in_review' : 'closed'} />
										<Button type="submit" size="small">
											{incident.status === 'open' ? 'Start Review' : 'Close'}
										</Button>
									</form>
								{/if}
							</div>
						</div>
					</Card>
				{/each}
			</div>
		{:else}
			<Card class="empty-card">
				<p>No incidents reported{filterStatus ? ` with status "${filterStatus}"` : ''}.</p>
			</Card>
		{/if}
	</section>
</div>

<!-- New Incident Modal -->
{#if showNewModal}
	<Modal title="Report Incident" onclose={() => showNewModal = false} size="large">
		<form method="POST" action="?/createIncident">
			<div class="form-row">
				<div class="form-group">
					<label for="incidentType">Incident Type *</label>
					<select name="incidentType" required>
						<option value="">Select type...</option>
						<option value="hd_spill">☣️ Hazardous Drug Spill</option>
						<option value="exposure">🧪 Chemical Exposure</option>
						<option value="needle_stick">💉 Needle Stick / Sharps Injury</option>
						<option value="med_error_near_miss">⚠️ Medication Error / Near Miss</option>
						<option value="other">📋 Other Safety Incident</option>
					</select>
				</div>
				<div class="form-group">
					<label for="occurredAt">When did it occur? *</label>
					<input type="datetime-local" name="occurredAt" required />
				</div>
			</div>

			<div class="form-group">
				<label for="location">Location *</label>
				<Input name="location" required placeholder="e.g., Infusion Suite A, HD Prep Room" />
			</div>

			<div class="form-group">
				<label for="description">Description *</label>
				<Textarea 
					name="description" 
					required 
					placeholder="Describe what happened in detail..."
					rows={4}
				/>
			</div>

			<div class="form-group">
				<label for="immediateActionsTaken">Immediate Actions Taken</label>
				<Textarea 
					name="immediateActionsTaken" 
					placeholder="What was done immediately after the incident?"
					rows={3}
				/>
			</div>

			<div class="form-row checkboxes">
				<div class="form-group">
					<Checkbox name="medicalEvaluationNeeded" value="true">
						Medical Evaluation Needed
					</Checkbox>
				</div>
				<div class="form-group">
					<Checkbox name="supervisorNotified" value="true" checked>
						Supervisor Has Been Notified
					</Checkbox>
				</div>
			</div>

			<div class="modal-actions">
				<Button type="button" variant="secondary" onclick={() => showNewModal = false}>
					Cancel
				</Button>
				<Button type="submit">Submit Report</Button>
			</div>
		</form>
	</Modal>
{/if}

<style>
	.incidents-page {
		max-width: 1000px;
		margin: 0 auto;
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 2rem;
	}

	h1 {
		font-size: 1.75rem;
		font-weight: 700;
		color: #0f172a;
		margin: 0;
	}

	.subtitle {
		color: #64748b;
		margin: 0.5rem 0 0 0;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	:global(.stat-card) {
		text-align: center;
	}

	:global(.stat-card.danger) {
		border-left: 4px solid #ef4444;
	}

	:global(.stat-card.warning) {
		border-left: 4px solid #f59e0b;
	}

	.stat {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.stat-value {
		font-size: 2rem;
		font-weight: 700;
		color: #0f172a;
	}

	.stat-label {
		font-size: 0.85rem;
		color: #64748b;
	}

	.filters {
		margin-bottom: 1.5rem;
	}

	.filter-select {
		padding: 0.5rem 1rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.incidents-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	:global(.incident-card) {
		border-left: 4px solid #e2e8f0;
	}

	:global(.incident-card.open) {
		border-left-color: #ef4444;
	}

	:global(.incident-card.in_review) {
		border-left-color: #f59e0b;
	}

	:global(.incident-card.closed) {
		border-left-color: #10b981;
	}

	.incident-header {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.incident-icon {
		font-size: 2rem;
	}

	.incident-meta {
		flex: 1;
	}

	.incident-meta h3 {
		font-size: 1.1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0;
	}

	.incident-location {
		font-size: 0.9rem;
		color: #64748b;
	}

	.incident-body {
		margin-bottom: 1rem;
	}

	.incident-description {
		color: #374151;
		margin: 0 0 1rem 0;
		line-height: 1.5;
	}

	.incident-details {
		display: flex;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
		font-size: 0.9rem;
	}

	.detail {
		color: #64748b;
	}

	.supervisor-notified {
		color: #059669;
	}

	.actions-taken,
	.resolution {
		margin-top: 1rem;
		padding: 0.75rem;
		background: #f8fafc;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.actions-taken strong,
	.resolution strong {
		color: #64748b;
		font-size: 0.85rem;
	}

	.actions-taken p,
	.resolution p {
		margin: 0.25rem 0 0.5rem 0;
		color: #374151;
	}

	.incident-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: 1rem;
		border-top: 1px solid #e2e8f0;
	}

	.reported-at {
		font-size: 0.8rem;
		color: #94a3b8;
	}

	.incident-actions {
		display: flex;
		gap: 0.5rem;
	}

	:global(.empty-card) {
		text-align: center;
		padding: 2rem;
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	.form-row.checkboxes {
		margin-top: 0.5rem;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-group label {
		display: block;
		font-weight: 500;
		color: #374151;
		margin-bottom: 0.5rem;
	}

	.form-group select,
	.form-group input[type="datetime-local"] {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.modal-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.75rem;
		margin-top: 1.5rem;
	}

	@media (max-width: 768px) {
		.page-header {
			flex-direction: column;
			gap: 1rem;
		}

		.stats-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.form-row {
			grid-template-columns: 1fr;
		}

		.incident-footer {
			flex-direction: column;
			gap: 1rem;
			align-items: flex-start;
		}
	}
</style>

