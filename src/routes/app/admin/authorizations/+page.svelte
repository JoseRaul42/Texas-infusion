<script lang="ts">
	import { Card, Badge, Input, Button, Select } from '$lib/components';
	import { formatDate } from '$lib/utils/dates';

	let { data } = $props();

	let filterStatus = $state('all');
	let searchQuery = $state('');

	const statusOptions = [
		{ value: 'all', label: 'All Status' },
		{ value: 'pending', label: 'Pending' },
		{ value: 'approved', label: 'Approved' },
		{ value: 'denied', label: 'Denied' },
		{ value: 'expired', label: 'Expired' }
	];

	let filteredAuths = $derived.by(() => {
		let result = data.authorizations || [];
		if (filterStatus !== 'all') {
			result = result.filter((a) => a.status === filterStatus);
		}
		if (searchQuery) {
			const q = searchQuery.toLowerCase();
			result = result.filter(
				(a) =>
					a.authorizationNumber.toLowerCase().includes(q) ||
					a.payerName.toLowerCase().includes(q) ||
					a.serviceType.toLowerCase().includes(q)
			);
		}
		return result;
	});

	function getStatusVariant(status: string) {
		switch (status) {
			case 'pending': return 'warning';
			case 'approved': return 'success';
			case 'denied': return 'error';
			case 'expired': return 'secondary';
			default: return 'secondary';
		}
	}
</script>

<svelte:head>
	<title>Authorizations | Admin Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Authorizations</h1>
			<p class="text-slate-600">Manage payer authorizations and track units.</p>
		</div>
		<Button>New Authorization</Button>
	</div>

	<Card variant="bordered" class="bg-white">
		<div class="flex gap-4">
			<div class="flex-1">
				<Input
					type="search"
					placeholder="Search by auth number, payer, or service type..."
					bind:value={searchQuery}
				/>
			</div>
			<div class="w-48">
				<Select options={statusOptions} bind:value={filterStatus} />
			</div>
		</div>
	</Card>

	<Card variant="bordered" class="bg-white overflow-hidden">
		<table class="min-w-full divide-y divide-slate-200">
			<thead class="bg-slate-50">
				<tr>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Auth #</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Payer</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Service</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Period</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Units</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
				</tr>
			</thead>
			<tbody class="bg-white divide-y divide-slate-200">
				{#each filteredAuths as auth}
					{@const usagePercent = (auth.unitsUsed / auth.unitsApproved) * 100}
					<tr class="hover:bg-slate-50">
						<td class="px-6 py-4 whitespace-nowrap font-mono text-sm text-slate-900">
							{auth.authorizationNumber}
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
							{auth.payerName}
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
							{auth.serviceType}
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
							{formatDate(auth.startDate)} - {formatDate(auth.endDate)}
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<div class="flex items-center gap-2">
								<div class="w-20 bg-slate-200 rounded-full h-2">
									<div 
										class="h-2 rounded-full {usagePercent > 80 ? 'bg-red-500' : usagePercent > 50 ? 'bg-amber-500' : 'bg-green-500'}"
										style="width: {Math.min(usagePercent, 100)}%"
									></div>
								</div>
								<span class="text-sm text-slate-600">{auth.unitsUsed}/{auth.unitsApproved}</span>
							</div>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<Badge variant={getStatusVariant(auth.status)}>{auth.status}</Badge>
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm">
							<button class="text-teal-600 hover:text-teal-800 font-medium">
								Edit
							</button>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="7" class="px-6 py-12 text-center text-slate-500">
							No authorizations found.
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</Card>
</div>

