<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function formatDate(date: Date | string) {
		return new Date(date).toLocaleDateString();
	}

	function formatDateTime(date: Date | string) {
		return new Date(date).toLocaleString();
	}

	function getConditionColor(condition: string) {
		switch (condition) {
			case 'ok': return 'success';
			case 'damaged': return 'danger';
			case 'temp_suspect': return 'warning';
			default: return 'secondary';
		}
	}
</script>

<svelte:head>
	<title>Receiving Logs | Operations</title>
</svelte:head>

<div class="receiving-page">
	<header class="page-header">
		<div>
			<h1>Receiving Logs</h1>
			<p class="subtitle">Document chain-of-custody for all incoming shipments</p>
		</div>
		<div class="header-actions">
			{#if data.permissions.canReceive}
				<Button href="/app/operations/receiving/new">
					Log New Receiving
				</Button>
			{/if}
		</div>
	</header>

	<!-- Stats -->
	<div class="stats-grid">
		<Card class="stat-card">
			<div class="stat">
				<span class="stat-value">{data.stats.total}</span>
				<span class="stat-label">Total Logs</span>
			</div>
		</Card>
		<Card class="stat-card">
			<div class="stat">
				<span class="stat-value">{data.stats.thisWeek}</span>
				<span class="stat-label">This Week</span>
			</div>
		</Card>
		<Card class="stat-card {data.stats.pendingPutAway > 0 ? 'warning' : ''}">
			<div class="stat">
				<span class="stat-value">{data.stats.pendingPutAway}</span>
				<span class="stat-label">Pending Put-Away</span>
			</div>
		</Card>
		<Card class="stat-card {data.stats.issues > 0 ? 'danger' : ''}">
			<div class="stat">
				<span class="stat-value">{data.stats.issues}</span>
				<span class="stat-label">With Issues</span>
			</div>
		</Card>
	</div>

	<!-- Receiving Logs Table -->
	<section class="section">
		<div class="section-header">
			<h2>Recent Receiving Logs</h2>
			<div class="filters">
				<select class="filter-select">
					<option value="">All Partners</option>
					{#each data.partners as partner}
						<option value={partner.id}>{partner.name}</option>
					{/each}
				</select>
			</div>
		</div>

		{#if data.logs.length > 0}
			<div class="logs-table-wrapper">
				<table class="logs-table">
					<thead>
						<tr>
							<th>Received</th>
							<th>Pharmacy</th>
							<th>Carrier</th>
							<th>Tracking</th>
							<th>Condition</th>
							<th>Seal</th>
							<th>Items</th>
							<th>Actions</th>
						</tr>
					</thead>
					<tbody>
						{#each data.logs as log}
							{@const partner = data.partners.find(p => p.id === log.pharmacyPartnerId)}
							{@const items = data.itemsByLog[log.id] || []}
							{@const pendingItems = items.filter(i => !i.putAwayCompletedAt)}
							<tr>
								<td>{formatDateTime(log.receivedAt)}</td>
								<td>{partner?.name || 'Unknown'}</td>
								<td>{log.carrier || '--'}</td>
								<td class="tracking">{log.trackingNumber || '--'}</td>
								<td>
									<Badge variant={getConditionColor(log.conditionOnArrival)}>
										{log.conditionOnArrival}
									</Badge>
								</td>
								<td>
									{#if log.tamperSealIntact}
										<span class="seal-ok">✓ Intact</span>
									{:else}
										<span class="seal-bad">⚠ Broken</span>
									{/if}
								</td>
								<td>
									<span class="items-count">
										{items.length} items
										{#if pendingItems.length > 0}
											<Badge variant="warning" class="pending-badge">
												{pendingItems.length} pending
											</Badge>
										{/if}
									</span>
								</td>
								<td>
									<div class="row-actions">
										<Button 
											size="small" 
											variant="secondary"
											href="/app/operations/receiving/{log.id}"
										>
											View
										</Button>
										{#if pendingItems.length > 0 && data.permissions.canReceive}
											<Button 
												size="small"
												href="/app/operations/receiving/{log.id}/put-away"
											>
												Put Away
											</Button>
										{/if}
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<Card class="empty-card">
				<p>No receiving logs recorded yet.</p>
				{#if data.permissions.canReceive}
					<Button href="/app/operations/receiving/new">
						Log Your First Receiving
					</Button>
				{/if}
			</Card>
		{/if}
	</section>

	<!-- Export Section -->
	{#if data.permissions.canExport}
		<section class="section">
			<h2>Export</h2>
			<Card>
				<form method="POST" action="?/exportCSV" class="export-form">
					<div class="export-row">
						<div class="form-group">
							<label for="startDate">Start Date</label>
							<input type="date" name="startDate" required />
						</div>
						<div class="form-group">
							<label for="endDate">End Date</label>
							<input type="date" name="endDate" required />
						</div>
						<Button type="submit" variant="secondary">
							Export CSV
						</Button>
					</div>
				</form>
			</Card>
		</section>
	{/if}
</div>

<style>
	.receiving-page {
		max-width: 1200px;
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
		margin-bottom: 2rem;
	}

	:global(.stat-card) {
		text-align: center;
	}

	:global(.stat-card.warning) {
		border-left: 4px solid #f59e0b;
	}

	:global(.stat-card.danger) {
		border-left: 4px solid #ef4444;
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
		margin: 0;
	}

	.filter-select {
		padding: 0.5rem 1rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.logs-table-wrapper {
		overflow-x: auto;
	}

	.logs-table {
		width: 100%;
		border-collapse: collapse;
		background: white;
		border-radius: 8px;
		overflow: hidden;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.logs-table th,
	.logs-table td {
		padding: 0.75rem 1rem;
		text-align: left;
		border-bottom: 1px solid #e2e8f0;
	}

	.logs-table th {
		background: #f1f5f9;
		font-weight: 600;
		font-size: 0.85rem;
		color: #475569;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.logs-table td {
		font-size: 0.9rem;
	}

	.tracking {
		font-family: monospace;
		font-size: 0.85rem;
	}

	.seal-ok {
		color: #059669;
	}

	.seal-bad {
		color: #ef4444;
		font-weight: 600;
	}

	.items-count {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	:global(.pending-badge) {
		font-size: 0.7rem;
	}

	.row-actions {
		display: flex;
		gap: 0.5rem;
	}

	:global(.empty-card) {
		text-align: center;
		padding: 2rem;
	}

	.export-form {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
	}

	.export-row {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.form-group label {
		font-weight: 500;
		color: #374151;
		font-size: 0.9rem;
	}

	.form-group input {
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
	}

	@media (max-width: 768px) {
		.page-header {
			flex-direction: column;
			gap: 1rem;
		}

		.stats-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.export-row {
			flex-direction: column;
			align-items: stretch;
		}
	}
</style>

