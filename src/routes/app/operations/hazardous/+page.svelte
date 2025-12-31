<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function formatDate(date: Date | string) {
		return new Date(date).toLocaleDateString();
	}

	function getModuleLabel(module: string) {
		const labels: Record<string, string> = {
			'hd_overview': 'HD Overview',
			'ppe': 'PPE Training',
			'cstd': 'CSTD Usage',
			'spill_response': 'Spill Response',
			'waste_segregation': 'Waste Segregation'
		};
		return labels[module] || module;
	}

	function isExpiringSoon(expiresAt: Date | string | undefined) {
		if (!expiresAt) return false;
		const thirtyDaysFromNow = new Date();
		thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
		return new Date(expiresAt) <= thirtyDaysFromNow;
	}

	function isExpired(expiresAt: Date | string | undefined) {
		if (!expiresAt) return false;
		return new Date(expiresAt) < new Date();
	}
</script>

<svelte:head>
	<title>Hazardous Drug Handling | Operations</title>
</svelte:head>

<div class="hd-page">
	<header class="page-header">
		<div>
			<h1>Hazardous Drug Handling</h1>
			<p class="subtitle">Manage HD inventory, training, and cleaning logs</p>
		</div>
		<div class="header-actions">
			{#if data.permissions.canAccessHazardous}
				<Button href="/app/operations/hazardous/inventory">
					View Inventory
				</Button>
				<Button variant="secondary" href="/app/operations/hazardous/cleaning/new">
					Log Cleaning
				</Button>
			{/if}
		</div>
	</header>

	<!-- HD Access Check -->
	{#if !data.hdAccess.hasAccess}
		<Card class="access-warning">
			<div class="warning-content">
				<span class="warning-icon">⚠️</span>
				<div>
					<h3>HD Training Required</h3>
					<p>You must complete the following training modules before accessing hazardous drug areas:</p>
					<ul>
						{#each data.hdAccess.missingModules as module}
							<li>{getModuleLabel(module)}</li>
						{/each}
					</ul>
				</div>
			</div>
		</Card>
	{/if}

	<!-- Stats -->
	<div class="stats-grid">
		<Card class="stat-card">
			<div class="stat">
				<span class="stat-icon">💊</span>
				<span class="stat-value">{data.dashboard.inventoryCount}</span>
				<span class="stat-label">HD Items in Inventory</span>
			</div>
		</Card>
		<Card class="stat-card {data.dashboard.expiringItems.length > 0 ? 'warning' : ''}">
			<div class="stat">
				<span class="stat-icon">⏰</span>
				<span class="stat-value">{data.dashboard.expiringItems.length}</span>
				<span class="stat-label">Items Expiring Soon</span>
			</div>
		</Card>
		<Card class="stat-card {data.dashboard.expiringTraining.length > 0 ? 'danger' : ''}">
			<div class="stat">
				<span class="stat-icon">📚</span>
				<span class="stat-value">{data.dashboard.expiringTraining.length}</span>
				<span class="stat-label">Training Expiring</span>
			</div>
		</Card>
		<Card class="stat-card">
			<div class="stat">
				<span class="stat-icon">🧹</span>
				<span class="stat-value">{data.dashboard.recentCleaningLogs.length}</span>
				<span class="stat-label">Cleanings (7 days)</span>
			</div>
		</Card>
	</div>

	<!-- Training Status -->
	<section class="section">
		<div class="section-header">
			<h2>Your Training Status</h2>
			<Button variant="secondary" size="small" href="/app/operations/hazardous/training">
				Manage Training
			</Button>
		</div>

		<div class="training-grid">
			{#each data.trainingModules as module}
				{@const attestation = data.userTraining.find(t => t.module === module.value)}
				{@const expired = attestation ? isExpired(attestation.expiresAt) : false}
				{@const expiring = attestation ? isExpiringSoon(attestation.expiresAt) : false}
				
				<Card class="training-card {expired ? 'expired' : expiring ? 'expiring' : attestation ? 'completed' : 'pending'}">
					<div class="training-header">
						<h4>{module.label}</h4>
						{#if attestation}
							{#if expired}
								<Badge variant="danger">Expired</Badge>
							{:else if expiring}
								<Badge variant="warning">Expiring Soon</Badge>
							{:else}
								<Badge variant="success">Complete</Badge>
							{/if}
						{:else}
							<Badge variant="secondary">Not Started</Badge>
						{/if}
					</div>
					<p class="training-desc">{module.description}</p>
					{#if attestation}
						<div class="training-dates">
							<span>Completed: {formatDate(attestation.completedAt)}</span>
							{#if attestation.expiresAt}
								<span>Expires: {formatDate(attestation.expiresAt)}</span>
							{/if}
						</div>
					{/if}
				</Card>
			{/each}
		</div>
	</section>

	<!-- Expiring Items Alert -->
	{#if data.dashboard.expiringItems.length > 0}
		<section class="section">
			<h2>⚠️ Items Expiring Within 30 Days</h2>
			<div class="items-table-wrapper">
				<table class="items-table">
					<thead>
						<tr>
							<th>Item</th>
							<th>NDC</th>
							<th>Lot</th>
							<th>Qty</th>
							<th>Expires</th>
						</tr>
					</thead>
					<tbody>
						{#each data.dashboard.expiringItems as item}
							<tr>
								<td>{item.itemName}</td>
								<td>{item.ndc || '--'}</td>
								<td>{item.lot || '--'}</td>
								<td>{item.quantityOnHand} {item.unit}</td>
								<td class="expires">
									{item.expirationDate ? formatDate(item.expirationDate) : '--'}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/if}

	<!-- Recent Cleaning Logs -->
	<section class="section">
		<div class="section-header">
			<h2>Recent Cleaning Logs</h2>
			<a href="/app/operations/hazardous/cleaning" class="view-all">View All →</a>
		</div>

		{#if data.dashboard.recentCleaningLogs.length > 0}
			<div class="cleaning-list">
				{#each data.dashboard.recentCleaningLogs as log}
					<Card class="cleaning-card">
						<div class="cleaning-header">
							<span class="cleaning-area">{log.areaName}</span>
							<span class="cleaning-date">{formatDate(log.cleanedAt)}</span>
						</div>
						<div class="cleaning-details">
							<span>Agent: {log.agentUsed}</span>
							{#if log.checklistCompleted}
								<Badge variant="success">Checklist ✓</Badge>
							{:else}
								<Badge variant="warning">Checklist Incomplete</Badge>
							{/if}
						</div>
						{#if log.notes}
							<p class="cleaning-notes">{log.notes}</p>
						{/if}
					</Card>
				{/each}
			</div>
		{:else}
			<p class="empty-state">No cleaning logs in the past 7 days</p>
		{/if}
	</section>

	<!-- Safety Resources -->
	<section class="section">
		<h2>Safety Resources</h2>
		<div class="resources-grid">
			<a href="/documents/hd-handling-guide.pdf" class="resource-card">
				<span class="resource-icon">📄</span>
				<span>HD Handling Guide</span>
			</a>
			<a href="/documents/ppe-requirements.pdf" class="resource-card">
				<span class="resource-icon">🥽</span>
				<span>PPE Requirements</span>
			</a>
			<a href="/documents/spill-procedure.pdf" class="resource-card">
				<span class="resource-icon">🧹</span>
				<span>Spill Procedure</span>
			</a>
			<a href="/documents/niosh-list.pdf" class="resource-card">
				<span class="resource-icon">📋</span>
				<span>NIOSH Drug List</span>
			</a>
		</div>
	</section>
</div>

<style>
	.hd-page {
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

	.header-actions {
		display: flex;
		gap: 0.75rem;
	}

	:global(.access-warning) {
		background: linear-gradient(to right, #fef3c7, white);
		border: 1px solid #f59e0b;
		margin-bottom: 2rem;
	}

	.warning-content {
		display: flex;
		gap: 1rem;
	}

	.warning-icon {
		font-size: 2rem;
	}

	.warning-content h3 {
		margin: 0 0 0.5rem 0;
		color: #92400e;
	}

	.warning-content p {
		margin: 0;
		color: #92400e;
	}

	.warning-content ul {
		margin: 0.5rem 0 0 0;
		padding-left: 1.5rem;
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
		align-items: center;
		gap: 0.25rem;
	}

	.stat-icon {
		font-size: 1.5rem;
		margin-bottom: 0.25rem;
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

	.training-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1rem;
	}

	:global(.training-card) {
		border-left: 4px solid #e2e8f0;
	}

	:global(.training-card.completed) {
		border-left-color: #10b981;
	}

	:global(.training-card.expiring) {
		border-left-color: #f59e0b;
	}

	:global(.training-card.expired) {
		border-left-color: #ef4444;
		background: linear-gradient(to right, #fef2f2, white);
	}

	:global(.training-card.pending) {
		border-left-color: #94a3b8;
	}

	.training-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 0.5rem;
	}

	.training-header h4 {
		font-size: 1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0;
	}

	.training-desc {
		font-size: 0.85rem;
		color: #64748b;
		margin: 0 0 0.75rem 0;
	}

	.training-dates {
		font-size: 0.8rem;
		color: #64748b;
		display: flex;
		gap: 1rem;
	}

	.items-table-wrapper {
		overflow-x: auto;
	}

	.items-table {
		width: 100%;
		border-collapse: collapse;
		background: white;
		border-radius: 8px;
		overflow: hidden;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.items-table th,
	.items-table td {
		padding: 0.75rem 1rem;
		text-align: left;
		border-bottom: 1px solid #e2e8f0;
	}

	.items-table th {
		background: #f1f5f9;
		font-weight: 600;
		font-size: 0.85rem;
		color: #475569;
	}

	.expires {
		color: #f59e0b;
		font-weight: 500;
	}

	.cleaning-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.cleaning-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.cleaning-area {
		font-weight: 600;
		color: #1e293b;
	}

	.cleaning-date {
		font-size: 0.85rem;
		color: #64748b;
	}

	.cleaning-details {
		display: flex;
		align-items: center;
		gap: 1rem;
		font-size: 0.9rem;
		color: #64748b;
	}

	.cleaning-notes {
		font-size: 0.85rem;
		color: #64748b;
		margin: 0.75rem 0 0 0;
		font-style: italic;
	}

	.empty-state {
		color: #94a3b8;
		font-style: italic;
		text-align: center;
		padding: 2rem;
	}

	.resources-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 1rem;
	}

	.resource-card {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem;
		background: white;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		text-decoration: none;
		color: #1e293b;
		transition: all 0.2s ease;
	}

	.resource-card:hover {
		border-color: #0ea5e9;
		box-shadow: 0 2px 8px rgba(14, 165, 233, 0.15);
	}

	.resource-icon {
		font-size: 1.5rem;
	}

	@media (max-width: 768px) {
		.page-header {
			flex-direction: column;
			gap: 1rem;
		}

		.stats-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.header-actions {
			width: 100%;
			flex-direction: column;
		}
	}
</style>

