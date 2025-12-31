<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let showPartnerModal = $state(false);
	let showPOModal = $state(false);
	let selectedPartnerId = $state('');

	function formatDate(date: Date | string) {
		return new Date(date).toLocaleDateString();
	}

	function getStatusColor(status: string) {
		switch (status) {
			case 'draft': return 'secondary';
			case 'sent': return 'primary';
			case 'partial': return 'warning';
			case 'received': return 'success';
			case 'closed': return 'secondary';
			case 'cancelled': return 'danger';
			default: return 'secondary';
		}
	}
</script>

<svelte:head>
	<title>Pharmacy Interface | Operations</title>
</svelte:head>

<div class="pharmacy-page">
	<header class="page-header">
		<div>
			<h1>Pharmacy Interface</h1>
			<p class="subtitle">Manage pharmacy partners, purchase orders, and communications</p>
		</div>
		<div class="header-actions">
			{#if data.permissions.canManagePharmacy}
				<Button onclick={() => showPOModal = true}>
					New Purchase Order
				</Button>
				<Button variant="secondary" onclick={() => showPartnerModal = true}>
					Add Partner
				</Button>
			{/if}
		</div>
	</header>

	<!-- Pharmacy Partners -->
	<section class="section">
		<h2>Pharmacy Partners</h2>
		<div class="partners-grid">
			{#each data.partners as partner}
				<Card class="partner-card {partner.active ? '' : 'inactive'}">
					<div class="partner-header">
						<h3>{partner.name}</h3>
						<Badge variant={partner.active ? 'success' : 'secondary'}>
							{partner.active ? 'Active' : 'Inactive'}
						</Badge>
					</div>
					<div class="partner-details">
						<p class="partner-contact">
							<span class="label">Contact:</span> {partner.contactName}
						</p>
						<p class="partner-phone">
							<span class="label">Phone:</span> {partner.phone}
						</p>
						<p class="partner-email">
							<span class="label">Email:</span> {partner.email}
						</p>
						{#if partner.licenseNumber}
							<p class="partner-license">
								<span class="label">License:</span> {partner.licenseNumber}
							</p>
						{/if}
					</div>
					<div class="partner-actions">
						<Button 
							size="small"
							onclick={() => { selectedPartnerId = partner.id; showPOModal = true; }}
						>
							Create PO
						</Button>
						<Button 
							size="small" 
							variant="secondary"
							href="/app/operations/pharmacy/partners/{partner.id}"
						>
							View Details
						</Button>
					</div>
				</Card>
			{/each}

			{#if data.partners.length === 0}
				<Card class="empty-card">
					<p>No pharmacy partners configured yet.</p>
					{#if data.permissions.canManagePharmacy}
						<Button onclick={() => showPartnerModal = true}>
							Add Your First Partner
						</Button>
					{/if}
				</Card>
			{/if}
		</div>
	</section>

	<!-- Recent Purchase Orders -->
	<section class="section">
		<div class="section-header">
			<h2>Purchase Orders</h2>
			<a href="/app/operations/pharmacy/orders" class="view-all">View All →</a>
		</div>

		{#if data.purchaseOrders.length > 0}
			<div class="orders-table-wrapper">
				<table class="orders-table">
					<thead>
						<tr>
							<th>PO Number</th>
							<th>Pharmacy</th>
							<th>Status</th>
							<th>Expected Delivery</th>
							<th>Created</th>
							<th>Actions</th>
						</tr>
					</thead>
					<tbody>
						{#each data.purchaseOrders as po}
							{@const partner = data.partners.find(p => p.id === po.pharmacyPartnerId)}
							<tr>
								<td class="po-number">{po.poNumber}</td>
								<td>{partner?.name || 'Unknown'}</td>
								<td>
									<Badge variant={getStatusColor(po.status)}>
										{po.status}
									</Badge>
								</td>
								<td>
									{#if po.expectedDeliveryDate}
										{formatDate(po.expectedDeliveryDate)}
									{:else}
										<span class="muted">Not set</span>
									{/if}
								</td>
								<td>{formatDate(po.createdAt)}</td>
								<td>
									<div class="row-actions">
										<Button 
											size="small" 
											variant="secondary"
											href="/app/operations/pharmacy/orders/{po.id}"
										>
											View
										</Button>
										{#if po.status === 'sent' && data.permissions.canReceive}
											<Button 
												size="small"
												href="/app/operations/receiving/new?poId={po.id}"
											>
												Receive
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
			<p class="empty-state">No purchase orders yet</p>
		{/if}
	</section>

	<!-- Recent Messages -->
	<section class="section">
		<div class="section-header">
			<h2>Recent Communications</h2>
		</div>

		{#if data.messages.length > 0}
			<div class="messages-list">
				{#each data.messages.slice(0, 5) as message}
					{@const partner = data.partners.find(p => p.id === message.pharmacyPartnerId)}
					<Card class="message-card {message.direction}">
						<div class="message-header">
							<span class="message-direction">
								{message.direction === 'inbound' ? '📥' : '📤'}
							</span>
							<span class="message-partner">{partner?.name || 'Unknown'}</span>
							<span class="message-date">{formatDate(message.createdAt)}</span>
						</div>
						<h4 class="message-subject">{message.subject}</h4>
						<p class="message-preview">{message.body.substring(0, 150)}...</p>
					</Card>
				{/each}
			</div>
		{:else}
			<p class="empty-state">No messages yet</p>
		{/if}
	</section>
</div>

<!-- Add Partner Modal -->
{#if showPartnerModal}
	<Modal title="Add Pharmacy Partner" onclose={() => showPartnerModal = false}>
		<form method="POST" action="?/createPartner">
			<div class="form-row">
				<div class="form-group">
					<label for="name">Pharmacy Name *</label>
					<Input name="name" required placeholder="e.g., Specialty Rx Pharmacy" />
				</div>
			</div>

			<div class="form-group">
				<label for="address">Address *</label>
				<Input name="address" required placeholder="Full address" />
			</div>

			<div class="form-row">
				<div class="form-group">
					<label for="contactName">Contact Name *</label>
					<Input name="contactName" required placeholder="Primary contact" />
				</div>
				<div class="form-group">
					<label for="phone">Phone *</label>
					<Input name="phone" type="tel" required placeholder="(555) 123-4567" />
				</div>
			</div>

			<div class="form-row">
				<div class="form-group">
					<label for="email">Email *</label>
					<Input name="email" type="email" required placeholder="orders@pharmacy.com" />
				</div>
				<div class="form-group">
					<label for="licenseNumber">License Number</label>
					<Input name="licenseNumber" placeholder="State license #" />
				</div>
			</div>

			<div class="form-group">
				<label for="notes">Notes</label>
				<Textarea name="notes" placeholder="Additional information..." />
			</div>

			<div class="modal-actions">
				<Button type="button" variant="secondary" onclick={() => showPartnerModal = false}>
					Cancel
				</Button>
				<Button type="submit">Add Partner</Button>
			</div>
		</form>
	</Modal>
{/if}

<!-- Create PO Modal -->
{#if showPOModal}
	<Modal title="Create Purchase Order" onclose={() => showPOModal = false}>
		<form method="POST" action="?/createPO">
			<div class="form-row">
				<div class="form-group">
					<label for="pharmacyPartnerId">Pharmacy Partner *</label>
					<select name="pharmacyPartnerId" required bind:value={selectedPartnerId}>
						<option value="">Select pharmacy...</option>
						{#each data.partners.filter(p => p.active) as partner}
							<option value={partner.id}>{partner.name}</option>
						{/each}
					</select>
				</div>
				<div class="form-group">
					<label for="poNumber">PO Number *</label>
					<Input name="poNumber" required placeholder="PO-2024-XXX" />
				</div>
			</div>

			<div class="form-group">
				<label for="expectedDeliveryDate">Expected Delivery Date</label>
				<Input name="expectedDeliveryDate" type="date" />
			</div>

			<div class="form-group">
				<label for="notes">Notes</label>
				<Textarea name="notes" placeholder="Order notes..." />
			</div>

			<p class="form-hint">
				After creating the PO, you can add line items from the order detail page.
			</p>

			<div class="modal-actions">
				<Button type="button" variant="secondary" onclick={() => showPOModal = false}>
					Cancel
				</Button>
				<Button type="submit">Create PO</Button>
			</div>
		</form>
	</Modal>
{/if}

<style>
	.pharmacy-page {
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

	.partners-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 1.5rem;
	}

	:global(.partner-card) {
		transition: all 0.2s ease;
	}

	:global(.partner-card.inactive) {
		opacity: 0.7;
	}

	.partner-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1rem;
	}

	.partner-header h3 {
		font-size: 1.1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0;
	}

	.partner-details {
		margin-bottom: 1rem;
	}

	.partner-details p {
		margin: 0.25rem 0;
		font-size: 0.9rem;
		color: #475569;
	}

	.partner-details .label {
		font-weight: 500;
		color: #64748b;
	}

	.partner-actions {
		display: flex;
		gap: 0.5rem;
	}

	.orders-table-wrapper {
		overflow-x: auto;
	}

	.orders-table {
		width: 100%;
		border-collapse: collapse;
		background: white;
		border-radius: 8px;
		overflow: hidden;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.orders-table th,
	.orders-table td {
		padding: 0.75rem 1rem;
		text-align: left;
		border-bottom: 1px solid #e2e8f0;
	}

	.orders-table th {
		background: #f1f5f9;
		font-weight: 600;
		font-size: 0.85rem;
		color: #475569;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.orders-table td {
		font-size: 0.9rem;
	}

	.po-number {
		font-weight: 600;
		color: #0ea5e9;
	}

	.muted {
		color: #94a3b8;
	}

	.row-actions {
		display: flex;
		gap: 0.5rem;
	}

	.messages-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	:global(.message-card) {
		border-left: 4px solid #e2e8f0;
	}

	:global(.message-card.inbound) {
		border-left-color: #0ea5e9;
	}

	:global(.message-card.outbound) {
		border-left-color: #10b981;
	}

	.message-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}

	.message-direction {
		font-size: 1.25rem;
	}

	.message-partner {
		font-weight: 500;
		color: #1e293b;
	}

	.message-date {
		font-size: 0.8rem;
		color: #94a3b8;
		margin-left: auto;
	}

	.message-subject {
		font-size: 1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 0.5rem 0;
	}

	.message-preview {
		font-size: 0.9rem;
		color: #64748b;
		margin: 0;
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

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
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

	.form-group select {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.form-hint {
		font-size: 0.85rem;
		color: #64748b;
		font-style: italic;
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

		.form-row {
			grid-template-columns: 1fr;
		}
	}
</style>

