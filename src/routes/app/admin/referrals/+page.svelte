<script lang="ts">
	import { Card, Button, Badge, Input, Select, Modal } from '$lib/components';
	import { formatDate } from '$lib/utils/dates';

	let { data, form } = $props();

	let selectedReferral = $state<typeof data.referrals[0] | null>(null);
	let filterStatus = $state('all');
	let searchQuery = $state('');

	const statusOptions = [
		{ value: 'all', label: 'All Status' },
		{ value: 'new', label: 'New' },
		{ value: 'triaged', label: 'Triaged' },
		{ value: 'scheduled', label: 'Scheduled' },
		{ value: 'closed', label: 'Closed' }
	];

	let filteredReferrals = $derived.by(() => {
		let result = data.referrals || [];
		if (filterStatus !== 'all') {
			result = result.filter((r) => r.status === filterStatus);
		}
		if (searchQuery) {
			const q = searchQuery.toLowerCase();
			result = result.filter(
				(r) =>
					r.patientName.toLowerCase().includes(q) ||
					r.payerName.toLowerCase().includes(q) ||
					r.providerOrg?.toLowerCase().includes(q)
			);
		}
		return result;
	});

	function getStatusColor(status: string) {
		switch (status) {
			case 'new': return 'warning';
			case 'triaged': return 'info';
			case 'scheduled': return 'success';
			case 'closed': return 'secondary';
			default: return 'secondary';
		}
	}

	function openDetails(referral: typeof data.referrals[0]) {
		selectedReferral = referral;
	}
</script>

<svelte:head>
	<title>Referrals | Admin Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Referrals</h1>
			<p class="text-slate-600">Manage and triage incoming referrals.</p>
		</div>
		<Badge variant="info">{filteredReferrals.length} referral{filteredReferrals.length !== 1 ? 's' : ''}</Badge>
	</div>

	<!-- Filters -->
	<Card variant="bordered" class="bg-white">
		<div class="flex gap-4">
			<div class="flex-1">
				<Input
					type="search"
					placeholder="Search by patient name, payer, or provider..."
					bind:value={searchQuery}
				/>
			</div>
			<div class="w-48">
				<Select options={statusOptions} bind:value={filterStatus} />
			</div>
		</div>
	</Card>

	<!-- Referrals List -->
	<Card variant="bordered" class="bg-white overflow-hidden">
		<table class="min-w-full divide-y divide-slate-200">
			<thead class="bg-slate-50">
				<tr>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Patient</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Source</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Payer</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
				</tr>
			</thead>
			<tbody class="bg-white divide-y divide-slate-200">
				{#each filteredReferrals as referral}
					<tr class="hover:bg-slate-50">
						<td class="px-6 py-4 whitespace-nowrap">
							<div>
								<p class="font-medium text-slate-900">{referral.patientName}</p>
								<p class="text-sm text-slate-500">DOB: {referral.patientDob}</p>
							</div>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<p class="text-sm text-slate-900 capitalize">{referral.sourceType}</p>
							{#if referral.providerOrg}
								<p class="text-sm text-slate-500">{referral.providerOrg}</p>
							{/if}
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
							{referral.payerName}
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
							{formatDate(referral.createdAt)}
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<Badge variant={getStatusColor(referral.status)}>{referral.status}</Badge>
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm">
							<button onclick={() => openDetails(referral)} class="text-teal-600 hover:text-teal-800 font-medium">
								View Details
							</button>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="6" class="px-6 py-12 text-center text-slate-500">
							No referrals found matching your criteria.
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</Card>
</div>

<!-- Referral Details Modal -->
{#if selectedReferral}
	<Modal open={true} onclose={() => selectedReferral = null}>
		{#snippet header()}
			<h2 class="text-xl font-semibold text-slate-900">Referral Details</h2>
		{/snippet}
		
		<div class="space-y-6">
			<div class="grid grid-cols-2 gap-4">
				<div>
					<p class="text-sm text-slate-500">Patient Name</p>
					<p class="font-medium text-slate-900">{selectedReferral.patientName}</p>
				</div>
				<div>
					<p class="text-sm text-slate-500">Date of Birth</p>
					<p class="font-medium text-slate-900">{selectedReferral.patientDob}</p>
				</div>
				<div>
					<p class="text-sm text-slate-500">Payer</p>
					<p class="font-medium text-slate-900">{selectedReferral.payerName}</p>
				</div>
				<div>
					<p class="text-sm text-slate-500">Source</p>
					<p class="font-medium text-slate-900 capitalize">{selectedReferral.sourceType}</p>
				</div>
				{#if selectedReferral.providerOrg}
					<div>
						<p class="text-sm text-slate-500">Provider Organization</p>
						<p class="font-medium text-slate-900">{selectedReferral.providerOrg}</p>
					</div>
				{/if}
				{#if selectedReferral.providerContactName}
					<div>
						<p class="text-sm text-slate-500">Provider Contact</p>
						<p class="font-medium text-slate-900">{selectedReferral.providerContactName}</p>
					</div>
				{/if}
			</div>

			{#if selectedReferral.notes}
				<div>
					<p class="text-sm text-slate-500">Notes</p>
					<p class="text-slate-900 bg-slate-50 p-3 rounded-lg mt-1">{selectedReferral.notes}</p>
				</div>
			{/if}

			<form method="POST" action="?/updateStatus" class="pt-4 border-t border-slate-200">
				<input type="hidden" name="referralId" value={selectedReferral.id} />
				<div class="flex items-center gap-4">
					<Select
						name="status"
						value={selectedReferral.status}
						options={[
							{ value: 'new', label: 'New' },
							{ value: 'triaged', label: 'Triaged' },
							{ value: 'scheduled', label: 'Scheduled' },
							{ value: 'closed', label: 'Closed' }
						]}
					/>
					<Select
						name="assignedNurseId"
						label="Assign Nurse"
						options={[
							{ value: '', label: 'Unassigned' },
							...data.nurses.map((n) => ({ value: n.id, label: n.fullName }))
						]}
					/>
					<Button type="submit">Update</Button>
				</div>
			</form>
		</div>
	</Modal>
{/if}

