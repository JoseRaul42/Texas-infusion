<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Operations Dashboard | Eshu Infusion</title>
</svelte:head>

<div class="dashboard">
	<header class="dashboard-header">
		<div>
			<h1>Operations Dashboard</h1>
			<p class="subtitle">Ambulatory Infusion Center Compliance & Operations</p>
		</div>
		<div class="header-actions">
			<Button href="/app/operations/reports" variant="secondary">
				Generate Audit Report
			</Button>
		</div>
	</header>

	<!-- Key Metrics -->
	<div class="metrics-grid">
		<Card class="metric-card {data.stats.activeAlerts > 0 ? 'alert' : ''}">
			<div class="metric">
				<div class="metric-icon">🔔</div>
				<div class="metric-content">
					<span class="metric-value">{data.stats.activeAlerts}</span>
					<span class="metric-label">Active Alerts</span>
				</div>
			</div>
		</Card>

		<Card class="metric-card {data.stats.tempExcursions > 0 ? 'danger' : ''}">
			<div class="metric">
				<div class="metric-icon">🌡️</div>
				<div class="metric-content">
					<span class="metric-value">{data.stats.tempExcursions}</span>
					<span class="metric-label">Temp Excursions</span>
				</div>
			</div>
		</Card>

		<Card class="metric-card">
			<div class="metric">
				<div class="metric-icon">📦</div>
				<div class="metric-content">
					<span class="metric-value">{data.stats.pendingReceiving}</span>
					<span class="metric-label">Pending Receiving</span>
				</div>
			</div>
		</Card>

		<Card class="metric-card {data.stats.openIncidents > 0 ? 'warning' : ''}">
			<div class="metric">
				<div class="metric-icon">🚨</div>
				<div class="metric-content">
					<span class="metric-value">{data.stats.openIncidents}</span>
					<span class="metric-label">Open Incidents</span>
				</div>
			</div>
		</Card>

		<Card class="metric-card {data.stats.overduePickups > 0 ? 'warning' : ''}">
			<div class="metric">
				<div class="metric-icon">🗑️</div>
				<div class="metric-content">
					<span class="metric-value">{data.stats.overduePickups}</span>
					<span class="metric-label">Overdue Pickups</span>
				</div>
			</div>
		</Card>

		<Card class="metric-card {data.stats.expiringHDTraining > 0 ? 'info' : ''}">
			<div class="metric">
				<div class="metric-icon">📚</div>
				<div class="metric-content">
					<span class="metric-value">{data.stats.expiringHDTraining}</span>
					<span class="metric-label">Expiring HD Training</span>
				</div>
			</div>
		</Card>
	</div>

	<!-- Alerts Section -->
	{#if data.alerts && data.alerts.length > 0}
		<section class="section">
			<div class="section-header">
				<h2>Active Compliance Alerts</h2>
				<a href="/app/operations/alerts" class="view-all">View All →</a>
			</div>
			<div class="alerts-list">
				{#each data.alerts.slice(0, 5) as alert}
					<Card class="alert-card {alert.severity}">
						<div class="alert-content">
							<div class="alert-header">
								<Badge variant={alert.severity === 'critical' ? 'danger' : alert.severity === 'high' ? 'warning' : 'primary'}>
									{alert.severity}
								</Badge>
								<span class="alert-type">{alert.alertType.replace(/_/g, ' ')}</span>
								<span class="alert-time">
									{new Date(alert.createdAt).toLocaleString()}
								</span>
							</div>
							<h3 class="alert-title">{alert.title}</h3>
							<p class="alert-description">{alert.description}</p>
							<div class="alert-actions">
								<form method="POST" action="?/acknowledgeAlert">
									<input type="hidden" name="alertId" value={alert.id} />
									<Button type="submit" variant="secondary" size="small">
										Acknowledge
									</Button>
								</form>
							</div>
						</div>
					</Card>
				{/each}
			</div>
		</section>
	{/if}

	<!-- Quick Actions -->
	<section class="section">
		<h2>Quick Actions</h2>
		<div class="actions-grid">
			{#if data.permissions.canReceive}
				<a href="/app/operations/receiving/new" class="action-card">
					<span class="action-icon">📦</span>
					<span class="action-label">Log Receiving</span>
				</a>
			{/if}

			{#if data.permissions.canManageStorage}
				<a href="/app/operations/storage/log-temp" class="action-card">
					<span class="action-icon">🌡️</span>
					<span class="action-label">Record Temperature</span>
				</a>
			{/if}

			{#if data.permissions.canReportIncidents}
				<a href="/app/operations/incidents/new" class="action-card">
					<span class="action-icon">🚨</span>
					<span class="action-label">Report Incident</span>
				</a>
			{/if}

			{#if data.permissions.canManageWaste}
				<a href="/app/operations/waste/update-container" class="action-card">
					<span class="action-icon">🗑️</span>
					<span class="action-label">Update Waste Fill</span>
				</a>
			{/if}

			{#if data.permissions.canManagePharmacy}
				<a href="/app/operations/pharmacy/orders/new" class="action-card">
					<span class="action-icon">📝</span>
					<span class="action-label">Create PO</span>
				</a>
			{/if}

			{#if data.permissions.canExport}
				<a href="/app/operations/reports/audit-packet" class="action-card">
					<span class="action-icon">📋</span>
					<span class="action-label">Audit Packet</span>
				</a>
			{/if}
		</div>
	</section>

	<!-- Recent Activity Summary -->
	<div class="two-col-grid">
		<section class="section">
			<div class="section-header">
				<h2>Recent Receiving</h2>
				<a href="/app/operations/receiving" class="view-all">View All →</a>
			</div>
			{#if data.recentReceiving && data.recentReceiving.length > 0}
				<div class="activity-list">
					{#each data.recentReceiving.slice(0, 3) as log}
						<div class="activity-item">
							<span class="activity-date">
								{new Date(log.receivedAt).toLocaleDateString()}
							</span>
							<span class="activity-detail">
								{log.carrier || 'Unknown carrier'}
								{#if log.trackingNumber}
									<span class="tracking">#{log.trackingNumber}</span>
								{/if}
							</span>
							<Badge variant={log.conditionOnArrival === 'ok' ? 'success' : 'warning'}>
								{log.conditionOnArrival}
							</Badge>
						</div>
					{/each}
				</div>
			{:else}
				<p class="empty-state">No recent receiving logs</p>
			{/if}
		</section>

		<section class="section">
			<div class="section-header">
				<h2>Storage Status</h2>
				<a href="/app/operations/storage" class="view-all">View All →</a>
			</div>
			{#if data.storageStatuses && data.storageStatuses.length > 0}
				<div class="activity-list">
					{#each data.storageStatuses.slice(0, 5) as status}
						<div class="activity-item">
							<span class="storage-name">{status.unit.name}</span>
							<span class="storage-location">{status.unit.location}</span>
							{#if status.latestTemp !== undefined}
								<span class="storage-temp" class:danger={!status.isInRange}>
									{status.latestTemp.toFixed(1)}°C
								</span>
							{:else}
								<span class="storage-temp unknown">--</span>
							{/if}
							{#if status.hasOpenExcursion}
								<Badge variant="danger">Excursion</Badge>
							{:else if status.isInRange}
								<Badge variant="success">OK</Badge>
							{:else}
								<Badge variant="warning">Out of Range</Badge>
							{/if}
						</div>
					{/each}
				</div>
			{:else}
				<p class="empty-state">No storage units configured</p>
			{/if}
		</section>
	</div>
</div>

<style>
	.dashboard {
		max-width: 1400px;
		margin: 0 auto;
	}

	.dashboard-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 2rem;
	}

	h1 {
		font-size: 2rem;
		font-weight: 700;
		color: #0f172a;
		margin: 0;
		letter-spacing: -0.02em;
	}

	.subtitle {
		color: #64748b;
		margin: 0.5rem 0 0 0;
	}

	.metrics-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}

	:global(.metric-card) {
		border-left: 4px solid #e2e8f0;
		transition: all 0.2s ease;
	}

	:global(.metric-card.alert) {
		border-left-color: #f59e0b;
		background: linear-gradient(to right, #fef3c7, white);
	}

	:global(.metric-card.danger) {
		border-left-color: #ef4444;
		background: linear-gradient(to right, #fee2e2, white);
	}

	:global(.metric-card.warning) {
		border-left-color: #f59e0b;
		background: linear-gradient(to right, #fef3c7, white);
	}

	:global(.metric-card.info) {
		border-left-color: #3b82f6;
		background: linear-gradient(to right, #dbeafe, white);
	}

	.metric {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.metric-icon {
		font-size: 2rem;
	}

	.metric-content {
		display: flex;
		flex-direction: column;
	}

	.metric-value {
		font-size: 1.75rem;
		font-weight: 700;
		color: #0f172a;
		line-height: 1;
	}

	.metric-label {
		font-size: 0.85rem;
		color: #64748b;
		margin-top: 0.25rem;
	}

	.section {
		margin-bottom: 2rem;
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
		margin: 0;
	}

	.view-all {
		font-size: 0.9rem;
		color: #0ea5e9;
		text-decoration: none;
		font-weight: 500;
	}

	.view-all:hover {
		text-decoration: underline;
	}

	.alerts-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	:global(.alert-card) {
		border-left: 4px solid #e2e8f0;
	}

	:global(.alert-card.critical) {
		border-left-color: #ef4444;
	}

	:global(.alert-card.high) {
		border-left-color: #f59e0b;
	}

	:global(.alert-card.medium) {
		border-left-color: #3b82f6;
	}

	.alert-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}

	.alert-type {
		text-transform: capitalize;
		font-size: 0.85rem;
		color: #64748b;
	}

	.alert-time {
		font-size: 0.8rem;
		color: #94a3b8;
		margin-left: auto;
	}

	.alert-title {
		font-size: 1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 0.5rem 0;
	}

	.alert-description {
		font-size: 0.9rem;
		color: #64748b;
		margin: 0;
	}

	.alert-actions {
		margin-top: 1rem;
	}

	.actions-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 1rem;
	}

	.action-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		padding: 1.5rem 1rem;
		background: white;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		text-decoration: none;
		color: #1e293b;
		transition: all 0.2s ease;
	}

	.action-card:hover {
		border-color: #0ea5e9;
		box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15);
		transform: translateY(-2px);
	}

	.action-icon {
		font-size: 2rem;
	}

	.action-label {
		font-size: 0.9rem;
		font-weight: 500;
		text-align: center;
	}

	.two-col-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
		gap: 2rem;
	}

	.activity-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.activity-item {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.75rem 1rem;
		background: white;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
	}

	.activity-date {
		font-size: 0.85rem;
		color: #64748b;
		min-width: 80px;
	}

	.activity-detail {
		flex: 1;
		font-size: 0.9rem;
		color: #1e293b;
	}

	.tracking {
		color: #64748b;
		font-size: 0.8rem;
	}

	.storage-name {
		font-weight: 500;
		color: #1e293b;
	}

	.storage-location {
		flex: 1;
		font-size: 0.85rem;
		color: #64748b;
	}

	.storage-temp {
		font-weight: 600;
		color: #059669;
		min-width: 60px;
		text-align: right;
	}

	.storage-temp.danger {
		color: #ef4444;
	}

	.storage-temp.unknown {
		color: #94a3b8;
	}

	.empty-state {
		color: #94a3b8;
		font-style: italic;
		text-align: center;
		padding: 2rem;
	}

	@media (max-width: 768px) {
		.dashboard-header {
			flex-direction: column;
			gap: 1rem;
		}

		.two-col-grid {
			grid-template-columns: 1fr;
		}

		.activity-item {
			flex-wrap: wrap;
		}
	}
</style>

