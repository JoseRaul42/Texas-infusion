<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Button from '$lib/components/Button.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import type { PageData, ActionData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let startDate = $state('');
	let endDate = $state('');
	let includeReceivingLogs = $state(true);
	let includeExcursions = $state(true);
	let includeWasteManifests = $state(true);
	let includeIncidents = $state(true);
	let includeTrainingAttestations = $state(true);

	// Set default dates
	$effect(() => {
		const now = new Date();
		const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
		endDate = now.toISOString().split('T')[0];
		startDate = thirtyDaysAgo.toISOString().split('T')[0];
	});
</script>

<svelte:head>
	<title>Reports & Audits | Operations</title>
</svelte:head>

<div class="reports-page">
	<header class="page-header">
		<div>
			<h1>Reports & Audits</h1>
			<p class="subtitle">Generate compliance reports and audit documentation</p>
		</div>
	</header>

	<div class="reports-grid">
		<!-- Audit Packet Generator -->
		<Card class="report-card main">
			<div class="card-header">
				<span class="card-icon">📋</span>
				<h2>Audit Packet Generator</h2>
			</div>
			<p class="card-desc">
				Generate a comprehensive compliance audit packet with receiving logs, temperature excursions, 
				waste manifests, incident reports, and training attestations.
			</p>

			<form method="POST" action="?/generateAuditPacket" target="_blank">
				<div class="form-row">
					<div class="form-group">
						<label for="startDate">Start Date *</label>
						<input type="date" name="startDate" bind:value={startDate} required />
					</div>
					<div class="form-group">
						<label for="endDate">End Date *</label>
						<input type="date" name="endDate" bind:value={endDate} required />
					</div>
				</div>

				<div class="form-group">
					<label>Include in Report:</label>
					<div class="checkbox-grid">
						<Checkbox name="includeReceivingLogs" value="true" checked={includeReceivingLogs}>
							Receiving Logs
						</Checkbox>
						<Checkbox name="includeExcursions" value="true" checked={includeExcursions}>
							Temperature Excursions
						</Checkbox>
						<Checkbox name="includeWasteManifests" value="true" checked={includeWasteManifests}>
							Waste Manifests
						</Checkbox>
						<Checkbox name="includeIncidents" value="true" checked={includeIncidents}>
							Incident Reports
						</Checkbox>
						<Checkbox name="includeTrainingAttestations" value="true" checked={includeTrainingAttestations}>
							HD Training Attestations
						</Checkbox>
					</div>
				</div>

				<div class="form-actions">
					<Button type="submit">
						Generate Audit Packet (HTML)
					</Button>
				</div>
			</form>
		</Card>

		<!-- Quick Exports -->
		<div class="quick-exports">
			<Card class="export-card">
				<div class="card-header">
					<span class="card-icon">📦</span>
					<h3>Receiving Logs CSV</h3>
				</div>
				<p>Export receiving log data in CSV format</p>
				<form method="POST" action="?/exportReceivingCSV">
					<div class="form-row compact">
						<input type="date" name="startDate" required />
						<input type="date" name="endDate" required />
					</div>
					<Button type="submit" variant="secondary" size="small">
						Export CSV
					</Button>
				</form>
			</Card>

			<Card class="export-card">
				<div class="card-header">
					<span class="card-icon">🌡️</span>
					<h3>Temperature Logs CSV</h3>
				</div>
				<p>Export temperature log data for a storage unit</p>
				<form method="POST" action="?/exportTempCSV">
					<div class="form-group">
						<select name="storageUnitId" required>
							<option value="">Select unit...</option>
							{#each data.storageUnits as unit}
								<option value={unit.id}>{unit.name}</option>
							{/each}
						</select>
					</div>
					<div class="form-row compact">
						<input type="date" name="startDate" required />
						<input type="date" name="endDate" required />
					</div>
					<Button type="submit" variant="secondary" size="small">
						Export CSV
					</Button>
				</form>
			</Card>
		</div>
	</div>

	<!-- Report Templates -->
	<section class="section">
		<h2>Common Reports</h2>
		<div class="templates-grid">
			<a href="/app/operations/reports/monthly-summary" class="template-card">
				<span class="template-icon">📊</span>
				<div class="template-info">
					<h4>Monthly Summary</h4>
					<p>Overview of all operations activity for the month</p>
				</div>
			</a>

			<a href="/app/operations/reports/temp-compliance" class="template-card">
				<span class="template-icon">🌡️</span>
				<div class="template-info">
					<h4>Temperature Compliance</h4>
					<p>Storage unit compliance and excursion history</p>
				</div>
			</a>

			<a href="/app/operations/reports/hd-training" class="template-card">
				<span class="template-icon">📚</span>
				<div class="template-info">
					<h4>HD Training Status</h4>
					<p>Staff training completions and expirations</p>
				</div>
			</a>

			<a href="/app/operations/reports/waste-tracking" class="template-card">
				<span class="template-icon">🗑️</span>
				<div class="template-info">
					<h4>Waste Tracking Report</h4>
					<p>Container tracking and manifest history</p>
				</div>
			</a>

			<a href="/app/operations/reports/incident-summary" class="template-card">
				<span class="template-icon">🚨</span>
				<div class="template-info">
					<h4>Incident Summary</h4>
					<p>All incidents with root cause analysis</p>
				</div>
			</a>

			<a href="/app/operations/reports/pharmacy-activity" class="template-card">
				<span class="template-icon">💊</span>
				<div class="template-info">
					<h4>Pharmacy Activity</h4>
					<p>PO history and receiving summary by partner</p>
				</div>
			</a>
		</div>
	</section>

	<!-- Audit Trail -->
	<section class="section">
		<div class="section-header">
			<h2>Recent Audit Activity</h2>
			<a href="/app/admin/audit" class="view-all">View Full Audit Log →</a>
		</div>
		<Card>
			<p class="info-text">
				All create, update, and delete operations in the Operations module are automatically 
				logged with timestamps, user IDs, and change details. Access the full audit log 
				from the Admin portal.
			</p>
		</Card>
	</section>
</div>

<style>
	.reports-page {
		max-width: 1200px;
		margin: 0 auto;
	}

	.page-header {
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

	.reports-grid {
		display: grid;
		grid-template-columns: 2fr 1fr;
		gap: 1.5rem;
		margin-bottom: 2.5rem;
	}

	:global(.report-card.main) {
		grid-row: span 2;
	}

	.card-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;
	}

	.card-icon {
		font-size: 1.5rem;
	}

	.card-header h2,
	.card-header h3 {
		font-size: 1.1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0;
	}

	.card-desc {
		color: #64748b;
		margin: 0 0 1.5rem 0;
		line-height: 1.5;
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.form-row.compact {
		gap: 0.5rem;
		margin-bottom: 0.75rem;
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

	.form-group input[type="date"],
	.form-group select {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.checkbox-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.75rem;
		margin-top: 0.5rem;
	}

	.form-actions {
		margin-top: 1.5rem;
	}

	.quick-exports {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	:global(.export-card) p {
		font-size: 0.85rem;
		color: #64748b;
		margin: 0 0 1rem 0;
	}

	.section {
		margin-bottom: 2.5rem;
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}

	.section h2 {
		font-size: 1.25rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 1rem 0;
	}

	.section-header h2 {
		margin: 0;
	}

	.view-all {
		font-size: 0.9rem;
		color: #0ea5e9;
		text-decoration: none;
	}

	.templates-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1rem;
	}

	.template-card {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		padding: 1.25rem;
		background: white;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		text-decoration: none;
		transition: all 0.2s ease;
	}

	.template-card:hover {
		border-color: #0ea5e9;
		box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15);
	}

	.template-icon {
		font-size: 2rem;
	}

	.template-info h4 {
		font-size: 1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 0.25rem 0;
	}

	.template-info p {
		font-size: 0.85rem;
		color: #64748b;
		margin: 0;
	}

	.info-text {
		color: #64748b;
		font-size: 0.95rem;
		margin: 0;
		line-height: 1.5;
	}

	@media (max-width: 768px) {
		.reports-grid {
			grid-template-columns: 1fr;
		}

		.checkbox-grid {
			grid-template-columns: 1fr;
		}

		.form-row {
			grid-template-columns: 1fr;
		}
	}
</style>

