<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Wizard state
	let currentStep = $state(1);
	const totalSteps = 5;

	// Form state
	let pharmacyPartnerId = $state(data.preselectedPoId ? '' : '');
	let carrier = $state('');
	let trackingNumber = $state('');
	let conditionOnArrival = $state<'ok' | 'damaged' | 'temp_suspect'>('ok');
	let tamperSealIntact = $state(true);
	let shipperTempIndicator = $state<'pass' | 'fail' | ''>('');
	let invoiceNumber = $state('');
	let notes = $state('');

	// Items
	interface ReceivingItemInput {
		itemName: string;
		ndc: string;
		lot: string;
		quantityReceived: number;
		unit: string;
		coldChainRequired: boolean;
		hazardous: boolean;
		expirationDate: string;
	}

	let items = $state<ReceivingItemInput[]>([
		{ itemName: '', ndc: '', lot: '', quantityReceived: 1, unit: 'vials', coldChainRequired: false, hazardous: false, expirationDate: '' }
	]);

	function addItem() {
		items = [...items, { itemName: '', ndc: '', lot: '', quantityReceived: 1, unit: 'vials', coldChainRequired: false, hazardous: false, expirationDate: '' }];
	}

	function removeItem(index: number) {
		items = items.filter((_, i) => i !== index);
	}

	function nextStep() {
		if (currentStep < totalSteps) currentStep++;
	}

	function prevStep() {
		if (currentStep > 1) currentStep--;
	}

	const hasColdChainItems = $derived(items.some(i => i.coldChainRequired));
	const hasHazardousItems = $derived(items.some(i => i.hazardous));

	const stepLabels = [
		'Shipment Details',
		'Condition Check',
		'Item Verification',
		'Cold Chain / HD',
		'Review & Submit'
	];
</script>

<svelte:head>
	<title>Log Receiving | Operations</title>
</svelte:head>

<div class="receiving-wizard">
	<header class="wizard-header">
		<h1>Receiving Wizard</h1>
		<p class="subtitle">Document chain-of-custody for incoming shipment</p>
	</header>

	<!-- Progress Steps -->
	<div class="wizard-progress">
		{#each stepLabels as label, i}
			{@const stepNum = i + 1}
			<div class="step" class:active={currentStep === stepNum} class:completed={currentStep > stepNum}>
				<span class="step-number">{stepNum}</span>
				<span class="step-label">{label}</span>
			</div>
			{#if i < stepLabels.length - 1}
				<div class="step-connector" class:completed={currentStep > stepNum}></div>
			{/if}
		{/each}
	</div>

	<form method="POST" action="?/createReceiving">
		<Card class="wizard-card">
			<!-- Step 1: Shipment Details -->
			{#if currentStep === 1}
				<div class="step-content">
					<h2>Shipment Details</h2>
					<p class="step-desc">Enter basic shipment information</p>

					<div class="form-grid">
						<div class="form-group full-width">
							<label for="pharmacyPartnerId">Pharmacy Partner *</label>
							<select name="pharmacyPartnerId" bind:value={pharmacyPartnerId} required>
								<option value="">Select pharmacy...</option>
								{#each data.partners as partner}
									<option value={partner.id}>{partner.name}</option>
								{/each}
							</select>
						</div>

						<div class="form-group">
							<label for="carrier">Carrier</label>
							<Input name="carrier" bind:value={carrier} placeholder="e.g., FedEx, UPS" />
						</div>

						<div class="form-group">
							<label for="trackingNumber">Tracking Number</label>
							<Input name="trackingNumber" bind:value={trackingNumber} placeholder="Tracking #" />
						</div>

						<div class="form-group">
							<label for="invoiceNumber">Invoice Number</label>
							<Input name="invoiceNumber" bind:value={invoiceNumber} placeholder="Invoice #" />
						</div>
					</div>
				</div>
			{/if}

			<!-- Step 2: Condition Check -->
			{#if currentStep === 2}
				<div class="step-content">
					<h2>Condition Check</h2>
					<p class="step-desc">Verify shipment condition on arrival</p>

					<div class="condition-options">
						<label class="condition-option" class:selected={conditionOnArrival === 'ok'}>
							<input type="radio" name="conditionOnArrival" value="ok" bind:group={conditionOnArrival} />
							<span class="option-icon">✅</span>
							<span class="option-label">OK</span>
							<span class="option-desc">Package in good condition</span>
						</label>

						<label class="condition-option" class:selected={conditionOnArrival === 'damaged'}>
							<input type="radio" name="conditionOnArrival" value="damaged" bind:group={conditionOnArrival} />
							<span class="option-icon">📦💔</span>
							<span class="option-label">Damaged</span>
							<span class="option-desc">Visible damage to package</span>
						</label>

						<label class="condition-option" class:selected={conditionOnArrival === 'temp_suspect'}>
							<input type="radio" name="conditionOnArrival" value="temp_suspect" bind:group={conditionOnArrival} />
							<span class="option-icon">🌡️❓</span>
							<span class="option-label">Temp Suspect</span>
							<span class="option-desc">Temperature concerns</span>
						</label>
					</div>

					<div class="seal-check">
						<h3>Tamper Seal Status</h3>
						<div class="seal-options">
							<label class="seal-option" class:selected={tamperSealIntact}>
								<input type="radio" name="tamperSealIntact" value="true" bind:group={tamperSealIntact} />
								<span class="seal-icon">✓</span>
								<span>Intact</span>
							</label>
							<label class="seal-option broken" class:selected={!tamperSealIntact}>
								<input type="radio" name="tamperSealIntact" value="false" bind:group={tamperSealIntact} />
								<span class="seal-icon">✗</span>
								<span>Broken/Missing</span>
							</label>
						</div>
					</div>

					{#if conditionOnArrival !== 'ok' || !tamperSealIntact}
						<div class="warning-box">
							<strong>⚠️ Issue Detected</strong>
							<p>Document any issues in the notes and consider photo documentation.</p>
						</div>
					{/if}
				</div>
			{/if}

			<!-- Step 3: Item Verification -->
			{#if currentStep === 3}
				<div class="step-content">
					<h2>Item Verification</h2>
					<p class="step-desc">Verify each item against packing slip</p>

					<div class="items-list">
						{#each items as item, i}
							<div class="item-row">
								<div class="item-header">
									<span class="item-number">Item {i + 1}</span>
									{#if items.length > 1}
										<button type="button" class="remove-btn" onclick={() => removeItem(i)}>✕</button>
									{/if}
								</div>
								<div class="item-fields">
									<div class="form-group">
										<label>Item Name *</label>
										<Input bind:value={item.itemName} placeholder="Drug name" required />
									</div>
									<div class="form-group">
										<label>NDC</label>
										<Input bind:value={item.ndc} placeholder="00000-0000-00" />
									</div>
									<div class="form-group">
										<label>Lot #</label>
										<Input bind:value={item.lot} placeholder="Lot number" />
									</div>
									<div class="form-group">
										<label>Quantity *</label>
										<Input type="number" bind:value={item.quantityReceived} min="1" required />
									</div>
									<div class="form-group">
										<label>Unit</label>
										<select bind:value={item.unit}>
											<option value="vials">Vials</option>
											<option value="boxes">Boxes</option>
											<option value="syringes">Syringes</option>
											<option value="each">Each</option>
										</select>
									</div>
									<div class="form-group">
										<label>Exp. Date</label>
										<input type="date" bind:value={item.expirationDate} />
									</div>
									<div class="form-group checkboxes">
										<Checkbox bind:checked={item.coldChainRequired}>Cold Chain</Checkbox>
										<Checkbox bind:checked={item.hazardous}>Hazardous</Checkbox>
									</div>
								</div>
							</div>
						{/each}
					</div>

					<Button type="button" variant="secondary" onclick={addItem}>
						+ Add Another Item
					</Button>
				</div>
			{/if}

			<!-- Step 4: Cold Chain / Hazardous -->
			{#if currentStep === 4}
				<div class="step-content">
					<h2>Cold Chain & Hazardous Drug Handling</h2>
					
					{#if hasColdChainItems}
						<div class="section-box">
							<h3>❄️ Cold Chain Verification</h3>
							<p>You have {items.filter(i => i.coldChainRequired).length} cold chain item(s)</p>
							
							<div class="temp-indicator">
								<label class="indicator-option" class:selected={shipperTempIndicator === 'pass'}>
									<input type="radio" name="shipperTempIndicator" value="pass" bind:group={shipperTempIndicator} />
									<span class="indicator-icon">✅</span>
									<span>Temperature PASS</span>
								</label>
								<label class="indicator-option fail" class:selected={shipperTempIndicator === 'fail'}>
									<input type="radio" name="shipperTempIndicator" value="fail" bind:group={shipperTempIndicator} />
									<span class="indicator-icon">❌</span>
									<span>Temperature FAIL</span>
								</label>
							</div>

							{#if shipperTempIndicator === 'fail'}
								<div class="warning-box">
									<strong>⚠️ Temperature Failure</strong>
									<p>Contact pharmacy partner immediately. Do not store items until resolved.</p>
								</div>
							{/if}
						</div>
					{/if}

					{#if hasHazardousItems}
						<div class="section-box hd">
							<h3>⚠️ Hazardous Drug Handling</h3>
							<p>You have {items.filter(i => i.hazardous).length} hazardous item(s)</p>
							
							<div class="hd-checklist">
								<label class="checklist-item">
									<input type="checkbox" name="hazardousPPEUsed" required />
									<span>I confirm proper PPE was used during receiving</span>
								</label>
								<label class="checklist-item">
									<input type="checkbox" name="hazardousPutAwayChecklistCompleted" required />
									<span>HD put-away checklist will be completed</span>
								</label>
							</div>
						</div>
					{/if}

					{#if !hasColdChainItems && !hasHazardousItems}
						<div class="info-box">
							<p>No cold chain or hazardous items in this shipment. You may proceed.</p>
						</div>
					{/if}

					<div class="form-group">
						<label for="notes">Additional Notes</label>
						<Textarea name="notes" bind:value={notes} placeholder="Any additional observations..." />
					</div>
				</div>
			{/if}

			<!-- Step 5: Review & Submit -->
			{#if currentStep === 5}
				<div class="step-content">
					<h2>Review & Submit</h2>
					<p class="step-desc">Verify all information before submitting</p>

					<div class="review-sections">
						<div class="review-section">
							<h4>Shipment Details</h4>
							<dl>
								<dt>Pharmacy:</dt>
								<dd>{data.partners.find(p => p.id === pharmacyPartnerId)?.name || 'Not selected'}</dd>
								<dt>Carrier:</dt>
								<dd>{carrier || 'Not specified'}</dd>
								<dt>Tracking:</dt>
								<dd>{trackingNumber || 'Not specified'}</dd>
							</dl>
						</div>

						<div class="review-section">
							<h4>Condition</h4>
							<dl>
								<dt>Arrival:</dt>
								<dd>
									<Badge variant={conditionOnArrival === 'ok' ? 'success' : 'warning'}>
										{conditionOnArrival}
									</Badge>
								</dd>
								<dt>Tamper Seal:</dt>
								<dd>{tamperSealIntact ? '✓ Intact' : '✗ Broken'}</dd>
								{#if hasColdChainItems}
									<dt>Temp Check:</dt>
									<dd>
										<Badge variant={shipperTempIndicator === 'pass' ? 'success' : 'danger'}>
											{shipperTempIndicator || 'Not checked'}
										</Badge>
									</dd>
								{/if}
							</dl>
						</div>

						<div class="review-section full">
							<h4>Items ({items.length})</h4>
							<table class="review-table">
								<thead>
									<tr>
										<th>Item</th>
										<th>Qty</th>
										<th>Cold Chain</th>
										<th>Hazardous</th>
									</tr>
								</thead>
								<tbody>
									{#each items as item}
										<tr>
											<td>{item.itemName}</td>
											<td>{item.quantityReceived} {item.unit}</td>
											<td>{item.coldChainRequired ? '❄️' : '--'}</td>
											<td>{item.hazardous ? '⚠️' : '--'}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					</div>

					<!-- Hidden fields for form submission -->
					<input type="hidden" name="pharmacyPartnerId" value={pharmacyPartnerId} />
					<input type="hidden" name="carrier" value={carrier} />
					<input type="hidden" name="trackingNumber" value={trackingNumber} />
					<input type="hidden" name="conditionOnArrival" value={conditionOnArrival} />
					<input type="hidden" name="tamperSealIntact" value={tamperSealIntact} />
					<input type="hidden" name="shipperTempIndicator" value={shipperTempIndicator} />
					<input type="hidden" name="invoiceNumber" value={invoiceNumber} />
					<input type="hidden" name="notes" value={notes} />
					<input type="hidden" name="items" value={JSON.stringify(items)} />
				</div>
			{/if}

			<!-- Navigation Buttons -->
			<div class="wizard-nav">
				{#if currentStep > 1}
					<Button type="button" variant="secondary" onclick={prevStep}>
						← Previous
					</Button>
				{:else}
					<span></span>
				{/if}

				{#if currentStep < totalSteps}
					<Button type="button" onclick={nextStep}>
						Next →
					</Button>
				{:else}
					<Button type="submit">
						Submit Receiving Log
					</Button>
				{/if}
			</div>
		</Card>
	</form>
</div>

<style>
	.receiving-wizard {
		max-width: 900px;
		margin: 0 auto;
	}

	.wizard-header {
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

	.wizard-progress {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 2rem;
		padding: 0 1rem;
	}

	.step {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}

	.step-number {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: #e2e8f0;
		color: #64748b;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 600;
		font-size: 0.9rem;
	}

	.step.active .step-number {
		background: #0ea5e9;
		color: white;
	}

	.step.completed .step-number {
		background: #059669;
		color: white;
	}

	.step-label {
		font-size: 0.75rem;
		color: #64748b;
		text-align: center;
		max-width: 80px;
	}

	.step.active .step-label {
		color: #0ea5e9;
		font-weight: 500;
	}

	.step-connector {
		flex: 1;
		height: 2px;
		background: #e2e8f0;
		margin: 0 0.5rem;
		margin-bottom: 1.5rem;
	}

	.step-connector.completed {
		background: #059669;
	}

	:global(.wizard-card) {
		padding: 2rem;
	}

	.step-content h2 {
		font-size: 1.25rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 0.5rem 0;
	}

	.step-desc {
		color: #64748b;
		margin: 0 0 1.5rem 0;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-group.full-width {
		grid-column: 1 / -1;
	}

	.form-group label {
		display: block;
		font-weight: 500;
		color: #374151;
		margin-bottom: 0.5rem;
	}

	.form-group select,
	.form-group input[type="date"] {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.condition-options {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.condition-option {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding: 1.5rem 1rem;
		border: 2px solid #e2e8f0;
		border-radius: 12px;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.condition-option input {
		display: none;
	}

	.condition-option:hover {
		border-color: #0ea5e9;
	}

	.condition-option.selected {
		border-color: #0ea5e9;
		background: #f0f9ff;
	}

	.option-icon {
		font-size: 2rem;
	}

	.option-label {
		font-weight: 600;
		color: #1e293b;
	}

	.option-desc {
		font-size: 0.8rem;
		color: #64748b;
		text-align: center;
	}

	.seal-check {
		margin-bottom: 1.5rem;
	}

	.seal-check h3 {
		font-size: 1rem;
		margin: 0 0 1rem 0;
	}

	.seal-options {
		display: flex;
		gap: 1rem;
	}

	.seal-option {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem;
		border: 2px solid #e2e8f0;
		border-radius: 8px;
		cursor: pointer;
	}

	.seal-option input {
		display: none;
	}

	.seal-option.selected {
		border-color: #059669;
		background: #f0fdf4;
	}

	.seal-option.broken.selected {
		border-color: #ef4444;
		background: #fef2f2;
	}

	.seal-icon {
		font-size: 1.5rem;
	}

	.warning-box {
		background: #fef3c7;
		border: 1px solid #f59e0b;
		border-radius: 8px;
		padding: 1rem;
		margin-top: 1rem;
	}

	.warning-box strong {
		color: #92400e;
	}

	.warning-box p {
		margin: 0.5rem 0 0 0;
		color: #92400e;
		font-size: 0.9rem;
	}

	.items-list {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		margin-bottom: 1rem;
	}

	.item-row {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		padding: 1rem;
	}

	.item-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}

	.item-number {
		font-weight: 600;
		color: #1e293b;
	}

	.remove-btn {
		background: none;
		border: none;
		color: #ef4444;
		cursor: pointer;
		font-size: 1.25rem;
		padding: 0.25rem;
	}

	.item-fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 0.75rem;
	}

	.item-fields .form-group {
		margin-bottom: 0;
	}

	.checkboxes {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		justify-content: center;
	}

	.section-box {
		background: #f0f9ff;
		border: 1px solid #0ea5e9;
		border-radius: 8px;
		padding: 1.5rem;
		margin-bottom: 1.5rem;
	}

	.section-box.hd {
		background: #fef3c7;
		border-color: #f59e0b;
	}

	.section-box h3 {
		margin: 0 0 0.5rem 0;
		font-size: 1.1rem;
	}

	.temp-indicator {
		display: flex;
		gap: 1rem;
		margin-top: 1rem;
	}

	.indicator-option {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem;
		background: white;
		border: 2px solid #e2e8f0;
		border-radius: 8px;
		cursor: pointer;
	}

	.indicator-option input {
		display: none;
	}

	.indicator-option.selected {
		border-color: #059669;
		background: #f0fdf4;
	}

	.indicator-option.fail.selected {
		border-color: #ef4444;
		background: #fef2f2;
	}

	.hd-checklist {
		margin-top: 1rem;
	}

	.checklist-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem;
		background: white;
		border-radius: 6px;
		margin-bottom: 0.5rem;
		cursor: pointer;
	}

	.info-box {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		padding: 1.5rem;
		text-align: center;
	}

	.review-sections {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
	}

	.review-section {
		background: #f8fafc;
		border-radius: 8px;
		padding: 1rem;
	}

	.review-section.full {
		grid-column: 1 / -1;
	}

	.review-section h4 {
		margin: 0 0 1rem 0;
		font-size: 0.9rem;
		color: #64748b;
		text-transform: uppercase;
	}

	.review-section dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.5rem;
		margin: 0;
	}

	.review-section dt {
		color: #64748b;
		font-size: 0.9rem;
	}

	.review-section dd {
		margin: 0;
		font-weight: 500;
	}

	.review-table {
		width: 100%;
		border-collapse: collapse;
	}

	.review-table th,
	.review-table td {
		padding: 0.5rem;
		text-align: left;
		border-bottom: 1px solid #e2e8f0;
	}

	.review-table th {
		font-size: 0.8rem;
		color: #64748b;
		font-weight: 500;
	}

	.wizard-nav {
		display: flex;
		justify-content: space-between;
		margin-top: 2rem;
		padding-top: 1.5rem;
		border-top: 1px solid #e2e8f0;
	}

	@media (max-width: 768px) {
		.wizard-progress {
			flex-wrap: wrap;
			gap: 0.5rem;
		}

		.step-connector {
			display: none;
		}

		.condition-options {
			grid-template-columns: 1fr;
		}

		.form-grid {
			grid-template-columns: 1fr;
		}

		.review-sections {
			grid-template-columns: 1fr;
		}
	}
</style>

