<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let showContainerModal = $state(false);
	let showPickupModal = $state(false);
	let selectedContainerId = $state('');
	let fillValue = $state(0);

	function formatDate(date: Date | string) {
		return new Date(date).toLocaleDateString();
	}

	function getWasteTypeLabel(type: string) {
		const labels: Record<string, string> = {
			'trace_chemo': 'Trace Chemotherapy',
			'rcra_hazardous': 'RCRA Hazardous',
			'sharps': 'Sharps',
			'rmw': 'Regulated Medical Waste'
		};
		return labels[type] || type;
	}

	function getWasteTypeColor(type: string) {
		switch (type) {
			case 'trace_chemo': return '#eab308';
			case 'rcra_hazardous': return '#f97316';
			case 'sharps': return '#ef4444';
			case 'rmw': return '#dc2626';
			default: return '#6b7280';
		}
	}

	function getStatusBadge(status: string) {
		switch (status) {
			case 'active': return 'success';
			case 'closed': return 'warning';
			case 'picked_up': return 'secondary';
			default: return 'secondary';
		}
	}

	function openFillModal(container: typeof data.dashboard.activeContainers[0]) {
		selectedContainerId = container.id;
		fillValue = container.currentFillEstimate || 0;
		showContainerModal = true;
	}
</script>

<svelte:head>
	<title>Waste Tracking | Operations</title>
</svelte:head>

<div class="waste-page">
	<header class="page-header">
		<div>
			<h1>Waste Tracking</h1>
			<p class="subtitle">Track waste containers, pickups, and manifests</p>
		</div>
		<div class="header-actions">
			{#if data.permissions.canManageWaste}
				<Button onclick={() => showPickupModal = true}>
					Schedule Pickup
				</Button>
				<Button variant="secondary" href="/app/operations/waste/containers/new">
					Add Container
				</Button>
			{/if}
		</div>
	</header>

	<!-- Alerts -->
	{#if data.dashboard.overduePickups.length > 0 || data.dashboard.containersNearCapacity.length > 0 || data.dashboard.missingManifestPickupIds.length > 0}
		<div class="alerts-section">
			{#if data.dashboard.overduePickups.length > 0}
				<Card class="alert-card danger">
					<span class="alert-icon">⚠️</span>
					<div class="alert-content">
						<strong>{data.dashboard.overduePickups.length} overdue pickup(s)</strong>
						<p>Schedule completion immediately</p>
					</div>
				</Card>
			{/if}
			{#if data.dashboard.containersNearCapacity.length > 0}
				<Card class="alert-card warning">
					<span class="alert-icon">📦</span>
					<div class="alert-content">
						<strong>{data.dashboard.containersNearCapacity.length} container(s) near capacity</strong>
						<p>Close and replace soon</p>
					</div>
				</Card>
			{/if}
			{#if data.dashboard.missingManifestPickupIds.length > 0}
				<Card class="alert-card warning">
					<span class="alert-icon">📄</span>
					<div class="alert-content">
						<strong>{data.dashboard.missingManifestPickupIds.length} pickup(s) missing manifests</strong>
						<p>Upload signed manifests</p>
					</div>
				</Card>
			{/if}
		</div>
	{/if}

	<!-- Active Containers -->
	<section class="section">
		<h2>Active Waste Containers</h2>
		<div class="containers-grid">
			{#each data.dashboard.activeContainers as container}
				{@const fillPct = container.currentFillEstimate || 0}
				<Card class="container-card">
					<div class="container-header">
						<div 
							class="waste-type-indicator" 
							style="background-color: {getWasteTypeColor(container.wasteType)}"
						></div>
						<div class="container-info">
							<h3>{getWasteTypeLabel(container.wasteType)}</h3>
							<span class="container-location">{container.location}</span>
						</div>
						<Badge variant={getStatusBadge(container.status)}>
							{container.status}
						</Badge>
					</div>

					<div class="fill-gauge">
						<div class="fill-bar">
							<div 
								class="fill-level" 
								class:warning={fillPct >= 75}
								class:danger={fillPct >= 90}
								style="width: {fillPct}%"
							></div>
						</div>
						<span class="fill-label">{fillPct}% Full</span>
					</div>

					<div class="container-meta">
						<span>In service since: {formatDate(container.placedInServiceAt)}</span>
					</div>

					<div class="container-actions">
						{#if data.permissions.canManageWaste}
							<Button size="small" onclick={() => openFillModal(container)}>
								Update Fill
							</Button>
							{#if container.status === 'active'}
								<form method="POST" action="?/closeContainer" style="display: inline;">
									<input type="hidden" name="containerId" value={container.id} />
									<Button type="submit" size="small" variant="secondary">
										Close Container
									</Button>
								</form>
							{/if}
						{/if}
					</div>
				</Card>
			{/each}

			{#if data.dashboard.activeContainers.length === 0}
				<Card class="empty-card">
					<p>No active waste containers.</p>
					{#if data.permissions.canManageWaste}
						<Button href="/app/operations/waste/containers/new">
							Add Container
						</Button>
					{/if}
				</Card>
			{/if}
		</div>
	</section>

	<!-- Upcoming Pickups -->
	<section class="section">
		<div class="section-header">
			<h2>Scheduled Pickups</h2>
			<a href="/app/operations/waste/pickups" class="view-all">View All →</a>
		</div>

		{#if data.dashboard.upcomingPickups.length > 0 || data.dashboard.overduePickups.length > 0}
			<div class="pickups-list">
				{#each data.dashboard.overduePickups as pickup}
					<Card class="pickup-card overdue">
						<div class="pickup-header">
							<Badge variant="danger">OVERDUE</Badge>
							<span class="pickup-vendor">{pickup.vendorName}</span>
							<span class="pickup-date">{formatDate(pickup.scheduledAt)}</span>
						</div>
						<div class="pickup-actions">
							<form method="POST" action="?/completePickup" style="display: inline;">
								<input type="hidden" name="pickupId" value={pickup.id} />
								<Button type="submit" size="small">Mark Completed</Button>
							</form>
						</div>
					</Card>
				{/each}
				{#each data.dashboard.upcomingPickups as pickup}
					<Card class="pickup-card">
						<div class="pickup-header">
							<Badge variant="primary">Scheduled</Badge>
							<span class="pickup-vendor">{pickup.vendorName}</span>
							<span class="pickup-date">{formatDate(pickup.scheduledAt)}</span>
						</div>
						{#if pickup.notes}
							<p class="pickup-notes">{pickup.notes}</p>
						{/if}
					</Card>
				{/each}
			</div>
		{:else}
			<p class="empty-state">No upcoming pickups scheduled</p>
		{/if}
	</section>

	<!-- Recent Manifests -->
	<section class="section">
		<div class="section-header">
			<h2>Recent Manifests</h2>
			<a href="/app/operations/waste/manifests" class="view-all">View All →</a>
		</div>

		{#if data.dashboard.recentManifests.length > 0}
			<div class="manifests-table-wrapper">
				<table class="manifests-table">
					<thead>
						<tr>
							<th>Manifest #</th>
							<th>Waste Type</th>
							<th>Containers</th>
							<th>Signed</th>
							<th>Date</th>
						</tr>
					</thead>
					<tbody>
						{#each data.dashboard.recentManifests as manifest}
							<tr>
								<td class="manifest-number">{manifest.manifestNumber}</td>
								<td>{getWasteTypeLabel(manifest.wasteType)}</td>
								<td>{manifest.containerIds.length}</td>
								<td>
									{#if manifest.signedAt}
										<Badge variant="success">Signed</Badge>
									{:else}
										<Badge variant="warning">Pending</Badge>
									{/if}
								</td>
								<td>{formatDate(manifest.createdAt)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="empty-state">No manifests recorded yet</p>
		{/if}
	</section>
</div>

<!-- Update Fill Modal -->
{#if showContainerModal}
	<Modal title="Update Container Fill Level" onclose={() => showContainerModal = false}>
		<form method="POST" action="?/updateFill">
			<input type="hidden" name="containerId" value={selectedContainerId} />
			
			<div class="form-group">
				<label for="fillEstimate">Fill Level (%)</label>
				<input 
					type="range" 
					name="fillEstimate" 
					min="0" 
					max="100" 
					bind:value={fillValue}
				/>
				<div class="fill-display">
					<span class="fill-value">{fillValue}%</span>
					{#if fillValue >= 90}
						<Badge variant="danger">Replace Soon</Badge>
					{:else if fillValue >= 75}
						<Badge variant="warning">Nearing Capacity</Badge>
					{/if}
				</div>
			</div>

			<div class="modal-actions">
				<Button type="button" variant="secondary" onclick={() => showContainerModal = false}>
					Cancel
				</Button>
				<Button type="submit">Update</Button>
			</div>
		</form>
	</Modal>
{/if}

<!-- Schedule Pickup Modal -->
{#if showPickupModal}
	<Modal title="Schedule Waste Pickup" onclose={() => showPickupModal = false}>
		<form method="POST" action="?/schedulePickup">
			<div class="form-group">
				<label for="vendorName">Vendor *</label>
				<Input name="vendorName" required placeholder="e.g., Stericycle" />
			</div>

			<div class="form-group">
				<label for="scheduledAt">Scheduled Date *</label>
				<input type="date" name="scheduledAt" required />
			</div>

			<div class="form-group">
				<label for="notes">Notes</label>
				<Input name="notes" placeholder="Additional notes..." />
			</div>

			<div class="modal-actions">
				<Button type="button" variant="secondary" onclick={() => showPickupModal = false}>
					Cancel
				</Button>
				<Button type="submit">Schedule</Button>
			</div>
		</form>
	</Modal>
{/if}

<style>
	.waste-page {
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

	.alerts-section {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}

	:global(.alert-card) {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	:global(.alert-card.danger) {
		border-left: 4px solid #ef4444;
		background: linear-gradient(to right, #fef2f2, white);
	}

	:global(.alert-card.warning) {
		border-left: 4px solid #f59e0b;
		background: linear-gradient(to right, #fef3c7, white);
	}

	.alert-icon {
		font-size: 1.5rem;
	}

	.alert-content strong {
		display: block;
		color: #1e293b;
	}

	.alert-content p {
		margin: 0.25rem 0 0 0;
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

	.containers-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1.5rem;
	}

	.container-header {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		margin-bottom: 1rem;
	}

	.waste-type-indicator {
		width: 8px;
		height: 40px;
		border-radius: 4px;
	}

	.container-info {
		flex: 1;
	}

	.container-info h3 {
		font-size: 1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0;
	}

	.container-location {
		font-size: 0.85rem;
		color: #64748b;
	}

	.fill-gauge {
		margin-bottom: 1rem;
	}

	.fill-bar {
		height: 8px;
		background: #e2e8f0;
		border-radius: 4px;
		overflow: hidden;
	}

	.fill-level {
		height: 100%;
		background: #10b981;
		border-radius: 4px;
		transition: width 0.3s ease;
	}

	.fill-level.warning {
		background: #f59e0b;
	}

	.fill-level.danger {
		background: #ef4444;
	}

	.fill-label {
		display: block;
		text-align: right;
		font-size: 0.8rem;
		font-weight: 500;
		color: #64748b;
		margin-top: 0.25rem;
	}

	.container-meta {
		font-size: 0.85rem;
		color: #64748b;
		margin-bottom: 1rem;
	}

	.container-actions {
		display: flex;
		gap: 0.5rem;
	}

	.pickups-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	:global(.pickup-card) {
		border-left: 4px solid #0ea5e9;
	}

	:global(.pickup-card.overdue) {
		border-left-color: #ef4444;
		background: linear-gradient(to right, #fef2f2, white);
	}

	.pickup-header {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.pickup-vendor {
		flex: 1;
		font-weight: 500;
		color: #1e293b;
	}

	.pickup-date {
		color: #64748b;
		font-size: 0.9rem;
	}

	.pickup-notes {
		font-size: 0.9rem;
		color: #64748b;
		margin: 0.75rem 0 0 0;
	}

	.pickup-actions {
		margin-top: 1rem;
	}

	.manifests-table-wrapper {
		overflow-x: auto;
	}

	.manifests-table {
		width: 100%;
		border-collapse: collapse;
		background: white;
		border-radius: 8px;
		overflow: hidden;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.manifests-table th,
	.manifests-table td {
		padding: 0.75rem 1rem;
		text-align: left;
		border-bottom: 1px solid #e2e8f0;
	}

	.manifests-table th {
		background: #f1f5f9;
		font-weight: 600;
		font-size: 0.85rem;
		color: #475569;
	}

	.manifest-number {
		font-weight: 600;
		color: #0ea5e9;
	}

	:global(.empty-card) {
		text-align: center;
		padding: 2rem;
	}

	.empty-state {
		color: #94a3b8;
		font-style: italic;
		text-align: center;
		padding: 2rem;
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

	.form-group input[type="range"] {
		width: 100%;
	}

	.form-group input[type="date"] {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
	}

	.fill-display {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: 0.5rem;
	}

	.fill-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: #1e293b;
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

		.header-actions {
			width: 100%;
			flex-direction: column;
		}
	}
</style>

