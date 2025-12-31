<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let showTempModal = $state(false);
	let selectedUnitId = $state('');
	let tempValue = $state('');
	let tempNotes = $state('');

	function formatDate(date: Date | string) {
		return new Date(date).toLocaleString();
	}
</script>

<svelte:head>
	<title>Storage & Temperature | Operations</title>
</svelte:head>

<div class="storage-page">
	<header class="page-header">
		<div>
			<h1>Storage & Temperature Compliance</h1>
			<p class="subtitle">Monitor storage units, log temperatures, and manage excursions</p>
		</div>
		<div class="header-actions">
			<Button onclick={() => showTempModal = true}>
				Record Temperature
			</Button>
			<Button href="/app/operations/storage/units/new" variant="secondary">
				Add Storage Unit
			</Button>
		</div>
	</header>

	<!-- Storage Units Overview -->
	<section class="section">
		<h2>Storage Units</h2>
		<div class="units-grid">
			{#each data.storageStatuses as status}
				<Card class="unit-card {!status.isInRange ? 'warning' : ''} {status.hasOpenExcursion ? 'danger' : ''}">
					<div class="unit-header">
						<span class="unit-icon">
							{#if status.unit.type === 'fridge'}❄️
							{:else if status.unit.type === 'freezer'}🧊
							{:else}🌡️{/if}
						</span>
						<div class="unit-info">
							<h3>{status.unit.name}</h3>
							<span class="unit-location">{status.unit.location}</span>
						</div>
						{#if status.hasOpenExcursion}
							<Badge variant="danger">Excursion</Badge>
						{:else if !status.isInRange}
							<Badge variant="warning">Out of Range</Badge>
						{:else}
							<Badge variant="success">Normal</Badge>
						{/if}
					</div>

					<div class="unit-temp">
						{#if status.latestTemp !== undefined}
							<span class="temp-value" class:danger={!status.isInRange}>
								{status.latestTemp.toFixed(1)}°C
							</span>
							<span class="temp-range">
								Range: {status.unit.tempMinC}°C to {status.unit.tempMaxC}°C
							</span>
							<span class="temp-time">
								Last reading: {formatDate(status.latestTempAt || new Date())}
							</span>
						{:else}
							<span class="no-data">No temperature data</span>
						{/if}
					</div>

					<div class="unit-actions">
						<Button 
							onclick={() => { selectedUnitId = status.unit.id; showTempModal = true; }}
							size="small"
						>
							Log Temp
						</Button>
						<Button 
							href="/app/operations/storage/units/{status.unit.id}"
							variant="secondary"
							size="small"
						>
							View History
						</Button>
					</div>
				</Card>
			{/each}

			{#if data.storageStatuses.length === 0}
				<Card class="empty-state-card">
					<p>No storage units configured yet.</p>
					<Button href="/app/operations/storage/units/new">
						Add Your First Storage Unit
					</Button>
				</Card>
			{/if}
		</div>
	</section>

	<!-- Active Excursions -->
	{#if data.openExcursions && data.openExcursions.length > 0}
		<section class="section">
			<h2>Active Temperature Excursions</h2>
			<div class="excursions-list">
				{#each data.openExcursions as excursion}
					{@const unit = data.storageStatuses.find(s => s.unit.id === excursion.storageUnitId)?.unit}
					<Card class="excursion-card">
						<div class="excursion-header">
							<Badge variant={excursion.disposition === 'pending' ? 'danger' : 'warning'}>
								{excursion.disposition}
							</Badge>
							<span class="excursion-unit">{unit?.name || 'Unknown Unit'}</span>
							<span class="excursion-time">Started: {formatDate(excursion.startAt)}</span>
						</div>
						<div class="excursion-details">
							<div class="temp-range-info">
								{#if excursion.minTempC !== undefined}
									<span>Min: {excursion.minTempC.toFixed(1)}°C</span>
								{/if}
								{#if excursion.maxTempC !== undefined}
									<span>Max: {excursion.maxTempC.toFixed(1)}°C</span>
								{/if}
							</div>
							<span class="detected-by">Detected: {excursion.detectedBy}</span>
						</div>
						<div class="excursion-actions">
							<Button 
								href="/app/operations/storage/excursions/{excursion.id}"
								size="small"
							>
								Investigate
							</Button>
						</div>
					</Card>
				{/each}
			</div>
		</section>
	{/if}

	<!-- Recent Temperature Logs -->
	<section class="section">
		<h2>Recent Temperature Logs</h2>
		{#if data.recentLogs && data.recentLogs.length > 0}
			<div class="logs-table-wrapper">
				<table class="logs-table">
					<thead>
						<tr>
							<th>Storage Unit</th>
							<th>Temperature</th>
							<th>Status</th>
							<th>Recorded At</th>
							<th>Source</th>
						</tr>
					</thead>
					<tbody>
						{#each data.recentLogs as log}
							{@const unit = data.storageStatuses.find(s => s.unit.id === log.storageUnitId)?.unit}
							{@const inRange = unit ? log.tempC >= unit.tempMinC && log.tempC <= unit.tempMaxC : true}
							<tr>
								<td>{unit?.name || log.storageUnitId}</td>
								<td class:danger={!inRange}>{log.tempC.toFixed(1)}°C</td>
								<td>
									{#if inRange}
										<Badge variant="success">In Range</Badge>
									{:else}
										<Badge variant="danger">Out of Range</Badge>
									{/if}
								</td>
								<td>{formatDate(log.recordedAt)}</td>
								<td class="source">{log.source}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="empty-state">No temperature logs recorded yet</p>
		{/if}
	</section>
</div>

<!-- Temperature Recording Modal -->
{#if showTempModal}
	<Modal title="Record Temperature" onclose={() => showTempModal = false}>
		<form method="POST" action="?/recordTemp">
			<div class="form-group">
				<label for="storageUnitId">Storage Unit</label>
				<Select 
					name="storageUnitId" 
					bind:value={selectedUnitId}
					options={data.storageStatuses.map(s => ({ value: s.unit.id, label: s.unit.name }))}
					required
				/>
			</div>

			<div class="form-group">
				<label for="tempC">Temperature (°C)</label>
				<Input 
					name="tempC" 
					type="number" 
					step="0.1"
					bind:value={tempValue}
					placeholder="e.g., 4.5"
					required
				/>
			</div>

			<div class="form-group">
				<label for="notes">Notes (optional)</label>
				<Input 
					name="notes" 
					bind:value={tempNotes}
					placeholder="Any observations..."
				/>
			</div>

			<div class="modal-actions">
				<Button type="button" variant="secondary" onclick={() => showTempModal = false}>
					Cancel
				</Button>
				<Button type="submit">
					Record Temperature
				</Button>
			</div>
		</form>
	</Modal>
{/if}

<style>
	.storage-page {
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

	.section {
		margin-bottom: 2.5rem;
	}

	.section h2 {
		font-size: 1.25rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 1rem 0;
	}

	.units-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 1.5rem;
	}

	:global(.unit-card) {
		transition: all 0.2s ease;
	}

	:global(.unit-card.warning) {
		border-left: 4px solid #f59e0b;
	}

	:global(.unit-card.danger) {
		border-left: 4px solid #ef4444;
		background: linear-gradient(to right, #fef2f2, white);
	}

	.unit-header {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		margin-bottom: 1rem;
	}

	.unit-icon {
		font-size: 2rem;
	}

	.unit-info {
		flex: 1;
	}

	.unit-info h3 {
		font-size: 1.1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0;
	}

	.unit-location {
		font-size: 0.85rem;
		color: #64748b;
	}

	.unit-temp {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		margin-bottom: 1rem;
		padding: 1rem;
		background: #f8fafc;
		border-radius: 8px;
	}

	.temp-value {
		font-size: 2rem;
		font-weight: 700;
		color: #059669;
	}

	.temp-value.danger {
		color: #ef4444;
	}

	.temp-range, .temp-time {
		font-size: 0.8rem;
		color: #64748b;
	}

	.no-data {
		color: #94a3b8;
		font-style: italic;
	}

	.unit-actions {
		display: flex;
		gap: 0.5rem;
	}

	.excursions-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	:global(.excursion-card) {
		border-left: 4px solid #ef4444;
	}

	.excursion-header {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 0.75rem;
	}

	.excursion-unit {
		font-weight: 600;
		color: #1e293b;
	}

	.excursion-time {
		font-size: 0.85rem;
		color: #64748b;
		margin-left: auto;
	}

	.excursion-details {
		display: flex;
		gap: 2rem;
		margin-bottom: 1rem;
	}

	.temp-range-info {
		display: flex;
		gap: 1.5rem;
	}

	.temp-range-info span {
		font-weight: 500;
	}

	.detected-by {
		font-size: 0.85rem;
		color: #64748b;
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

	.logs-table td.danger {
		color: #ef4444;
		font-weight: 600;
	}

	.source {
		text-transform: capitalize;
		color: #64748b;
	}

	:global(.empty-state-card) {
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

